// Controlador de cenas: transforma "progresso" (0 = primeira câmera,
// N-1 = última) em câmera + estado do modelo.
//
// - Cada câmera do GLB é uma cena; os parâmetros numéricos do userData
//   (explode, tampa, corte, ...) são interpolados entre a cena atual e a
//   próxima; textos e listas valem pela cena mais próxima.
// - `luz` vira `mix` (0 = estúdio, 1 = escuro) e anima fundo, environment,
//   luzes e emissões no mesmo frame.
// - Estado é SEMPRE absoluto: pose base gravada no carregamento + valor da
//   cena. Nada é somado em cima do frame anterior.
// - Quem decide o progresso é o scroll (story.js). Aqui ele é amortecido
//   (render contínuo só enquanto converge). Com reduced motion não há
//   amortecimento nem interpolação: a cena troca em corte seco.
// - O que é específico de cada produto (dobradiça → parâmetro, deslocamentos
//   extras, emissões) vem do perfil.
import { Box3, Quaternion, Vector3, Raycaster, Vector2 } from 'three';
import { quality } from '../../core/quality.js';
import { framePose, fitClipping } from '../framing.js';
import { makeKey, blendKeys } from './camera-path.js';
import { createCut } from './cut.js';

const AXES = { x: new Vector3(1, 0, 0), y: new Vector3(0, 1, 0), z: new Vector3(0, 0, 1) };
const DAMPING = 7; // 1/s: quanto maior, mais rápido o progresso alcança o scroll; perfil: story.damping
const _q = new Quaternion(), _v = new Vector3();

export function createSceneController({ stage, model, lighting, profile, section }) {
  const { camera } = stage;
  // Ordem do GLB, a menos que o perfil defina a sua (cenas fora da lista não entram).
  const keyOf = cam => cam.userData.cena ?? cam.name;
  const cameras = profile.scenes
    ? profile.scenes.map(key => {
      const cam = model.cameras.find(c => keyOf(c) === key);
      if (!cam) throw new Error(`${profile.id}: cena "${key}" não existe no GLB`);
      return cam;
    })
    : model.cameras;
  const scenes = cameras.map((cam, i) => ({
    index: i,
    key: keyOf(cam),
    cam,
    data: cam.userData,
    params: paramsOf(cam.userData),
    box: null,
    pose: null,
  }));
  if (!scenes.length) throw new Error(`${profile.id}: GLB sem câmeras`);

  // Peças animadas, indexadas uma vez.
  const offsetNodes = [], hingeNodes = [], conditional = [];
  model.content.traverse(o => {
    const u = o.userData;
    if ('explode_dy' in u || 'press_dy' in u || u.grupo) offsetNodes.push(o);
    if (u.open_axis && profile.hinges?.[o.name]) hingeNodes.push(o);
    if (u.visible_when) conditional.push(o);
  });
  const hiddenByName = n => model.node(n);
  // Runtime do perfil: estados de material, deslocamentos extras e
  // animações que acontecem DENTRO de uma cena (prensa, pulso, status).
  // tick(dt) devolve true quando algo mudou e o estado precisa ser reaplicado.
  const runtime = profile.setup
    ? profile.setup({ model, stage, section, quality, reduced: () => quality.reducedMotion, pick: (e, objs) => pick(stage, e, objs) })
    : profile.materials ? profile.materials(model) : null;
  const offsetY = runtime?.offsetY ?? profile.offsetY;

  // Caixa de cada cena (com o estado dela aplicado) e a união de todas:
  // enquadramento usa a da cena; near/far usam a união (sem "pulos").
  model.unionBox = new Box3();
  for (const s of scenes) {
    applyModel(s.params, s);
    model.root.updateMatrixWorld(true);
    s.box = new Box3().setFromObject(model.content);
    model.unionBox.union(s.box);
  }
  const cut = createCut({ model, scenes, profile });
  stage.stats.scene = scenes[0].key;

  // ---- estado ----
  let target = 0, current = 0, applied = -1, active = 0, moving = false;
  const listeners = new Set();
  const reduced = () => quality.reducedMotion;
  const damping = profile.story?.damping ?? DAMPING;

  function rebuildKeys() {
    const out = { position: new Vector3(), quaternion: new Quaternion(), fov: 0 };
    for (const s of scenes) {
      const tgt = model.target(s.cam) ?? centerOnRay(s.cam, s.box);
      framePose(s.cam, tgt, s.box, camera.aspect, out);
      s.pose = makeKey(out.position, out.quaternion, out.fov, tgt);
    }
    applied = -1;
    stage.invalidate();
  }
  stage.onResize(rebuildKeys);

  function paramsAt(p) {
    const i = Math.min(scenes.length - 1, Math.max(0, Math.floor(p)));
    const j = Math.min(scenes.length - 1, i + 1);
    const t = Math.min(1, Math.max(0, p - i));
    const a = scenes[i].params, b = scenes[j].params;
    const out = {};
    for (const k in a) out[k] = typeof a[k] === 'number' && typeof b[k] === 'number' ? a[k] + (b[k] - a[k]) * t : (t < 0.5 ? a[k] : b[k]);
    return { out, i, j, t, near: t < 0.5 ? scenes[i] : scenes[j] };
  }

  function applyModel(p, nearScene) {
    for (const o of offsetNodes) {
      const b = o.userData.base;
      const dy = offsetY ? offsetY(o, p) : (o.userData.explode_dy ?? 0) * (p.explode ?? 0);
      o.position.set(b.position.x, b.position.y + dy, b.position.z);
    }
    for (const o of hingeNodes) {
      const u = o.userData;
      const amount = p[profile.hinges[o.name]] ?? 0;
      o.quaternion.copy(o.userData.base.quaternion).multiply(_q.setFromAxisAngle(AXES[u.open_axis], u.open_angle * amount));
    }
    // Visibilidade: visible_when (perfil) + listas da cena mais próxima.
    for (const o of conditional) {
      const rule = profile.visibleWhen?.[o.userData.visible_when];
      o.visible = rule ? rule(p) : o.userData.base.visible;
    }
    const d = nearScene.data;
    if (p.corte > 0.5) for (const n of nameList(d.mostrar)) { const o = hiddenByName(n); if (o) setVisibleUp(o, model.content); }
    if (p.corte > 0.5) for (const n of nameList(d.ocultar)) { const o = hiddenByName(n); if (o) o.visible = false; }
    if (!d.corte) for (const n of nameList(d.ocultar)) { const o = hiddenByName(n); if (o) o.visible = false; }
  }

  function resetListVisibility() {
    for (const s of scenes) for (const n of [...nameList(s.data.ocultar), ...nameList(s.data.mostrar)]) {
      const o = hiddenByName(n);
      if (o && !o.userData.visible_when) o.visible = o.userData.base.visible;
    }
  }

  function apply(p) {
    const { out, i, j, t, near } = paramsAt(p);
    resetListVisibility();
    applyModel(out, near);
    lighting.setMix(out.mix ?? 0);
    runtime?.update?.(out, near, { i, j, t, scenes });
    cut?.update(out.corte ?? 0);
    blendKeys(scenes[i].pose, scenes[j].pose, t, camera);
    fitClipping(camera, model.unionBox);
    if (near.index !== active) {
      active = near.index;
      stage.stats.scene = near.key;
      listeners.forEach(fn => fn(near));
    }
  }

  stage.onBeforeRender(c => {
    if (reduced()) current = Math.round(target);
    else {
      const diff = target - current;
      current = Math.abs(diff) < 1e-4 ? target : current + diff * (1 - Math.exp(-damping * c.dt));
    }
    if ((current !== target) !== moving) { moving = !moving; stage.setAnimating('cenas', moving); }
    if (runtime?.tick?.(c.dt, scenes[active], current)) applied = -1;
    if (current === applied) return;
    applied = current;
    apply(current);
    stage.invalidate();
  });

  const api = {
    scenes,
    cut,
    /** Progresso desejado, de 0 a N-1 (o amortecimento leva até lá). */
    setProgress(p) {
      target = Math.min(scenes.length - 1, Math.max(0, p));
      if (reduced()) target = Math.round(target);
      stage.invalidate();
    },
    /** Pula direto (sem amortecer), ex.: ao carregar no meio da página. */
    jumpTo(p) { this.setProgress(p); current = target; applied = -1; },
    get active() { return scenes[active]; },
    onSceneChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
  runtime?.attach?.(api);
  return api;

  function paramsOf(data) {
    const p = {};
    for (const [k, v] of Object.entries(data)) {
      if (typeof v === 'number') p[k] = v;
      else if (typeof v === 'string') p[k] = v;
    }
    p.mix = data.luz === 'escuro' ? 1 : 0;
    p.corte = Number(data.corte) || 0;
    return p;
  }
}

const _ray = new Raycaster(), _ndc = new Vector2();
/** Raycast de um evento de ponteiro contra `objects` (usado nas interações). */
function pick(stage, event, objects) {
  const r = stage.canvas.getBoundingClientRect();
  _ndc.set(((event.clientX - r.left) / r.width) * 2 - 1, -((event.clientY - r.top) / r.height) * 2 + 1);
  _ray.setFromCamera(_ndc, stage.camera);
  return _ray.intersectObjects(objects, true)[0] ?? null;
}

/** Ponto enquadrado quando a câmera não traz `alvo`: o mais próximo do centro do produto sobre o eixo de visão. */
function centerOnRay(cam, box) {
  const pos = cam.getWorldPosition(new Vector3());
  const dir = new Vector3(0, 0, -1).applyQuaternion(cam.getWorldQuaternion(new Quaternion()));
  const c = box.getCenter(_v);
  return pos.clone().addScaledVector(dir, Math.max(0, c.sub(pos).dot(dir)));
}

function nameList(v) {
  return (Array.isArray(v) ? v : String(v || '').split(',')).map(s => s.trim()).filter(Boolean);
}

/** Mostra o objeto e os ancestrais (até a raiz do modelo). */
function setVisibleUp(o, root) {
  for (let n = o; n && n !== root; n = n.parent) n.visible = true;
}

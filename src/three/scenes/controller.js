import { Box3, Quaternion, Vector3, Raycaster, Vector2 } from 'three';
import { quality } from '../../core/quality.js';
import { framePose, fitClipping } from '../framing.js';
import { makeKey, blendKeys } from './camera-path.js';
import { createCut } from './cut.js';
import { createInteraction } from './interact.js';

const AXES = { x: new Vector3(1, 0, 0), y: new Vector3(0, 1, 0), z: new Vector3(0, 0, 1) };
const DAMPING = 7;
const FILL = 0.9;
const _q = new Quaternion(), _v = new Vector3();

export function createSceneController({ stage, model, lighting, profile, section }) {
  const { camera } = stage;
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

  const offsetNodes = [], hingeNodes = [], conditional = [];
  model.content.traverse(o => {
    const u = o.userData;
    if ('explode_dy' in u || 'press_dy' in u || u.grupo) offsetNodes.push(o);
    if (u.open_axis && profile.hinges?.[o.name]) hingeNodes.push(o);
    if (u.visible_when) conditional.push(o);
  });
  const hiddenByName = n => model.node(n);
  const runtime = profile.setup
    ? profile.setup({ model, stage, section, quality, reduced: () => quality.reducedMotion, pick: (e, objs) => pick(stage, e, objs) })
    : profile.materials ? profile.materials(model) : null;
  const offsetY = runtime?.offsetY ?? profile.offsetY;

  model.unionBox = new Box3();
  for (const s of scenes) {
    applyModel(s.params, s);
    model.root.updateMatrixWorld(true);
    s.box = new Box3().setFromObject(model.content);
    model.unionBox.union(s.box);
    s.focus = profile.focus?.[s.key];
    if (s.focus) s.points = samplePoints(...s.focus.nodes.map(n => model.node(n)));
    else if (profile.center?.includes(s.key)) s.points = samplePoints(model.content);
  }
  const cut = createCut({ model, scenes, profile });
  stage.stats.scene = scenes[0].key;

  const touch = profile.interact
    ? createInteraction({ stage, model, section, config: profile.interact, focus: profile.focus, reduced: () => quality.reducedMotion, pick: e => pick(stage, e, visibleMeshes()) })
    : null;
  const meshes = [];
  model.content.traverse(o => { if (o.isMesh) meshes.push(o); });
  function visibleMeshes() {
    return meshes.filter(o => { for (let n = o; n; n = n.parent) if (!n.visible) return false; return true; });
  }

  let velocity = 0;
  let target = 0, current = 0, applied = -1, active = 0, moving = false;
  const listeners = new Set();
  const reduced = () => quality.reducedMotion;
  const damping = profile.story?.damping ?? DAMPING;

  const fillOf = f => (f ? (camera.aspect > 1 ? f.fill : f.fillTall ?? f.fill) : [FILL, FILL]);

  function rebuildKeys() {
    touch?.neutral();
    const out = { position: new Vector3(), quaternion: new Quaternion(), fov: 0 };
    for (const s of scenes) {
      const tgt = model.target(s.cam) ?? centerOnRay(s.cam, s.box);
      framePose(s.cam, tgt, s.box, camera.aspect, out);
      const nav = navHeight() / stage.height;
      const shift = profile.shift?.[s.key]?.[camera.aspect > 1 ? 'deitada' : 'emPe'] ?? [0, 0];
      s.offset = profile.center ? [shift[0] * 2, -shift[1] * 2 - nav] : [0, 0];
      if (s.points) {
        let b = screenBounds(s.points, out, camera.aspect);
        const fill = fillOf(s.focus);
        for (let k = 0; k < (s.focus ? 10 : 4); k++) {
          const over = Math.max((b[1] - b[0]) / 2 / fill[0], (b[3] - b[2]) / 2 / (fill[1] * (1 - nav)));
          if (s.focus ? Math.abs(over - 1) < 0.002 : over <= 1.001) break;
          _v.copy(out.position).sub(tgt).multiplyScalar(over);
          out.position.copy(tgt).add(_v);
          b = screenBounds(s.points, out, camera.aspect);
        }
        s.offset = [-(b[0] + b[1]) / 2, -nav - (b[2] + b[3]) / 2];
      }
      s.pose = makeKey(out.position, out.quaternion, out.fov, tgt);
    }
    touch?.frame(scenes[0].pose, camera.aspect, navHeight() / stage.height, fillOf);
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
    touch?.params(out);
    resetListVisibility();
    applyModel(out, near);
    touch?.parts();
    const overMetal = profile.lightText?.includes(near.key) && !(touch?.freed > 0.5);
    section.dataset.tone = (out.mix ?? 0) > 0.5 || overMetal ? 'escuro' : 'claro';
    section.dataset.navTone = (out.mix ?? 0) > 0.5 ? 'light' : 'dark';
    lighting.setMix(out.mix ?? 0);
    runtime?.update?.(out, near, { i, j, t, scenes });
    cut?.update(out.corte ?? 0);
    blendKeys(scenes[i].pose, scenes[j].pose, t, camera);
    touch?.pose(scenes[0].pose, out);
    if (profile.center) {
      const f = Math.min(1, Math.max(0, touch?.freed ?? 0)), w = stage.width, h = stage.height;
      const near = touch?.closeness ?? 0, nav = navHeight() / h;
      const home = k => scenes[0].offset[k] + ((k ? -nav : 0) - scenes[0].offset[k]) * near;
      const at = k => { const v = scenes[i].offset[k] + (scenes[j].offset[k] - scenes[i].offset[k]) * t; return v + (home(k) - v) * f; };
      const z = touch?.zoom ?? 1;
      const x = w / 2 * (1 + at(0)), y = h / 2 * (1 - at(1) - (touch?.raised ?? 0));
      camera.setViewOffset(w, h, w / 2 - x / z, h / 2 - y / z, w / z, h / z);
    }
    fitClipping(camera, model.unionBox);
    if (lighting.backdrop) placeShadow();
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
      const w = profile.story?.spring;
      if (w) {
        const e = Math.exp(-w * c.dt), k = velocity - w * diff;
        const x = (-diff + k * c.dt) * e;
        velocity = (velocity - w * k * c.dt) * e;
        current = target + x;
        if (Math.abs(x) < 1e-4 && Math.abs(velocity) < 1e-3) { current = target; velocity = 0; }
      } else current = Math.abs(diff) < 1e-4 ? target : current + diff * (1 - Math.exp(-damping * c.dt));
    }
    if ((current !== target) !== moving) { moving = !moving; stage.setAnimating('cenas', moving); }
    if (runtime?.tick?.(c.dt, scenes[active], current)) applied = -1;
    if (touch) {
      const on = touch.step(c.dt, target, scenes[active], current !== target);
      stage.setAnimating('toque', on);
      if (on) applied = -1;
    }
    if (current === applied) return;
    applied = current;
    apply(current);
    stage.invalidate();
  });

  const api = {
    scenes,
    cut,
    setProgress(p) {
      target = Math.min(scenes.length - 1, Math.max(0, p));
      if (reduced()) target = Math.round(target);
      stage.invalidate();
    },
    jumpTo(p) { this.setProgress(p); current = target; velocity = 0; applied = -1; },
    touch,
    get active() { return scenes[active]; },
    onSceneChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
  runtime?.attach?.(api);
  return api;

  function placeShadow() {
    model.root.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity;
    const b = model.box;
    for (let i = 0; i < 8; i++) {
      _v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z);
      _v.applyQuaternion(model.root.quaternion).add(model.root.position).project(camera);
      x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); y0 = Math.min(y0, _v.y);
    }
    lighting.backdrop.setShadow((x0 + x1) / 4 + 0.5, y0 / 2 + 0.5 - 0.035, (x1 - x0) / 4);
  }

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
function pick(stage, event, objects) {
  const r = stage.canvas.getBoundingClientRect();
  _ndc.set(((event.clientX - r.left) / r.width) * 2 - 1, -((event.clientY - r.top) / r.height) * 2 + 1);
  _ray.setFromCamera(_ndc, stage.camera);
  return _ray.intersectObjects(objects, true)[0] ?? null;
}

function navHeight() {
  return document.querySelector('.case-nav')?.offsetHeight ?? 0;
}

function samplePoints(...roots) {
  const out = [];
  for (const root of roots) root.traverseVisible(o => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i += 5) out.push(..._v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).toArray());
  });
  return new Float32Array(out);
}

function screenBounds(points, pose, aspect) {
  const inv = pose.quaternion.clone().invert(), tan = Math.tan(pose.fov * Math.PI / 360);
  const b = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < points.length; i += 3) {
    _v.fromArray(points, i).sub(pose.position).applyQuaternion(inv);
    const x = _v.x / (-_v.z * tan * aspect), y = _v.y / (-_v.z * tan);
    b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y);
  }
  return b;
}

function centerOnRay(cam, box) {
  const pos = cam.getWorldPosition(new Vector3());
  const dir = new Vector3(0, 0, -1).applyQuaternion(cam.getWorldQuaternion(new Quaternion()));
  const c = box.getCenter(_v);
  return pos.clone().addScaledVector(dir, Math.max(0, c.sub(pos).dot(dir)));
}

function nameList(v) {
  return (Array.isArray(v) ? v : String(v || '').split(',')).map(s => s.trim()).filter(Boolean);
}

function setVisibleUp(o, root) {
  for (let n = o; n && n !== root; n = n.parent) n.visible = true;
}

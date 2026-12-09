// Perfil do Pielli: só o que não dá para ler do GLB. Regras espelham
// tools/blender/pielli/pielli_cenas.py (z_cena, aplicar_status).
//
// A pose parada de toda cena é SEM aperto. `press = 1` na câmera só diz que a
// cena tem animação de prensa:
// - botao: animação curta disparada pelo clique (cúpula afunda, dome e pino
//   descem e voltam) e o ícone passa de `status_antes` para `status`;
// - agulhas: a prensa inteira desce até press_dy e volta, mais devagar, ao
//   entrar na cena.
import { Color } from 'three';
import { isTouch, onQualityChange } from '../../core/quality.js';

const CUPULA = ['Patch_Cupula_Silicone_Translucido', 'PieliHW_Cupula_Icone'];
const CLIQUE = ['PieliHW_SnapDome', 'PieliHW_Icone_Pino_Luz'];
const ICONE_COR_APAGADO = '#E3AABB';
const CLIQUE_S = 0.42; // duração do toque no botão
const PRENSA_S = 1.8; // descida e volta das agulhas

// 0 → 1 → 0 com subida rápida e volta suave.
const pulse = (u, peak) => (u < peak ? Math.sin((u / peak) * Math.PI / 2) : 0.5 + 0.5 * Math.cos(((u - peak) / (1 - peak)) * Math.PI));

export default {
  id: 'pielli',
  model: '/models/pielli.glb',

  // Materiais com brilho (bloom no desktop, sprites no celular).
  glow: ['PieliHW_Icone_Luz', 'PieliHW_LED_Centro'],
  cut: false,

  setup({ model, stage, section, quality, reduced, pick }) {
    const icon = model.materials.get('PieliHW_Icone_Luz');
    const leds = model.materials.get('PieliHW_LED_Centro');
    const liner = model.materials.get('PieliHW_Liner');
    const linerTab = model.materials.get('Capa_Aba');
    const flange = model.materials.get('Silicone_Leitoso_Borda_GLB');
    const off = new Color(ICONE_COR_APAGADO);

    // A aba do liner é opaca no GLB; vira transparente (opacidade 1) já na
    // carga para o fade não recompilar shader no meio do scroll.
    if (linerTab) { linerTab.transparent = true; linerTab.userData.baseOpacity = 1; }
    if (liner) liner.userData.baseOpacity = liner.opacity;

    // Flange: transparente; opaca só no nível leve em celular.
    const flangeOpaque = () => {
      const opaque = isTouch && quality.tier.name === 'low';
      if (!flange || flange.transparent === !opaque) return;
      flange.transparent = !opaque;
      flange.depthWrite = opaque;
      flange.needsUpdate = true;
      stage.invalidate();
    };
    flangeOpaque();
    onQualityChange(flangeOpaque);

    // Estado de status de cada cena: cor e se está aceso.
    const statusOf = (hex) => (hex ? { lit: 1, color: new Color('#' + hex) } : { lit: 0, color: off.clone() });
    const _c = new Color(), _e = new Color();
    let clicked = false; // na cena botao: já tocou?
    let clickT = -1, pressT = -1; // tempo das animações (-1 = parada)
    let ctrl = null, lastActive = -1, needApply = false;

    function sceneStatus(s) {
      const d = s.data;
      const hex = d.interacao === 'clique' && !clicked ? d.status_antes_cor : d.status_cor;
      return statusOf(hex);
    }

    function setLight(m, color, lit, base) {
      if (!m) return;
      const force = m.userData.forca_padrao ?? 1;
      m.emissive.copy(color);
      m.emissiveIntensity = force * lit;
      if (base) m.color.copy(base);
    }

    function start(kind) {
      if (reduced()) return;
      if (kind === 'clique') clickT = 0; else pressT = 0;
      stage.setAnimating('pielli', true);
    }

    function onClick(e) {
      if (!ctrl || ctrl.active.data.interacao !== 'clique') return;
      const hit = pick(e, [...CUPULA, ...CLIQUE].map(n => model.node(n)).filter(Boolean));
      if (!hit) return;
      press();
    }
    function press() {
      clicked = true;
      start('clique');
      stage.invalidate();
      section.dataset.interacao = 'feito';
      needApply = true;
      stage.invalidate();
    }
    stage.canvas.addEventListener('click', onClick);
    section.querySelectorAll('[data-acao="clique"]').forEach(b => b.addEventListener('click', press));

    return {
      offsetY(node, p) {
        const u = node.userData;
        let dy = (u.explode_dy ?? 0) * (p.explode ?? 0);
        if (u.grupo === 'liner') dy -= p.liner_dy ?? 0;
        const press = u.press_dy ?? -0.8;
        if (u.grupo === 'prensa' && pressT >= 0) dy += press * pulse(pressT / PRENSA_S, 0.45);
        if (clickT >= 0 && (CLIQUE.includes(node.name) || CUPULA.includes(node.name))) {
          const k = CUPULA.includes(node.name) ? 0.6 : 1; // a cúpula afunda menos que o dome
          dy += press * k * pulse(clickT / CLIQUE_S, 0.3);
        }
        return dy;
      },

      update(p, near, { i, j, t, scenes }) {
        // Status: cor e força interpoladas entre as cenas vizinhas.
        const a = sceneStatus(scenes[i]), b = sceneStatus(scenes[j]);
        const lit = a.lit + (b.lit - a.lit) * t;
        _c.copy(a.color).lerp(b.color, t);
        _e.copy(a.lit ? a.color : b.color).lerp(b.lit ? b.color : a.color, t);
        setLight(icon, _e, lit, _c);
        setLight(leds, _e, lit);
        // Liner: some com fade (liner_visivel interpolado).
        const v = Math.min(1, Math.max(0, p.liner_visivel ?? 1));
        for (const m of [liner, linerTab]) if (m) m.opacity = m.userData.baseOpacity * v;
        for (const n of ['PieliHW_Liner', 'PieliHW_Liner_Aba']) { const o = model.node(n); if (o) o.visible = v > 0.01; }
      },

      tick(dt, active) {
        let changed = needApply;
        needApply = false;
        if (active.index !== lastActive) {
          // Sair da cena do botão desfaz o toque; entrar nas agulhas dispara a prensa.
          if (lastActive >= 0 && clicked && active.data.interacao !== 'clique') { clicked = false; changed = true; }
          section.dataset.interacao = active.data.interacao === 'clique' ? (clicked ? 'feito' : 'clique') : '';
          if (active.key === 'agulhas') start('prensa');
          lastActive = active.index;
        }
        if (clickT >= 0) { clickT += dt; if (clickT >= CLIQUE_S) clickT = -1; changed = true; }
        if (pressT >= 0) { pressT += dt; if (pressT >= PRENSA_S) pressT = -1; changed = true; }
        if (clickT < 0 && pressT < 0) stage.setAnimating('pielli', false);
        return changed;
      },

      attach(api) {
        ctrl = api;
      },
    };
  },
};

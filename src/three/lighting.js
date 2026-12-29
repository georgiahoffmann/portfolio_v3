import { Color, DirectionalLight, PointLight } from 'three';
import { envFade } from './surface.js';
import { createBackdrop } from './backdrop.js';

export const PRESETS = {
  estudio: { background: '#F2F1EE', environment: 1.2, key: 1.2, back: 0 },
  escuro: { background: '#0B0C0E', environment: 0.02, key: 0, back: 2.6 },
};

export function createLighting(stage, look) {
  const { scene } = stage;
  const presets = {
    estudio: { ...PRESETS.estudio, ...look?.estudio },
    escuro: { ...PRESETS.escuro, ...look?.escuro },
  };
  const backdrop = look?.backdrop ? createBackdrop(stage, look.backdrop) : null;
  const studio = new Color(presets.estudio.background);
  const dark = new Color(presets.escuro.background);
  if (!scene.background?.isColor) scene.background = new Color();

  const key = new DirectionalLight(0xffffff, presets.estudio.key);
  key.position.set(-3, 5, 3);
  const backL = new DirectionalLight(0xffffff, 0);
  backL.position.set(-3, 2.5, -4);
  const backR = new DirectionalLight(0xdfe8ff, 0);
  backR.position.set(3.5, 1.5, -3.5);
  for (const l of [key, backL, backR]) { l.target.position.set(0, 0.6, 0); scene.add(l, l.target); }

  const top = look ? new PointLight(0xfff4ea, 0, 0, 2) : null;
  if (top) { top.position.set(-0.9, 2.5, 1.15); scene.add(top); }

  if (look?.shadows) {
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.9, near: 1, far: 12 });
    key.shadow.normalBias = 0.012;
    key.shadow.bias = -0.0004;
    key.shadow.radius = 5;
  }

  let mix = -1;
  function setMix(m) {
    m = Math.min(1, Math.max(0, m));
    if (m === mix) return;
    mix = m;
    const a = presets.estudio, b = presets.escuro;
    scene.background.copy(studio).lerp(dark, m);
    scene.environmentIntensity = a.environment + (b.environment - a.environment) * m;
    key.intensity = a.key + (b.key - a.key) * m;
    backL.intensity = backR.intensity = a.back + (b.back - a.back) * m;
    if (top) top.intensity = (a.top ?? 0) + ((b.top ?? 0) - (a.top ?? 0)) * m;
    envFade.value = (a.fade ?? 0) + ((b.fade ?? 0) - (a.fade ?? 0)) * m;
    backdrop?.setMix(m);
    stage.invalidate();
  }
  setMix(0);

  return {
    lights: { key, backL, backR, top },
    backdrop,
    setMix,
    get mix() { return mix; },
    dispose() { backdrop?.dispose(); if (top) { scene.remove(top); top.dispose(); } for (const l of [key, backL, backR]) { scene.remove(l, l.target); l.dispose(); } },
  };
}

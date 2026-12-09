// Luz e fundo. Dois presets (estúdio e escuro) e uma mistura contínua
// entre eles: `setMix(0)` = estúdio, `setMix(1)` = escuro. Quem anima o
// valor é o controlador de cenas (scroll) ou o GSAP; aqui só se aplica.
// O fundo é do WebGL (scene.background), então a transição
// #0B0C0E ↔ #F2F1EE é interpolada no mesmo frame que a luz.
import { Color, DirectionalLight } from 'three';

// Distâncias pensadas para o produto normalizado (maior lado = 2).
export const PRESETS = {
  estudio: { background: '#F2F1EE', environment: 0.7, key: 1.5, back: 0 },
  escuro: { background: '#0B0C0E', environment: 0.02, key: 0, back: 2.6 },
};

export function createLighting(stage) {
  const { scene } = stage;
  const studio = new Color(PRESETS.estudio.background);
  const dark = new Color(PRESETS.escuro.background);
  if (!scene.background?.isColor) scene.background = new Color();

  // Principal: de cima, à esquerda, levemente à frente.
  const key = new DirectionalLight(0xffffff, PRESETS.estudio.key);
  key.position.set(-3, 5, 3);
  // Contraluz do modo escuro: duas, vindas de trás, uma de cada lado.
  const backL = new DirectionalLight(0xffffff, 0);
  backL.position.set(-3, 2.5, -4);
  const backR = new DirectionalLight(0xdfe8ff, 0);
  backR.position.set(3.5, 1.5, -3.5);
  for (const l of [key, backL, backR]) { l.target.position.set(0, 0.6, 0); scene.add(l, l.target); }

  let mix = -1;
  function setMix(m) {
    m = Math.min(1, Math.max(0, m));
    if (m === mix) return;
    mix = m;
    const a = PRESETS.estudio, b = PRESETS.escuro;
    scene.background.copy(studio).lerp(dark, m);
    scene.environmentIntensity = a.environment + (b.environment - a.environment) * m;
    key.intensity = a.key + (b.key - a.key) * m;
    backL.intensity = backR.intensity = a.back + (b.back - a.back) * m;
    // As três luzes ficam sempre visíveis: esconder muda o número de luzes
    // do shader e força recompilar todos os materiais no meio da transição.
    stage.invalidate();
  }
  setMix(0);

  return {
    lights: { key, backL, backR },
    setMix,
    get mix() { return mix; },
    dispose() { for (const l of [key, backL, backR]) { scene.remove(l, l.target); l.dispose(); } },
  };
}

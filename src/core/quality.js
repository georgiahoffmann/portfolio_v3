// Qualidade adaptativa: 3 níveis, decididos por medição de frame time em
// runtime (nunca por user agent). Só desce de nível; nunca sobe (evita flip-flop).
import { clock, onTick } from './ticker.js';

export const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches;
const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');

// Cada tier é um orçamento. Os valores de partículas/textura são pontos de
// partida; serão calibrados nos aparelhos reais (iPhone 11 / Android médio).
const TIERS = {
  high:   { name: 'high',   maxDpr: isTouch ? 1.5 : 2,   particles: 1.0,  postprocessing: !isTouch, textureMax: 2048 },
  medium: { name: 'medium', maxDpr: isTouch ? 1.25 : 1.5, particles: 0.5,  postprocessing: false,   textureMax: 1024 },
  low:    { name: 'low',    maxDpr: 1,                   particles: 0.2,  postprocessing: false,    textureMax: 512 },
};
const ORDER = ['high', 'medium', 'low'];

const WARMUP = 0.6; // s ignorados (carregamento/layout)
const PROBE = 2.0; // s de amostragem para o tier inicial
const TARGET_FPS = 50; // abaixo disso, de forma sustentada, cai de nível
const SUSTAIN = 2.0; // s abaixo do alvo para descer
const COOLDOWN = 3.0; // s de folga depois de uma descida

const listeners = new Set();
const state = {
  tier: TIERS.high,
  settled: false, // true depois da sondagem inicial
  fps: 60,
  reducedMotion: reducedMq.matches,
  get dpr() {
    return Math.min(window.devicePixelRatio || 1, state.tier.maxDpr);
  },
};

// ?q=high|medium|low trava o nível para testes.
const forced = new URLSearchParams(location.search).get('q');
if (TIERS[forced]) {
  state.tier = TIERS[forced];
  state.settled = true;
}
if (state.reducedMotion) state.tier = TIERS.low;

function setTier(name) {
  if (state.tier.name === name) return;
  state.tier = TIERS[name];
  listeners.forEach(fn => fn(state));
}

reducedMq.addEventListener('change', e => {
  state.reducedMotion = e.matches;
  listeners.forEach(fn => fn(state));
});

/** Chamado quando o tier (ou reduced-motion) muda. Retorna cancelar. */
export function onQualityChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export const quality = state;

let t = 0, probeSum = 0, probeN = 0, below = 0, cooldown = 0;
if (!forced) {
  onTick(c => {
    // Só conta frames depois de um render real: com a cena parada o loop
    // gira vazio a 60 fps e mascararia o custo. Aba oculta e engasgos
    // longos (carregamento, compilação) também não dizem nada sobre a GPU.
    if (!c.prevRendered || !c.visible || c.rawDt > 0.25) return;
    t += c.rawDt;
    if (t < WARMUP) return;
    state.fps += (1 / c.rawDt - state.fps) * 0.1; // média móvel

    if (!state.settled) {
      probeSum += c.rawDt; probeN++;
      if (t >= WARMUP + PROBE) {
        const fps = probeN / probeSum;
        state.settled = true;
        // A página ainda está leve na sondagem; só rebaixa se já estiver ruim.
        if (fps < 40) setTier('low');
        else if (fps < 54) setTier('medium');
      }
      return;
    }
    if (cooldown > 0) { cooldown -= c.rawDt; return; }
    below = state.fps < TARGET_FPS ? below + c.rawDt : 0;
    if (below >= SUSTAIN) {
      const next = ORDER[ORDER.indexOf(state.tier.name) + 1];
      if (next) { setTier(next); cooldown = COOLDOWN; }
      below = 0;
    }
  }, 10);
}

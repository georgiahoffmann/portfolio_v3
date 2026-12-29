import { clock, onTick } from './ticker.js';

export const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches;
const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');

const TIERS = {
  high:   { name: 'high',   maxDpr: isTouch ? 1.5 : 2,   particles: 1.0,  postprocessing: !isTouch, textureMax: 2048 },
  medium: { name: 'medium', maxDpr: isTouch ? 1.25 : 1.5, particles: 0.5,  postprocessing: false,   textureMax: 1024 },
  low:    { name: 'low',    maxDpr: 1,                   particles: 0.2,  postprocessing: false,    textureMax: 512 },
};
const ORDER = ['high', 'medium', 'low'];

const WARMUP = 0.6;
const PROBE = 2.0;
const TARGET_FPS = 50;
const SUSTAIN = 2.0;
const COOLDOWN = 3.0;

const listeners = new Set();
const state = {
  tier: TIERS.high,
  settled: false,
  fps: 60,
  reducedMotion: reducedMq.matches,
  get dpr() {
    return Math.min(window.devicePixelRatio || 1, state.tier.maxDpr);
  },
};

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

export function onQualityChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export const quality = state;

let t = 0, probeSum = 0, probeN = 0, below = 0, cooldown = 0;
if (!forced) {
  onTick(c => {
    if (!c.prevRendered || !c.visible || c.rawDt > 0.25) return;
    t += c.rawDt;
    if (t < WARMUP) return;
    state.fps += (1 / c.rawDt - state.fps) * 0.1;

    if (!state.settled) {
      probeSum += c.rawDt; probeN++;
      if (t >= WARMUP + PROBE) {
        const fps = probeN / probeSum;
        state.settled = true;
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

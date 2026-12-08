// Overlay de dev: FPS, frame time, tier, DPR. Só carrega com `npm run dev`
// ou `?stats` na URL (import dinâmico em main.js, fora do bundle padrão).
import { clock, onTick } from './ticker.js';
import { quality } from './quality.js';

const el = document.createElement('div');
el.setAttribute('data-no-dx', '1');
el.style.cssText =
  'position:fixed;left:8px;bottom:8px;z-index:2147483647;pointer-events:none;' +
  'font:11px/1.4 ui-monospace,Menlo,monospace;color:#D8FF3E;background:rgba(0,0,0,.72);' +
  'padding:6px 8px;border-radius:6px;white-space:pre';
document.body.appendChild(el);

let renderer = null;
/** Ligar quando o renderer existir: stats.attachRenderer(renderer) */
export function attachRenderer(r) { renderer = r; }

let acc = 0, frames = 0, msMax = 0;
onTick(c => {
  acc += c.rawDt; frames++; msMax = Math.max(msMax, c.rawDt * 1000);
  if (acc < 0.5) return;
  let text =
    `${(frames / acc).toFixed(0)} fps · ${(acc / frames * 1000).toFixed(1)} ms (pico ${msMax.toFixed(0)})\n` +
    `tier ${quality.tier.name}${quality.settled ? '' : ' (medindo)'} · dpr ${quality.dpr}` +
    (quality.reducedMotion ? ' · reduced-motion' : '');
  if (renderer) {
    const i = renderer.info;
    text += `\ncalls ${i.render.calls} · tris ${i.render.triangles}` +
            `\ngeo ${i.memory.geometries} · tex ${i.memory.textures}`;
  }
  el.textContent = text;
  acc = 0; frames = 0; msMax = 0;
}, 1000);

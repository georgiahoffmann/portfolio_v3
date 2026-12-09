// Overlay de dev. Só carrega com `npm run dev` ou `?stats` na URL (import
// dinâmico em main.js, fora do bundle de produção).
// Mostra: FPS e frame time (média e pico), nível de qualidade e DPR,
// estado do stage (render, ocioso, fora da tela...), renders por segundo,
// draw calls, triângulos, programas de shader, geometrias e texturas na GPU,
// heap de JS (só Chrome), cena atual, quedas de nível e tempos de
// carregamento da cena 3D.
import { onTick } from './ticker.js';
import { quality, onQualityChange } from './quality.js';

const el = document.createElement('div');
el.setAttribute('data-no-dx', '1');
el.style.cssText =
  'position:fixed;left:8px;bottom:8px;z-index:2147483647;pointer-events:none;' +
  'font:11px/1.45 ui-monospace,Menlo,monospace;color:#D8FF3E;background:rgba(0,0,0,.78);' +
  'padding:7px 9px;border-radius:6px;white-space:pre;max-width:calc(100vw - 16px);overflow:hidden';
document.body.appendChild(el);

const t0 = performance.now();
const drops = [];
onQualityChange(q => {
  drops.push(`${q.tier.name} aos ${((performance.now() - t0) / 1000).toFixed(1)}s (fps ${q.fps.toFixed(0)})`);
  if (drops.length > 3) drops.shift();
});

const MARKS = [
  ['import', 'p3d:import-start', 'p3d:import-ready'],
  ['glb', 'p3d:glb-start', 'p3d:glb-ready'],
  ['parse', 'p3d:glb-ready', 'p3d:parse-ready'],
  ['env', 'p3d:env-start', 'p3d:env-ready'],
  ['compile', 'p3d:compile-start', 'p3d:compile-ready'],
];
function mark(name) { return performance.getEntriesByName(name, 'mark')[0]?.startTime; }
function timings() {
  const parts = [];
  for (const [label, a, b] of MARKS) {
    const s = mark(a), e = mark(b);
    if (s != null && e != null) parts.push(`${label} ${Math.round(e - s)}`);
  }
  const first = mark('p3d:first-frame');
  if (first != null) parts.push(`1º frame em ${(first / 1000).toFixed(2)}s`);
  return parts.length ? `ms: ${parts.join(' · ')}` : '';
}

let acc = 0, frames = 0, msMax = 0, lastRenders = 0;
onTick(c => {
  acc += c.rawDt; frames++; msMax = Math.max(msMax, c.rawDt * 1000);
  if (acc < 0.5) return;
  const lines = [
    `${(frames / acc).toFixed(0)} fps · ${(acc / frames * 1000).toFixed(1)} ms (pico ${msMax.toFixed(0)})`,
    `nível ${quality.tier.name}${quality.settled ? '' : ' (medindo)'} · dpr ${quality.dpr}` +
      ` · fps medido ${quality.fps.toFixed(0)}${quality.reducedMotion ? ' · reduced-motion' : ''}`,
  ];
  const stage = window.__site?.stage;
  if (stage) {
    const { info } = stage.renderer;
    const rps = (stage.stats.renders - lastRenders) / acc;
    lastRenders = stage.stats.renders;
    lines.push(
      `stage ${stage.stats.state} · ${rps.toFixed(0)} renders/s · cpu ${stage.stats.frameMs.toFixed(1)} ms`,
      `calls ${info.render.calls} · tris ${info.render.triangles.toLocaleString('pt-BR')} · programas ${info.programs?.length ?? '?'}`,
      `gpu: geo ${info.memory.geometries} · tex ${info.memory.textures} · ${stage.width}×${stage.height} css`,
    );
    const p = window.__site.product;
    if (p) lines.push(`produto ${p.id} · cena ${stage.stats.scene || '—'} · ${p.model.triangles.toLocaleString('pt-BR')} tris no modelo`);
  }
  if (performance.memory) lines.push(`heap js ${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)} MB`);
  const t = timings();
  if (t) lines.push(t);
  if (drops.length) lines.push(`quedas: ${drops.join(' → ')}`);
  el.textContent = lines.join('\n');
  acc = 0; frames = 0; msMax = 0;
}, 1000);

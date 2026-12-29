import { onTick } from '../core/ticker.js';

export function mountProduct(profile) {
  const section = document.querySelector('[data-product-story]');
  if (!section) return;
  const canvas = section.querySelector('canvas');
  const setState = s => { section.dataset.state = s; };

  if (!hasWebGL()) { setState('fallback'); return; }
  setState('poster');

  afterLoadIdle(() => {
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      start();
    }, { rootMargin: '50% 0px' });
    io.observe(section);
  });

  async function start() {
    setState('loading');
    try {
      performance.mark('p3d:glb-start');
      const buffer = fetch(profile.model).then(r => {
        if (!r.ok) throw new Error(`GLB ${profile.model}: HTTP ${r.status}`);
        return r.arrayBuffer();
      }).then(b => { performance.mark('p3d:glb-ready'); return b; });
      buffer.catch(() => {});
      performance.mark('p3d:import-start');
      const { bootProduct } = await import('../three/product-scene.js');
      performance.mark('p3d:import-ready');
      const { stage } = await bootProduct({ canvas, section, profile, buffer });
      stage.on('lost', () => setState('fallback'));
      stage.on('restored', () => setState('ready'));
      const off = onTick(() => { if (stage.stats.renders > 0) { off(); setState('ready'); } }, 950);
    } catch (err) {
      console.error('[produto 3D]', err);
      setState('fallback');
    }
  }
}

function hasWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}

function afterLoadIdle(fn) {
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}

// Liga a seção 3D de uma página de produto, sem carregar three.js antes
// da hora:
//  1. o HTML, o texto e o poster aparecem primeiro;
//  2. depois do `load` da página, num momento ocioso, e só quando a seção
//     está perto da tela, começam juntos o download do GLB e o import
//     dinâmico do three.js (dois pedidos em paralelo, não em fila);
//  3. com a cena compilada e o primeiro frame pronto, o canvas aparece por
//     cima do poster. Se algo falhar (sem WebGL, contexto perdido, erro de
//     rede), o poster fica.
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
      // GLB e three.js baixam ao mesmo tempo: o fetch não depende do three.
      performance.mark('p3d:glb-start');
      const buffer = fetch(profile.model).then(r => {
        if (!r.ok) throw new Error(`GLB ${profile.model}: HTTP ${r.status}`);
        return r.arrayBuffer();
      }).then(b => { performance.mark('p3d:glb-ready'); return b; });
      buffer.catch(() => {}); // o erro é tratado no await dentro do boot
      performance.mark('p3d:import-start');
      const { bootProduct } = await import('../three/product-scene.js');
      performance.mark('p3d:import-ready');
      const { stage } = await bootProduct({ canvas, section, profile, buffer });
      stage.on('lost', () => setState('fallback'));
      stage.on('restored', () => setState('ready'));
      // Mostra o canvas só depois do primeiro frame desenhado (sem rAF próprio).
      const off = onTick(() => { if (stage.stats.renders > 0) { off(); setState('ready'); } }, 950);
    } catch (err) {
      console.error('[produto 3D]', err);
      setState('fallback');
    }
  }
}

function hasWebGL() {
  try {
    // three.js r163+ exige WebGL2. O contexto de teste é descartado na hora.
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

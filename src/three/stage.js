// Stage: o único renderer WebGL da página e o único lugar que chama render().
//
// - Renderiza dentro do gsap.ticker (via core/ticker), nunca com rAF próprio.
// - Render sob demanda: só desenha se algo invalidou o frame (invalidate) ou
//   se há uma animação contínua registrada (setAnimating).
// - Pausa com a aba oculta e com o canvas fora da tela.
// - DPR vem do nível de qualidade (1.5 no celular, 2 no desktop, 1 no leve).
// - Quem muda estado (scroll, interações, GSAP) só altera valores e chama
//   invalidate(); hooks de onBeforeRender rodam a cada frame ativo, antes do
//   render, para aplicar estados.
import { WebGLRenderer, Scene, PerspectiveCamera, Color, SRGBColorSpace, NeutralToneMapping } from 'three';
import { clock, onTick, onVisibility } from '../core/ticker.js';
import { quality, onQualityChange } from '../core/quality.js';

let current = null;

/** Devolve o stage da página, criando na primeira chamada. */
export function getStage(canvas) {
  if (current && canvas && current.canvas !== canvas) throw new Error('stage: só existe um canvas por página');
  if (!current) current = createStage(canvas);
  return current;
}

function createStage(canvas) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true, // MSAA é barato nas GPUs de tile (iPhone) e evita serrilhado com DPR 1.5
    alpha: false, // fundo pelo WebGL (scene.background), sem canvas transparente
    stencil: false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.localClippingEnabled = true; // cortes por material; custo zero sem planos

  const scene = new Scene();
  scene.background = new Color('#F2F1EE');
  const camera = new PerspectiveCamera(23, 16 / 9, 0.01, 100);

  const animating = new Set();
  const beforeRender = new Set();
  const resizeHooks = new Set();
  const listeners = { lost: new Set(), restored: new Set() };
  let dirty = true, running = false, onScreen = false, visible = !document.hidden;
  let width = 0, height = 0, dpr = 0;
  let pipeline = null; // render alternativo (ex.: bloom); null = renderer.render direto

  const stats = { renders: 0, frameMs: 0, state: 'parado', scene: '' };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const d = quality.dpr;
    if (w === width && h === height && d === dpr) return;
    width = w; height = h; dpr = d;
    renderer.setPixelRatio(d);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resizeHooks.forEach(fn => fn(w, h));
    dirty = true;
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen) dirty = true;
  });
  io.observe(canvas);
  const offVis = onVisibility(v => { visible = v; if (v) dirty = true; });
  const offQuality = onQualityChange(() => { resize(); dirty = true; });

  function onLost(e) {
    e.preventDefault(); // permite o restore
    running = false;
    listeners.lost.forEach(fn => fn());
  }
  function onRestored() {
    running = true;
    dirty = true;
    listeners.restored.forEach(fn => fn());
  }
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  const offTick = onTick(c => {
    if (!running || !visible || !onScreen) {
      stats.state = !running ? 'parado' : !visible ? 'aba oculta' : 'fora da tela';
      return;
    }
    beforeRender.forEach(fn => fn(c));
    if (!dirty && animating.size === 0) { stats.state = 'ocioso'; return; }
    dirty = false;
    const t0 = performance.now();
    if (pipeline) pipeline(); else renderer.render(scene, camera);
    stats.frameMs = performance.now() - t0; // tempo de CPU do render (a GPU roda depois)
    if (++stats.renders === 1) performance.mark('p3d:first-frame');
    stats.state = animating.size ? `animando (${[...animating].join(', ')})` : 'render';
    c.rendered = true;
  }, 900);

  const stage = {
    canvas, renderer, scene, camera, stats,
    get width() { return width; },
    get height() { return height; },
    /** Pede um novo frame. */
    invalidate() { dirty = true; },
    /** Mantém o render contínuo enquanto `key` estiver ativa (ex.: pulso, tween). */
    setAnimating(key, on) {
      if (on === animating.has(key)) return;
      on ? animating.add(key) : animating.delete(key);
      dirty = true;
    },
    /** Troca o render final (pós-processamento); null volta ao render direto. */
    setPipeline(fn) { pipeline = fn; dirty = true; },
    onBeforeRender(fn) { beforeRender.add(fn); return () => beforeRender.delete(fn); },
    onResize(fn) { resizeHooks.add(fn); if (width) fn(width, height); return () => resizeHooks.delete(fn); },
    on(evt, fn) { listeners[evt].add(fn); return () => listeners[evt].delete(fn); },
    /** Compila os shaders da cena antes de mostrar (evita engasgo no 1º scroll). */
    async compile() {
      resize();
      await renderer.compileAsync(scene, camera);
    },
    start() { resize(); running = true; dirty = true; },
    stop() { running = false; },
    /** Libera geometrias, materiais e texturas de um objeto (troca de produto). */
    disposeObject,
    /** Desmonta tudo (saída da página / SPA futura). */
    dispose() {
      running = false;
      offTick(); offVis(); offQuality();
      ro.disconnect(); io.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      disposeObject(scene);
      renderer.dispose();
      current = null;
    },
  };
  if (window.__site) window.__site.stage = stage;
  return stage;
}

/**
 * Remove o objeto da cena e libera o que é dele. Texturas compartilhadas
 * (o environment) não ficam em materiais do GLB e por isso não são tocadas.
 */
export function disposeObject(root) {
  const seen = new Set();
  root.traverse(o => {
    if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
    const mats = o.material ? [].concat(o.material) : [];
    for (const m of mats) {
      if (seen.has(m)) continue;
      seen.add(m);
      for (const v of Object.values(m)) if (v && v.isTexture && !seen.has(v)) { seen.add(v); v.dispose(); }
      m.dispose();
    }
  });
  root.parent?.remove(root);
}

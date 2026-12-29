import { WebGLRenderer, Scene, PerspectiveCamera, Color, SRGBColorSpace, NeutralToneMapping } from 'three';
import { clock, onTick, onVisibility } from '../core/ticker.js';
import { quality, onQualityChange } from '../core/quality.js';

let current = null;

export function getStage(canvas) {
  if (current && canvas && current.canvas !== canvas) throw new Error('stage: só existe um canvas por página');
  if (!current) current = createStage(canvas);
  return current;
}

function createStage(canvas) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.localClippingEnabled = true;

  const scene = new Scene();
  scene.background = new Color('#F2F1EE');
  const camera = new PerspectiveCamera(23, 16 / 9, 0.01, 100);

  const animating = new Set();
  const beforeRender = new Set();
  const resizeHooks = new Set();
  const listeners = { lost: new Set(), restored: new Set() };
  let dirty = true, running = false, onScreen = false, visible = !document.hidden;
  let width = 0, height = 0, dpr = 0;
  let pipeline = null;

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
    e.preventDefault();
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
    renderer.shadowMap.needsUpdate = true;
    if (pipeline) pipeline(); else renderer.render(scene, camera);
    stats.frameMs = performance.now() - t0;
    if (++stats.renders === 1) performance.mark('p3d:first-frame');
    stats.state = animating.size ? `animando (${[...animating].join(', ')})` : 'render';
    c.rendered = true;
  }, 900);

  const stage = {
    canvas, renderer, scene, camera, stats,
    get width() { return width; },
    get height() { return height; },
    invalidate() { dirty = true; },
    setAnimating(key, on) {
      if (on === animating.has(key)) return;
      on ? animating.add(key) : animating.delete(key);
      dirty = true;
    },
    setPipeline(fn) { pipeline = fn; dirty = true; },
    onBeforeRender(fn) { beforeRender.add(fn); return () => beforeRender.delete(fn); },
    onResize(fn) { resizeHooks.add(fn); if (width) fn(width, height); return () => resizeHooks.delete(fn); },
    on(evt, fn) { listeners[evt].add(fn); return () => listeners[evt].delete(fn); },
    async compile() {
      resize();
      await renderer.compileAsync(scene, camera);
    },
    start() { resize(); running = true; dirty = true; },
    stop() { running = false; },
    disposeObject,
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

import { Vector3 } from 'three';
import { justify } from './justify.js';
import { quality } from '../core/quality.js';

const _p = new Vector3(), _n = new Vector3(), _c = new Vector3();
const FACING = 0.12;
const WIDTHS = [306, 280];
const WIDTHS_TIGHT = [280, 202];
const TIGHT = 1160;
const NARROW = 0.86;
const bi = t => `<span data-l="pt">${t[0]}</span><span data-l="en">${t[1]}</span>`;
export function createPoints({ stage, model, section, controller, points }) {
  const touch = controller.touch;
  const { camera, canvas } = stage;
  const layer = document.createElement('div');
  layer.className = 'product-points';
  layer.innerHTML = `
    <span class="point-line" aria-hidden="true"></span>
    <div class="point-card" aria-hidden="true"></div>
    <p class="point-voice" aria-live="polite"></p>`;
  const line = layer.querySelector('.point-line'), card = layer.querySelector('.point-card'), voice = layer.querySelector('.point-voice');
  let open = null, anchored = true, top = 0;

  const items = points.flatMap((p, i) => {
    const node = model.node(p.node);
    if (!node?.geometry) return [];
    node.geometry.computeBoundingBox();
    const b = node.geometry.boundingBox;
    const at = new Vector3(...['x', 'y', 'z'].map((k, a) => b.min[k] + (b.max[k] - b.min[k]) * p.at[a]));
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'point';
    el.dataset.ponto = p.key;
    el.dataset.cursor = p.cursor;
    el.style.setProperty('--atraso', `${(i * 0.7).toFixed(1)}s`);
    el.setAttribute('aria-expanded', 'false');
    el.innerHTML = `<i></i><span class="point-voice">${bi(p.title)}</span>`;
    el.addEventListener('click', () => select(p.key));
    layer.append(el);
    return [{ ...p, node, local: at, el, x: 0, y: 0, shown: null }];
  });
  section.querySelector('.product-sticky').append(layer);

  const sceneHas = p => (controller.active.params[touch.channels[p.action]?.param] ?? 0) > 0.5 || p.scenes?.includes(controller.active.key);

  let mouse = null, settle = 0;
  const onMove = e => { if (e.isTrusted && e.pointerType === 'mouse') mouse = [e.clientX, e.clientY]; };
  document.addEventListener('pointermove', onMove);
  const relabel = () => {
    if (!mouse) return;
    const [clientX, clientY] = mouse;
    document.elementFromPoint(clientX, clientY)?.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX, clientY, pointerType: 'mouse' }));
  };
  const refreshCursor = () => { relabel(); clearTimeout(settle); settle = setTimeout(relabel, 1300); };

  function select(key) {
    const next = items.find(p => p.key === key);
    if (!next || next === open) { close(); return; }
    const previous = open;
    if (previous?.acted && previous.action) touch.set(previous.action, false);
    open = next;
    next.acted = !sceneHas(next);
    if (next.acted) {
      if (next.action) touch.set(next.action, true);
      if (next.view) touch.look(next.view);
    }
    for (const p of items) { p.el.setAttribute('aria-expanded', String(p === next)); p.el.dataset.cursor = p === next ? 'CLOSE' : p.cursor; }
    next.el.classList.add('is-seen');
    layer.classList.add('is-open');
    show(next);
    lift();
    stage.invalidate();
    refreshCursor();
  }

  function lift() {
    if (!open || anchored) { touch.raise(0); return; }
    const h = stage.height, size = Math.min((h - top) * 0.9, stage.width * 1.2);
    const floor = card.offsetTop - 12;
    if (open.close) { touch.raise((h - floor) / h - 0.05); return; }
    const zoom = Math.min(1, (floor - top - 12) / size);
    touch.raise(((top + h) / 2 - floor + size * zoom / 2) / (h / 2), zoom);
  }

  function widths() {
    if (anchored) return stage.width < TIGHT ? WIDTHS_TIGHT : WIDTHS;
    const full = Math.min(460, stage.width - 56);
    return [full, Math.round(full * NARROW)];
  }

  function show(p) {
    card.innerHTML = `<span class="point-title">${bi(p.title)}</span><p class="point-text">${bi(p.text)}</p>`;
    justify(card.lastElementChild, p.text, widths());
    voice.innerHTML = bi(p.text);
    layer.classList.remove('is-entering');
    void layer.offsetWidth;
    layer.classList.add('is-entering');
    if (!quality.reducedMotion && typeof dxCollect === 'function') dxCollect(card).forEach(dxRevealText);
  }

  function close(restore = true) {
    if (!open) return;
    const p = open;
    open = null;
    p.el.setAttribute('aria-expanded', 'false');
    p.el.dataset.cursor = p.cursor;
    touch.raise(0);
    layer.classList.remove('is-open', 'is-entering');
    voice.textContent = '';
    refreshCursor();
    if (!restore || !p.acted) return;
    if (p.view || touch.channels[p.action]?.view) touch.reset();
    else if (p.action) touch.set(p.action, false);
  }

  const tips = section.querySelector('[data-dicas]');
  let hidden = false;
  const onTips = () => {
    hidden = !hidden;
    if (hidden) close();
    tips.setAttribute('aria-pressed', String(hidden));
    layer.classList.toggle('is-hidden', hidden);
  };
  tips?.addEventListener('click', onTips);

  touch.hooks.point = key => {
    if (!hidden) { select(key); return; }
    const p = items.find(q => q.key === key);
    if (p?.action) touch.toggle(p.action);
    else if (p?.view) touch.look(p.view);
  };
  touch.hooks.away = () => close();
  touch.hooks.reset = () => close(false);
  const offScene = controller.onSceneChange(() => close());
  const onKey = e => { if (e.key === 'Escape') close(); };
  addEventListener('keydown', onKey);

  const offSize = stage.onResize(() => { top = document.querySelector('.case-nav')?.offsetHeight ?? 0; if (open) { justify(card.lastElementChild, open.text, widths()); lift(); } });

  const offFrame = stage.onBeforeRender(() => {
    const w = stage.width, h = stage.height;
    for (const p of items) {
      p.node.localToWorld(_p.copy(p.local));
      let seen = true;
      if (p.normal) {
        _n.fromArray(p.normal).transformDirection(p.node.matrixWorld);
        seen = _n.dot(_c.copy(camera.position).sub(_p).normalize()) > FACING;
      }
      _p.project(camera);
      const x = (_p.x + 1) / 2 * w, y = (1 - _p.y) / 2 * h;
      seen &&= x > 16 && x < w - 16 && y > top + 12 && y < h - 16;
      if (seen !== p.shown) { p.shown = seen; p.el.classList.toggle('is-visible', seen); }
      if (Math.abs(x - p.x) + Math.abs(y - p.y) > 0.05) {
        p.x = x; p.y = y;
        p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
    }
    const wide = w > 860 && w / h > 1;
    if (wide !== anchored) { anchored = wide; layer.classList.toggle('is-bottom', !wide); if (open) justify(card.lastElementChild, open.text, widths()); lift(); }
    if (!open) return;
    const over = !!open.scenes?.includes(controller.active.key) && touch.freed < 0.5;
    layer.classList.toggle('is-over', over);
    if (!wide) { card.style.transform = ''; return; }
    const right = open.side ? open.side === 'right' : open.x >= w / 2;
    const gap = Math.min(w * 0.215, w / 2 - card.offsetWidth - 20);
    const edge = w / 2 + (right ? gap : -gap);
    const low = h - card.offsetHeight - 84;
    const y = over ? low : Math.max(top + 40, Math.min(low, open.y));
    card.style.transform = `translate3d(${(right ? edge : edge - card.offsetWidth).toFixed(1)}px, ${(y - 7).toFixed(1)}px, 0)`;
    const from = open.x + (right ? 9 : -9), to = edge + (right ? -12 : 12);
    const dx = to - from, dy = y - open.y;
    line.style.transform = `translate3d(${from.toFixed(1)}px, ${open.y.toFixed(1)}px, 0) rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
    line.style.width = `${Math.hypot(dx, dy).toFixed(1)}px`;
    line.style.opacity = open.shown && !over && (right ? dx > 8 : dx < -8) ? '' : '0';
  });

  return { select, close, items, dispose() { offFrame(); offSize(); offScene(); clearTimeout(settle); document.removeEventListener('pointermove', onMove); removeEventListener('keydown', onKey); tips?.removeEventListener('click', onTips); layer.remove(); } };
}

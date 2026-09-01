// Shared runtime effects used by both index.html (home + case template) and honda.html.
// Adapted from the Portfolio.dc.html / Honda Case Prototype.dc.html design-tool source —
// framework glue (DCLogic refs/state) stripped out, DOM effects kept as-is.

// Character set + timing match the reference DecryptedText component's
// default (non-sequential) mode: every tick reshuffles the whole string at
// once from this pool, rather than resolving left-to-right.
const DX_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+';
const DX_SPEED = 50, DX_MAX_ITER = 10;
const dxr = () => DX_POOL[(Math.random() * DX_POOL.length) | 0];
const dxScramble = s => { let o = ''; for (const c of s) o += /\s/.test(c) ? c : dxr(); return o; };

const A_POOL = ' .```^:-=+*!?%$0369ABNOWX#/<>|';
const arc = () => A_POOL[(Math.random() * A_POOL.length) | 0];

const CURSOR_PT = {
  'PORTO ALEGRE TIME': 'HORA EM PORTO ALEGRE', 'READ IN ENGLISH': 'LER EM INGLÊS',
  'HI THERE!': 'OI, TUDO BEM?', 'CONNECT': 'CONECTAR', 'SCROLL': 'SCROLLE',
  'MORPH THE TYPE': 'DEFORME O TIPO', 'READ ABOUT': 'LEIA SOBRE MIM',
  'HOVER TO EMBOLDEN': 'PASSE PARA DESTACAR', 'BROWSE WORK': 'VEJA OS TRABALHOS',
  'OPEN CASE': 'ABRIR CASE', 'SOON': 'EM BREVE', 'BACK TO HOME': 'VOLTAR PARA HOME',
  'BACK TO TOP': 'VOLTAR AO TOPO', 'SEND EMAIL': 'ENVIAR EMAIL', 'TRIGGER': 'ACIONAR',
  'HI :)': 'OLÁ :)'
};

// --- Custom cursor: a mix-blend-mode dot that eases toward the pointer and
// carries a text label read from the nearest [data-cursor] ancestor. -------
function bindCursor(dotEl, labelEl, getLang, getLoadingLabel) {
  if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
  let cx = -200, cy = -200, mx = -200, my = -200, raf = null, tone = null, flashT = null;
  const frame = () => {
    const k = 0.22;
    cx += (mx - cx) * k; cy += (my - cy) * k;
    dotEl.style.transform = `translate3d(${(cx - 7).toFixed(1)}px, ${(cy - 7).toFixed(1)}px, 0)`;
    if (labelEl) labelEl.style.transform = `translate3d(${(cx + 18).toFixed(1)}px, ${(cy - 13).toFixed(1)}px, 0)`;
    const done = Math.abs(mx - cx) < 0.2 && Math.abs(my - cy) < 0.2;
    raf = done ? null : requestAnimationFrame(frame);
  };
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX; my = e.clientY;
    dotEl.style.visibility = 'visible';
    // While the site is still loading (intro playing), the label pins to a
    // fixed "[loading...]" prompt instead of reacting to whatever it's over.
    const loadingTxt = getLoadingLabel ? getLoadingLabel() : null;
    let txt;
    if (loadingTxt != null) {
      txt = loadingTxt;
    } else {
      const hit = e.target && e.target.closest ? e.target.closest('[data-cursor]') : null;
      const raw = hit ? hit.getAttribute('data-cursor') : '';
      txt = getLang() === 'pt' ? (CURSOR_PT[raw] || raw) : raw;
    }
    if (labelEl && labelEl.textContent !== txt) { labelEl.textContent = txt; labelEl.style.display = txt ? 'block' : 'none'; }
    if (labelEl) {
      const tn = e.target && e.target.closest ? e.target.closest('[data-nav-tone]') : null;
      const onDark = tn && tn.getAttribute('data-nav-tone') === 'light';
      const next = onDark ? 'd' : 'l';
      if (tone !== next) {
        tone = next;
        labelEl.style.color = onDark ? '#FDFCF8' : '#1A1B14';
        labelEl.style.background = onDark ? 'rgba(253,252,248,.16)' : 'rgba(253,252,248,.62)';
        labelEl.style.borderColor = onDark ? 'rgba(253,252,248,.4)' : 'rgba(17,17,17,.18)';
      }
    }
    if (raf == null) raf = requestAnimationFrame(frame);
  });
  const flash = () => {
    dotEl.style.mixBlendMode = 'normal';
    dotEl.style.background = '#F36685';
    clearTimeout(flashT);
    flashT = setTimeout(() => { dotEl.style.background = '#FFFFFF'; dotEl.style.mixBlendMode = 'difference'; }, 280);
  };
  document.addEventListener('pointerdown', flash);
  window.addEventListener('blur', () => { dotEl.style.visibility = 'hidden'; });
  document.addEventListener('mouseleave', () => { dotEl.style.visibility = 'hidden'; });
}

// --- Shared case-study image modal. ---------------------------------------
// Only labelled editorial images are eligible, so decorative/card imagery
// and the interactive phone prototype keep their original behavior.
function bindCaseImageModal(scope) {
  const findCaption = img => {
    let node = img.parentElement;
    while (node && node !== document.body) {
      const caption = node.querySelector(':scope > figcaption');
      if (caption) return caption;
      if (node.matches('section')) break;
      node = node.parentElement;
    }
    return null;
  };

  const images = scope.querySelectorAll('body[data-case-view] section img, .case-view[data-case-view] section img');
  images.forEach(img => {
    if (!findCaption(img)) return;
    img.dataset.caseZoom = '1';
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
  });

  if (document.body.dataset.caseModalBound) return;
  document.body.dataset.caseModalBound = '1';
  const modal = document.createElement('div');
  modal.className = 'case-image-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-hidden', 'true');
  modal.setAttribute('aria-label', 'Image preview');
  modal.setAttribute('data-no-dx', '1');
  modal.innerHTML = `<div class="case-image-modal-panel">
    <button class="case-image-modal-close" type="button" aria-label="Close / Fechar">X</button>
    <div class="case-image-modal-media"><img alt=""></div>
    <p class="case-image-modal-caption"></p>
  </div>`;
  document.body.appendChild(modal);

  const modalImg = modal.querySelector('.case-image-modal-media img');
  const modalCaption = modal.querySelector('.case-image-modal-caption');
  const closeButton = modal.querySelector('.case-image-modal-close');
  let opener = null;
  let previousOverflow = '';

  const open = img => {
    const caption = findCaption(img);
    if (!caption) return;
    opener = img;
    modalImg.src = img.currentSrc || img.src;
    modalImg.alt = caption.textContent.trim();
    modalCaption.innerHTML = caption.innerHTML;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    closeButton.focus({ preventScroll: true });
  };
  const close = () => {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modalImg.removeAttribute('src');
    document.body.style.overflow = previousOverflow;
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  };
  const activate = target => {
    const img = target.closest && target.closest('img[data-case-zoom]');
    if (img) open(img);
  };

  document.addEventListener('click', event => activate(event.target));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { close(); return; }
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('img[data-case-zoom]')) {
      event.preventDefault();
      open(event.target);
    }
  });
  closeButton.addEventListener('click', event => { event.stopPropagation(); close(); });
  modal.addEventListener('click', event => { if (event.target === modal) close(); });
}

// --- Grain overlay: a repeating SVG-noise layer over a section. -----------
function grainURL(light) {
  const lum = light ? 1 : 0.48;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="250"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" stitchTiles="stitch" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 ${lum} 0 0 0 0 ${lum} 0 0 0 0 ${lum} 1 0 0 0 0"/><feComponentTransfer><feFuncA type="linear" slope="1.6" intercept="-0.25"/></feComponentTransfer></filter><rect width="250" height="250" filter="url(#n)"/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}
function addGrain(sec) {
  const V = '8';
  // Case-study pages (Honda's whole page, and the w2/w3 case template) never
  // get the grain texture — it read as an unwanted greyish film over the
  // content, not the intended subtle paper-grain accent.
  if (sec.closest && sec.closest('[data-case-view]')) {
    const g0 = sec.querySelector(':scope > [data-grain]');
    if (g0) g0.remove();
    return;
  }
  const old = sec.querySelector(':scope > [data-grain]');
  if (old && old.getAttribute('data-grain') === V) return;
  if (old) old.remove();
  const light = sec.getAttribute('data-nav-tone') === 'light';
  const g = document.createElement('div');
  g.setAttribute('data-grain', V);
  g.setAttribute('data-no-reveal', '1');
  g.style.cssText = `position:absolute;inset:0;z-index:0;pointer-events:none;mix-blend-mode:${light ? 'screen' : 'multiply'};opacity:.15;background-image:${grainURL(light)};background-repeat:repeat;background-size:250px 250px;animation:grainDrift .22s steps(2,end) infinite;will-change:background-position`;
  if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
  sec.appendChild(g);
}

// --- Hover glitch on [data-afx] labels (nav toggle, section brackets): a
// few scrambled frames of the label's own text, then it settles back. -----
function asciiFlick(el, frames) {
  if (!el || el._afx || el.children.length) return;
  if (el.dataset.dxKind === 't' && el.dataset.dxDone !== '1') return;
  if (!el.dataset.afxOrig) {
    const tn = [...el.childNodes].filter(n => n.nodeType === 3 && n.nodeValue.trim());
    el.dataset.afxOrig = tn.map(n => (n.__dx && n.__dx.full) || n.nodeValue).join('');
  }
  const orig = el.dataset.afxOrig;
  if (!orig || !orig.trim()) return;
  el._afx = true;
  const total = frames || 6;
  let f = 0;
  const stop = () => { clearInterval(t); el.textContent = el.dataset.afxOrig; el._afx = false; };
  const t = setInterval(() => {
    if (++f >= total) { stop(); return; }
    el.textContent = orig.replace(/[^\s]/g, ch => Math.random() > 0.42 ? ch : arc());
  }, 45);
  setTimeout(stop, total * 45 + 300);
}
function bindAsciiFlick(scope) {
  scope.addEventListener('mouseover', e => {
    const t = e.target && e.target.closest ? e.target.closest('[data-afx]') : null;
    if (t && !t.contains(e.relatedTarget)) asciiFlick(t);
  });
}

// Mirrors hover interactions on touch screens without making an ordinary tap
// feel delayed. The state begins after 420ms and clears as soon as the finger
// is released or moves, which also avoids sticky :hover behaviour on mobile.
function bindHoldInteractions(scope) {
  if (!window.matchMedia || !window.matchMedia('(hover: none)').matches) return;
  const selector = '.h-lime,.h-underline-lime,.h-arrow,.h-row,.h-invert,.h-lime-bg,[data-open]';
  let target = null, timer = null, held = false;
  const clear = () => {
    clearTimeout(timer);
    if (target) {
      target.classList.remove('is-held');
      if (held) target.dispatchEvent(new CustomEvent('holdend'));
    }
    target = null;
    held = false;
  };
  scope.addEventListener('touchstart', e => {
    clear();
    target = e.target.closest && e.target.closest(selector);
    if (!target) return;
    timer = setTimeout(() => {
      held = true;
      target.classList.add('is-held');
      target.dispatchEvent(new CustomEvent('holdstart'));
      const afx = target.matches('[data-afx]') ? target : target.querySelector('[data-afx]');
      if (afx) asciiFlick(afx);
      if (navigator.vibrate) navigator.vibrate(12);
    }, 420);
  }, { passive: true });
  scope.addEventListener('touchmove', clear, { passive: true });
  scope.addEventListener('touchcancel', clear, { passive: true });
  scope.addEventListener('touchend', () => setTimeout(clear, held ? 140 : 0), { passive: true });
}

// --- Ambient letter glitch on [data-flk] labels: unprompted, on a timer —
// every tick, one on-screen label flashes 2 of its own letters (a different
// pair each time) then settles back, with no hover or click involved. ------
function flkTick(scope, isReady) {
  if (isReady && !isReady()) return;
  const els = [...scope.querySelectorAll('[data-flk]')].filter(e => {
    if (e.children.length) return false;
    if (e.dataset.dxKind === 't' && e.dataset.dxDone !== '1') return false;
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = e.getBoundingClientRect();
    return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
  });
  if (!els.length) return;
  const el = els[(Math.random() * els.length) | 0];
  if (!el.dataset.flkOrig) el.dataset.flkOrig = el.textContent;
  const orig = el.dataset.flkOrig;
  const hits = [];
  for (let i = 0; i < orig.length; i++) if (!/\s/.test(orig[i])) hits.push(i);
  if (!hits.length) return;
  const chosen = new Set();
  const want = Math.min(2, hits.length);
  while (chosen.size < want) chosen.add(hits[(Math.random() * hits.length) | 0]);
  const chars = orig.split('');
  chosen.forEach(i => { chars[i] = arc(); });
  clearTimeout(el._flkRevert);
  el.textContent = chars.join('');
  el._flkRevert = setTimeout(() => { el.textContent = el.dataset.flkOrig; }, 180);
}
function bindAmbientFlicker(scope, everyMs, isReady) {
  return setInterval(() => flkTick(scope, isReady), everyMs || 2000);
}

// --- Scroll-triggered decrypt reveal: text nodes scramble-in as they enter
// the viewport; images/shapes dissolve in through a cell grid. ------------
function dxCollect(scope) {
  const groups = new Map();
  const w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode;
    if (n.__dx || !n.nodeValue || !n.nodeValue.trim() || n.nodeValue.length > 700) continue;
    const p = n.parentElement;
    if (!p || p.closest('[data-no-dx]')) continue;
    if (p.closest('[data-dx-done="1"]')) continue;
    n.__dx = { full: n.nodeValue };
    n.nodeValue = dxScramble(n.nodeValue);
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(n);
  }
  const els = [];
  groups.forEach((nodes, el) => { el._dxNodes = (el._dxNodes || []).concat(nodes); el.dataset.dxKind = 't'; els.push(el); });
  scope.querySelectorAll('img').forEach(el => {
    if (el.dataset.dxKind || el.closest('[data-no-dx]')) return;
    el.dataset.dxKind = 's';
    el.style.opacity = '0';
    els.push(el);
  });
  return els;
}
// Non-sequential decrypt: every tick reshuffles the entire string at once
// (all characters, not a left-to-right sweep), for DX_MAX_ITER ticks, then
// snaps straight to the real text — matching the reference component.
function dxRevealText(el) {
  const nodes = (el._dxNodes || []).filter(n => n.__dx && n.isConnected);
  el._dxAll = nodes;
  el._dxStart = Date.now();
  el._dxNodes = null;
  if (!nodes.length) { el.dataset.dxDone = '1'; return; }
  let iter = 0;
  const t = setInterval(() => {
    iter++;
    if (iter >= DX_MAX_ITER) {
      clearInterval(t);
      nodes.forEach(n => { n.nodeValue = n.__dx.full; });
      el.dataset.dxDone = '1';
      return;
    }
    nodes.forEach(n => {
      const full = n.__dx.full;
      let o = '';
      for (let i = 0; i < full.length; i++) o += /\s/.test(full[i]) ? full[i] : dxr();
      n.nodeValue = o;
    });
  }, DX_SPEED);
}
function dxBg(el) {
  let n = el;
  while (n && n.nodeType === 1) {
    const c = getComputedStyle(n).backgroundColor;
    if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c;
    n = n.parentElement;
  }
  return '#F3F0E9';
}
function dxRevealShape(el, bg, opts) {
  opts = opts || {};
  el._dxStart = Date.now();
  const host = el.tagName === 'IMG' ? (el.parentElement || el) : el;
  const r = host.getBoundingClientRect();
  el.style.transition = 'opacity .2s ease';
  el.style.opacity = '1';
  if (!r.width || !r.height) { el.dataset.dxDone = '1'; return; }
  if (opts.skipLarge && r.width * r.height > 900000) { el.dataset.dxDone = '1'; return; }
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const cellPx = opts.cellPx || 30, maxCells = opts.maxCells || 28;
  const cols = Math.max(2, Math.min(maxCells, Math.round(r.width / cellPx)));
  const rows = Math.max(2, Math.min(maxCells, Math.round(r.height / cellPx)));
  const ov = document.createElement('div');
  ov.setAttribute('data-no-dx', '1');
  ov.setAttribute('data-no-reveal', '1');
  ov.setAttribute('data-dx-ov', '1');
  ov.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none;display:grid;grid-template-columns:repeat(' + cols + ',1fr);grid-template-rows:repeat(' + rows + ',1fr)';
  const cells = [];
  for (let i = 0; i < cols * rows; i++) {
    const c = document.createElement('span');
    c.style.cssText = 'background:' + bg + ';transition:opacity .18s linear';
    ov.appendChild(c);
    cells.push(c);
  }
  host.appendChild(ov);
  const order = cells.map((c, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0;[order[i], order[j]] = [order[j], order[i]]; }
  const step = 560 / order.length;
  order.forEach((idx, k) => setTimeout(() => { cells[idx].style.opacity = '0'; }, k * step));
  setTimeout(() => { ov.remove(); el.dataset.dxDone = '1'; }, 900);
}
function dxFinish(el) {
  if (el.dataset.dxDone === '1') return;
  if (el.dataset.dxKind === 's') {
    el.style.opacity = '1';
    const host = el.parentElement;
    if (host) host.querySelectorAll(':scope > [data-dx-ov]').forEach(o => o.remove());
  } else {
    (el._dxAll || []).forEach(n => { if (n.__dx && n.isConnected) n.nodeValue = n.__dx.full; });
  }
  el._dxNodes = null;
  el.dataset.dxDone = '1';
}

// A small controller that pumps a pending set of dx elements into view as
// they scroll on-screen, capping simultaneous image dissolves.
function createDxPump(shapeOpts) {
  const pending = new Set(), running = new Set();
  let timer = null;
  function sweepStalled(force) {
    const now = Date.now();
    [...running].forEach(el => {
      if (!el.isConnected || el.dataset.dxDone === '1') { running.delete(el); return; }
      if (force || now - (el._dxStart || now) > 2000) { dxFinish(el); running.delete(el); }
    });
  }
  function start() {
    if (timer) return;
    timer = setInterval(() => {
      sweepStalled();
      if (!pending.size) return;
      const vh = window.innerHeight;
      let k = 0, shapes = 0;
      [...pending].forEach(el => {
        if (!el.isConnected) { pending.delete(el); return; }
        const r = el.getBoundingClientRect();
        if (r.top > vh * 0.94) return;
        const isShape = el.dataset.dxKind === 's';
        if (isShape && shapes >= 2) return;
        if (isShape) shapes++;
        pending.delete(el);
        running.add(el);
        const d = (k++) * 60;
        if (isShape) setTimeout(() => dxRevealShape(el, dxBg(el.parentElement || el), shapeOpts), d);
        else setTimeout(() => dxRevealText(el), d);
      });
    }, 200);
  }
  return {
    collect(scope) { dxCollect(scope).forEach(el => pending.add(el)); start(); },
    sweepStalled,
    stop() { clearInterval(timer); timer = null; }
  };
}

// --- Section reveal-down on first scroll into view. -----------------------
function revealChildren(sec) {
  if (sec.dataset.revealed) return;
  sec.dataset.revealed = '1';
  const kids = sec.querySelectorAll(':scope > div > *, :scope > div > div > *');
  const seen = new Set();
  let i = 0;
  kids.forEach(el => {
    if (seen.has(el) || el.closest('[data-no-reveal]')) return;
    seen.add(el);
    el.style.animation = `revealDown 600ms cubic-bezier(.22,.85,.24,1) ${Math.min(i * 30, 240)}ms both`;
    i++;
  });
}

// --- 3D tilt on hover for case-card tiles. --------------------------------
function attachTilt(el, amp, scale) {
  if (!el || el.dataset.tilt === '1') return;
  el.dataset.tilt = '1';
  const inner = el.firstElementChild;
  if (!inner) return;
  amp = amp ?? 12; scale = scale ?? 1.06;
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    inner.style.transform = 'rotateY(' + (px * amp).toFixed(2) + 'deg) rotateX(' + (-py * amp).toFixed(2) + 'deg) scale(' + scale + ')';
  });
  el.addEventListener('mouseleave', () => { inner.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)'; });
}

// --- "Coming soon" placeholder: fills a case-row's image slot with
// continuously-glitching letters standing in for the future cover — a
// deliberately imperfect grid (some cells left blank) rather than a solid
// block, since it's only suggesting where the image will eventually sit. --
function buildAsciiPlaceholder(slot, interval) {
  const r = slot.getBoundingClientRect();
  const CW = 7, CH = 11;
  const w = r.width || slot.offsetWidth || 200, h = r.height || slot.offsetHeight || 96;
  const cols = Math.max(6, Math.round(w / CW)), rows = Math.max(3, Math.round(h / CH));
  const ov = document.createElement('div');
  ov.setAttribute('data-no-dx', '1');
  ov.style.cssText = `position:absolute;inset:0;display:grid;grid-template-columns:repeat(${cols},1fr);grid-auto-rows:${CH}px;font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:9px;line-height:1;color:rgba(17,17,17,.38);pointer-events:none;overflow:hidden`;
  const EMPTY = 0.22;
  const cells = [];
  for (let i = 0; i < cols * rows; i++) {
    const c = document.createElement('span');
    c.style.textAlign = 'center';
    c.textContent = Math.random() < EMPTY ? '' : arc();
    ov.appendChild(c);
    cells.push(c);
  }
  slot.appendChild(ov);
  // Each tick only re-rolls a slice of the grid, not the whole thing at
  // once — a partial, ongoing glitch rather than a full-grid flash.
  const t = setInterval(() => {
    const n = Math.max(1, Math.round(cells.length * 0.15));
    for (let k = 0; k < n; k++) {
      const c = cells[(Math.random() * cells.length) | 0];
      c.textContent = Math.random() < EMPTY ? '' : arc();
    }
  }, interval || 1600);
  return () => { clearInterval(t); ov.remove(); };
}

// --- Cover-image cycling on hover (case cards). ---------------------------
function startCycle(img, seq, interval) {
  if (!img || !seq || seq.length < 2) return;
  clearInterval(img._cyT);
  img.style.transition = 'opacity .26s ease';
  let k = 0;
  img._cyT = setInterval(() => {
    k = (k + 1) % seq.length;
    img.style.opacity = '0';
    clearTimeout(img._cyF);
    img._cyF = setTimeout(() => { img.src = seq[k]; img.style.opacity = '1'; }, 260);
  }, interval || 860);
}
function stopCycle(img, seq) {
  if (!img) return;
  clearInterval(img._cyT);
  clearTimeout(img._cyF);
  img.style.opacity = '1';
  if (seq && seq[0]) img.src = seq[0];
}

// --- Back-to-top visibility poll. ------------------------------------------
function watchScrolled(onChange) {
  let scrolled = false;
  const check = () => {
    const on = window.scrollY > 500;
    if (on !== scrolled) { scrolled = on; onChange(on); }
  };
  window.addEventListener('scroll', check, { passive: true });
  const poll = setInterval(check, 220);
  check();
  return () => { window.removeEventListener('scroll', check); clearInterval(poll); };
}

// --- Nav ink tone: probes which section sits behind the fixed nav's lower
// edge and reports its data-nav-tone so the caller can flip nav ink color. --
function watchNavTone(navEl, rootEl, onChange) {
  let tone = null;
  const sync = () => {
    if (!navEl || !rootEl) return;
    const secs = rootEl.querySelectorAll('section[data-nav-tone]');
    const probe = navEl.getBoundingClientRect().bottom - 8;
    let next = 'dark';
    secs.forEach(s => {
      const r = s.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) next = s.getAttribute('data-nav-tone');
    });
    if (tone !== next) { tone = next; onChange(next); }
  };
  window.addEventListener('scroll', sync, { passive: true });
  sync();
  return sync;
}

// --- Blur-out on section exit: sections fade to a soft blur as they scroll
// past the top of the viewport. ---------------------------------------------
function syncSectionBlur(rootEl) {
  const vh = window.innerHeight;
  rootEl.querySelectorAll('section').forEach(sec => {
    if (sec.closest('[data-case-view]')) return;
    const r = sec.getBoundingClientRect();
    const span = Math.min(r.height, vh) || 1;
    const visible = Math.max(0, Math.min(vh, r.bottom) - Math.max(0, r.top));
    const out = Math.min(1, Math.max(0, 1 - visible / span));
    const t = out > 0.4 ? (out - 0.4) / 0.6 : 0;
    const f = t > 0 ? `blur(${(t * 10).toFixed(2)}px)` : null;
    sec.querySelectorAll(':scope > *:not([data-grain])').forEach(el => {
      if (f === null) { if (el.style.filter) el.style.removeProperty('filter'); }
      else if (el.style.filter !== f) el.style.filter = f;
    });
  });
}

// --- Hero particle field: a glyph grid that bulges/brightens near the
// pointer, drawn from a random SVG mark in uploads/{1,2,3}.svg. ------------
function startField(canvas, svgUrls) {
  const SP = 34, SIZE = 13, BULGE = 67, GLOW = 160, A_MIN = 0.13, A_MAX = 0.9;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const glyph = document.createElement('canvas');
  let ready = false;
  const img = new Image();
  img.onload = () => {
    const s = 128;
    glyph.width = glyph.height = s;
    glyph.getContext('2d').drawImage(img, 0, 0, s, s);
    ready = true;
  };
  img.src = svgUrls[Math.floor(Math.random() * svgUrls.length)];

  let w = 0, h = 0, cols = 0, rows = 0, ox = 0, oy = 0, dpr = 1;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / SP) + 1; rows = Math.ceil(h / SP) + 1;
    ox = (w - (cols - 1) * SP) / 2; oy = (h - (rows - 1) * SP) / 2;
  };
  resize();

  const p = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  const mm = e => {
    const r = canvas.getBoundingClientRect();
    p.tx = e.clientX - r.left; p.ty = e.clientY - r.top;
    if (p.x < -5000) { p.x = p.tx; p.y = p.ty; }
  };
  const out = e => { if (e && e.relatedTarget) return; p.tx = -9999; p.ty = -9999; };
  let touchId = null, touchHeld = false, touchTimer = null, touchOrigin = null;
  const touchPoint = list => [...list].find(t => t.identifier === touchId);
  const touchStart = e => {
    const t = e.changedTouches[0];
    if (!t) return;
    const r = canvas.getBoundingClientRect();
    if (t.clientX < r.left || t.clientX > r.right || t.clientY < r.top || t.clientY > r.bottom) return;
    touchId = t.identifier;
    touchHeld = false;
    touchOrigin = { x: t.clientX, y: t.clientY };
    clearTimeout(touchTimer);
    touchTimer = setTimeout(() => { touchHeld = true; }, 160);
    mm(t);
  };
  const touchMove = e => {
    const t = touchPoint(e.touches);
    if (!t) return;
    if (!touchHeld && touchOrigin && Math.hypot(t.clientX - touchOrigin.x, t.clientY - touchOrigin.y) > 8) {
      clearTimeout(touchTimer);
      touchId = null;
      touchOrigin = null;
      return;
    }
    if (touchHeld) e.preventDefault();
    mm(t);
  };
  const touchEnd = e => {
    if ([...e.changedTouches].some(t => t.identifier === touchId)) {
      clearTimeout(touchTimer);
      touchId = null;
      touchHeld = false;
      touchOrigin = null;
      // Unlike a mouse leaving the canvas, the last touch remains visible.
    }
  };
  window.addEventListener('mousemove', mm, { passive: true });
  window.addEventListener('touchstart', touchStart, { passive: true });
  window.addEventListener('touchmove', touchMove, { passive: false });
  window.addEventListener('touchend', touchEnd, { passive: true });
  window.addEventListener('touchcancel', touchEnd, { passive: true });
  document.addEventListener('mouseleave', out, { passive: true });
  window.addEventListener('resize', resize);

  let raf = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!w || !h) { resize(); return; }
    p.x += (p.tx - p.x) * 0.16; p.y += (p.ty - p.y) * 0.16;
    ctx.clearRect(0, 0, w, h);
    if (!ready) return;
    for (let c = 0; c < cols; c++) {
      const bx = ox + c * SP;
      for (let r = 0; r < rows; r++) {
        const by = oy + r * SP;
        const dx = bx - p.x, dy = by - p.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        let x = bx, y = by, sz = SIZE, a = A_MIN;
        if (d < GLOW) {
          const f = (1 - d / GLOW) * (1 - d / GLOW);
          const push = f * BULGE * 0.38, inv = d || 1;
          x += (dx / inv) * push; y += (dy / inv) * push;
          sz = SIZE * (1 + f * 0.9);
          a = A_MIN + f * (A_MAX - A_MIN);
        }
        ctx.globalAlpha = a;
        ctx.drawImage(glyph, x - sz / 2, y - sz / 2, sz, sz);
      }
    }
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    delete canvas.dataset.fieldStarted;
    window.removeEventListener('mousemove', mm);
    window.removeEventListener('touchstart', touchStart);
    window.removeEventListener('touchmove', touchMove);
    window.removeEventListener('touchend', touchEnd);
    window.removeEventListener('touchcancel', touchEnd);
    document.removeEventListener('mouseleave', out);
    window.removeEventListener('resize', resize);
  };
}

// --- Hero pixel frame + fine-pointer trail. -------------------------------
// border.svg is kept at its native 249px grid and cropped into four 60px
// strips. Repeating those strips preserves every original 9px rect.
function startHeroDecoration(hero, nav) {
  const frame = hero.querySelector('[data-hero-frame]');
  const trail = hero.querySelector('[data-hero-trail]');
  if (!frame || !trail) return () => {};

  let disposed = false;
  let frameLoadVersion = 0;
  let glitchTimer = 0;
  let glitchRevert = 0;
  let eligiblePixels = [];
  let trailCleanup = () => {};
  const FRAME_TILE = 249;
  const FRAME_EDGE = 60;

  const syncFrameBox = () => {
    const navBottom = nav ? nav.getBoundingClientRect().bottom : 0;
    const top = Math.max(24, Math.round(navBottom + 24));
    hero.style.setProperty('--hero-frame-top', `${top}px`);
    frame.style.setProperty('--hero-frame-top', `${top}px`);
    trail.style.setProperty('--hero-frame-top', `${top}px`);
  };

  const svgNS = 'http://www.w3.org/2000/svg';
  const buildStrip = (side, sourceRects) => {
    const host = frame.querySelector(`[data-frame-side="${side}"]`);
    if (!host) return;
    host.replaceChildren();
    const horizontal = side === 'top' || side === 'bottom';
    const length = horizontal ? host.clientWidth : host.clientHeight;
    if (!length) return;
    const repetitions = Math.ceil(length / FRAME_TILE) + 1;
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', horizontal ? String(repetitions * FRAME_TILE) : String(FRAME_EDGE));
    svg.setAttribute('height', horizontal ? String(FRAME_EDGE) : String(repetitions * FRAME_TILE));
    svg.setAttribute('viewBox', `0 0 ${horizontal ? repetitions * FRAME_TILE : FRAME_EDGE} ${horizontal ? FRAME_EDGE : repetitions * FRAME_TILE}`);
    svg.setAttribute('aria-hidden', 'true');
    for (let tile = 0; tile < repetitions; tile++) {
      sourceRects.forEach(data => {
        const rect = document.createElementNS(svgNS, 'rect');
        rect.setAttribute('x', String(data.x + (horizontal ? tile * FRAME_TILE : 0)));
        rect.setAttribute('y', String(data.y + (horizontal ? 0 : tile * FRAME_TILE)));
        rect.setAttribute('width', String(data.width));
        rect.setAttribute('height', String(data.height));
        rect.setAttribute('fill', data.fill);
        rect.dataset.originalFill = data.fill;
        rect.dataset.framePixel = '1';
        svg.appendChild(rect);
      });
    }
    host.appendChild(svg);
  };

  const scheduleGlitch = () => {
    if (disposed) return;
    glitchTimer = window.setTimeout(() => {
      if (!eligiblePixels.length) { scheduleGlitch(); return; }
      const picked = new Set();
      while (picked.size < Math.min(2, eligiblePixels.length)) {
        picked.add(eligiblePixels[(Math.random() * eligiblePixels.length) | 0]);
      }
      picked.forEach(pixel => pixel.setAttribute('fill', LIME));
      glitchRevert = window.setTimeout(() => {
        picked.forEach(pixel => {
          if (pixel.isConnected) pixel.setAttribute('fill', pixel.dataset.originalFill);
        });
      }, 115);
      scheduleGlitch();
    }, 1700 + Math.random() * 2100);
  };

  const loadFrame = async () => {
    const version = ++frameLoadVersion;
    try {
      clearTimeout(glitchTimer);
      clearTimeout(glitchRevert);
      const markup = await fetch('uploads/border.svg').then(response => response.text());
      if (disposed || version !== frameLoadVersion) return;
      const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
      const rects = [...doc.querySelectorAll('rect')].map(rect => ({
        x: Number(rect.getAttribute('x') || 0),
        y: Number(rect.getAttribute('y') || 0),
        width: Number(rect.getAttribute('width') || 0),
        height: Number(rect.getAttribute('height') || 0),
        fill: rect.getAttribute('fill') || '#8F9517'
      }));
      buildStrip('top', rects.filter(r => r.y < FRAME_EDGE));
      buildStrip('bottom', rects.filter(r => r.y + r.height > FRAME_TILE - FRAME_EDGE).map(r => ({ ...r, y: r.y - (FRAME_TILE - FRAME_EDGE) })));
      buildStrip('left', rects.filter(r => r.x < FRAME_EDGE));
      buildStrip('right', rects.filter(r => r.x + r.width > FRAME_TILE - FRAME_EDGE).map(r => ({ ...r, x: r.x - (FRAME_TILE - FRAME_EDGE) })));
      eligiblePixels = [...frame.querySelectorAll('[data-frame-pixel]')];
      scheduleGlitch();
    } catch (error) {
      console.warn('Hero frame could not be loaded.', error);
    }
  };

  const startFinePointerTrail = () => {
    const capability = window.matchMedia('(hover: hover) and (pointer: fine)');
    let active = false;
    let raf = 0;
    let pending = null;
    let last = null;
    let segmentCount = 0;
    let flowerCursor = 0;
    let nextFlowerAt = 9;
    const nodes = [];
    const flowers = ['uploads/flor.svg', 'uploads/flor-1.svg', 'uploads/flor-2.svg'];
    const MAX_NODES = 144;
    const STEP = 31;

    const place = (x, y, angle) => {
      const isFlower = segmentCount === nextFlowerAt;
      let node;
      if (nodes.length < MAX_NODES) {
        node = document.createElement('img');
        node.className = 'hero-trail-item';
        node.alt = '';
        node.draggable = false;
        trail.appendChild(node);
        nodes.push(node);
      } else {
        node = nodes.shift();
        nodes.push(node);
      }
      if (isFlower) {
        node.src = flowers[flowerCursor % flowers.length];
        node.dataset.kind = 'flower';
        flowerCursor++;
        nextFlowerAt += 9 + ((Math.random() * 5) | 0);
      } else {
        node.src = 'uploads/caminho.svg';
        node.dataset.kind = 'path';
      }
      const width = isFlower ? 43 : 73;
      const height = isFlower ? 42 : 23;
      node.style.transform = `translate3d(${(x - width / 2).toFixed(1)}px, ${(y - height / 2).toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg)`;
      segmentCount++;
    };

    const processMove = () => {
      raf = 0;
      const point = pending;
      pending = null;
      if (!point) return;
      const rect = trail.getBoundingClientRect();
      if (point.x < rect.left || point.x > rect.right || point.y < rect.top || point.y > rect.bottom) {
        last = null;
        return;
      }
      const local = { x: point.x - rect.left, y: point.y - rect.top };
      if (!last) { last = local; place(local.x, local.y, 0); return; }
      const dx = local.x - last.x;
      const dy = local.y - last.y;
      const distance = Math.hypot(dx, dy);
      if (distance < STEP) return;
      const angle = Math.atan2(dy, dx) * 180 / Math.PI;
      const count = Math.min(8, Math.floor(distance / STEP));
      for (let i = 1; i <= count; i++) {
        const d = Math.min(i * STEP, distance);
        place(last.x + dx * d / distance, last.y + dy * d / distance, angle);
      }
      last = { x: last.x + dx * Math.min(count * STEP, distance) / distance, y: last.y + dy * Math.min(count * STEP, distance) / distance };
    };

    const onMove = event => {
      if (event.pointerType === 'touch') return;
      pending = { x: event.clientX, y: event.clientY };
      if (!raf) raf = requestAnimationFrame(processMove);
    };
    const onLeave = () => { last = null; pending = null; };
    const enable = () => {
      if (active || !capability.matches) return;
      active = true;
      hero.addEventListener('pointermove', onMove, { passive: true });
      hero.addEventListener('pointerleave', onLeave, { passive: true });
    };
    const disable = () => {
      if (!active) return;
      active = false;
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
      raf = 0; pending = null; last = null;
      nodes.splice(0).forEach(node => node.remove());
    };
    const onCapabilityChange = () => capability.matches ? enable() : disable();
    onCapabilityChange();
    capability.addEventListener ? capability.addEventListener('change', onCapabilityChange) : capability.addListener(onCapabilityChange);
    return () => {
      disable();
      capability.removeEventListener ? capability.removeEventListener('change', onCapabilityChange) : capability.removeListener(onCapabilityChange);
    };
  };

  let resizeTimer = 0;
  const onResize = () => {
    syncFrameBox();
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(loadFrame, 100);
  };
  syncFrameBox();
  loadFrame();
  trailCleanup = startFinePointerTrail();
  window.addEventListener('resize', onResize);

  return () => {
    disposed = true;
    clearTimeout(resizeTimer);
    clearTimeout(glitchTimer);
    clearTimeout(glitchRevert);
    trailCleanup();
    window.removeEventListener('resize', onResize);
  };
}

// --- Hero loader: "[Georgia Hoffmann]" scramble-writes itself in three
// fonts, then re-plays the loop on hover. -----------------------------------
const SC_NAME = 'Georgia Hoffmann';
const SC_POOL = '!<>-_\\/[]{}=+*^?#@$%&~';
const SC_FONTS = [
  { family: "'IBM Plex Mono', ui-monospace, Menlo, monospace", weight: '600' },
  { family: "'Bitcount Prop Single', monospace", weight: '600' },
  { family: "'Pixelify Sans', sans-serif", weight: '600' }
];
function startScramble(loaderEl) {
  const SCRAMBLE_MS = 1200, READ_MS = 690, GLITCH_MS = 250, GLITCH_FRAME_MS = 45;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const rc = () => SC_POOL[ri(0, SC_POOL.length - 1)];
  const sample = (pool, n) => { const a = pool.slice(), o = []; while (o.length < n && a.length) o.push(a.splice(ri(0, a.length - 1), 1)[0]); return o; };

  loaderEl.innerHTML = '';
  const frame = document.createElement('div');
  frame.style.cssText = "display:flex;align-items:baseline;justify-content:center;gap:.12em;font-family:'IBM Plex Mono',ui-monospace,Menlo,monospace;font-weight:750;font-size:clamp(24px,6vw,64px);color:#111111;letter-spacing:-.01em;white-space:nowrap;max-width:100%;padding:0 16px";
  const bracket = txt => { const s = document.createElement('span'); s.textContent = txt; s.style.flex = 'none'; return s; };
  const word = document.createElement('span');
  word.style.cssText = 'display:inline-flex;pointer-events:auto;cursor:default';
  frame.appendChild(bracket('['));
  frame.appendChild(word);
  frame.appendChild(bracket(']'));
  loaderEl.appendChild(frame);

  const chars = [...SC_NAME];
  const spans = chars.map(ch => {
    const s = document.createElement('span');
    s.style.cssText = 'display:inline-block;text-align:center;min-width:' + (ch === ' ' ? '.45em' : '.15em');
    s.textContent = ch === ' ' ? ' ' : '';
    word.appendChild(s);
    return s;
  });
  const idx = chars.map((ch, i) => (ch === ' ' ? -1 : i)).filter(i => i !== -1);

  const applyFont = font => idx.forEach(i => { spans[i].style.fontFamily = font.family; spans[i].style.fontWeight = font.weight; });

  function scrambleWrite(font, dur) {
    return new Promise(resolve => {
      applyFont(font);
      const total = idx.length, t0 = Date.now();
      const iv = setInterval(() => {
        const el = Date.now() - t0;
        let done = true;
        idx.forEach((ci, order) => {
          if (el >= ((order + 1) / total) * dur) spans[ci].textContent = chars[ci];
          else { done = false; spans[ci].textContent = rc(); }
        });
        if (done) { clearInterval(iv); resolve(); }
      }, 32);
    });
  }

  function midGlitch(font, dur, frameMs) {
    return new Promise(resolve => {
      const mid = Math.floor(idx.length / 2);
      const win = idx.filter(i => Math.abs(idx.indexOf(i) - mid) <= 3);
      const n = ri(2, Math.min(3, (win.length || idx.length)));
      const chosen = sample(win.length >= n ? win : idx, n);
      let el = 0;
      const iv = setInterval(() => {
        chosen.forEach(i => { spans[i].style.fontFamily = font.family; spans[i].style.fontWeight = font.weight; spans[i].textContent = rc(); });
        el += frameMs;
        if (el >= dur) { clearInterval(iv); resolve(); }
      }, frameMs);
    });
  }

  // Runs the font-cycle animation on an endless loop automatically — no
  // hover needed, it just keeps decrypting through the typography set.
  async function playLoop() {
    // Every transition — including wrapping from the last font back to the
    // first — decrypts smoothly from whatever's on screen. Only the very
    // first font of the very first pass has nothing to transition from.
    let first = true;
    for (;;) {
      for (let i = 0; i < SC_FONTS.length; i++) {
        if (!first) await midGlitch(SC_FONTS[i], GLITCH_MS, GLITCH_FRAME_MS);
        await scrambleWrite(SC_FONTS[i], SCRAMBLE_MS);
        await sleep(READ_MS);
        first = false;
      }
    }
  }

  (async () => {
    try { await Promise.all(SC_FONTS.map(f => document.fonts.load(f.weight + ' 32px ' + f.family))); await document.fonts.ready; } catch (e) {}
    playLoop();
  })();
}

// --- Full-page intro: three lines decrypt in sequence, then an asterisk
// flies in from the corner, grows and becomes the page's first section. ----
function playIntro(root, onDone) {
  const SPEED = 50, HOLD = 336, POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+/';
  const wrap = root.querySelector('[data-intro-text]');
  const ast = root.querySelector('[data-intro-ast]');
  const rnd = () => POOL[Math.floor(Math.random() * POOL.length)];
  const lines = wrap ? [...wrap.querySelectorAll('div > span')].map(sp => {
    const full = sp.textContent;
    sp.textContent = '';
    return { sp, full, done: 0 };
  }) : [];
  const paint = l => {
    let out = '';
    for (let i = 0; i < l.full.length; i++) {
      const ch = l.full[i];
      out += i < l.done ? ch : (ch === ' ' ? ' ' : rnd());
    }
    l.sp.textContent = out;
  };
  let decT = null, finished = false;
  const decrypt = (l, done) => {
    paint(l);
    decT = setInterval(() => {
      l.done++;
      paint(l);
      if (l.done >= l.full.length) {
        clearInterval(decT);
        l.sp.textContent = l.full;
        setTimeout(done, HOLD);
      }
    }, SPEED);
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    clearInterval(decT);
    lines.forEach(l => { l.sp.textContent = l.full; });
    flyAst(root, wrap, ast, onDone);
  };
  const chain = i => { if (i < lines.length) decrypt(lines[i], () => chain(i + 1)); else finish(); };
  chain(0);
  setTimeout(finish, 4200);
}
function flyAst(root, wrap, ast, onDone) {
  if (!ast) { root.style.display = 'none'; onDone(); return; }
  const vw = window.innerWidth, vh = window.innerHeight;
  const mobile = window.matchMedia('(max-width: 768px)').matches;
  const introSpans = wrap ? wrap.querySelectorAll('div > span') : [];
  const mid = mobile ? introSpans[2] : introSpans[1];
  const r = mid ? mid.getBoundingClientRect() : { top: vh / 2, height: 16 };
  const lx = vw / 2, ly = r.top - 20 - 26;
  const at = (x, y, rot, sc) => `translate3d(${x}px, ${y}px, 0) translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`;
  ast.style.left = '0px';
  ast.style.top = '0px';
  ast.style.margin = '0';
  ast.style.fontSize = '64px';
  if (mobile) {
    ast.style.width = '64px';
    ast.style.height = '64px';
  }
  ast.style.display = 'block';
  ast.style.transformOrigin = 'center';
  ast.style.transform = at(-70, vh + 90, -160, 1);
  requestAnimationFrame(() => {
    ast.style.transition = 'transform 784ms cubic-bezier(.19,.9,.26,1)';
    ast.style.transform = at(lx, ly, 0, 1);
    setTimeout(() => {
      if (wrap) { wrap.style.transition = 'opacity .44s ease'; wrap.style.opacity = '0'; }
      if (mobile) {
        // Grow the SVG's actual box so the browser re-renders its vectors at
        // every size instead of enlarging a cached 64px compositor texture.
        ast.style.transition = 'transform 1520ms cubic-bezier(.55,.06,.28,1), width 1520ms cubic-bezier(.55,.06,.28,1), height 1520ms cubic-bezier(.55,.06,.28,1)';
        ast.style.width = '2944px';
        ast.style.height = '2944px';
        ast.style.transform = at(lx, vh / 2, 420, 1);
      } else {
        ast.style.transition = 'transform 1520ms cubic-bezier(.55,.06,.28,1)';
        ast.style.transform = at(lx, vh / 2, 420, 46);
      }
      setTimeout(() => {
        root.style.transition = 'opacity .48s ease';
        root.style.opacity = '0';
        onDone();
        setTimeout(() => { root.style.display = 'none'; }, 512);
      }, 1200);
    }, 1024);
  });
}

// --- "Morph the type": splits [data-vp] text into per-letter spans whose
// font-weight ramps up the closer the mouse sits to them. -------------------
function vpSplit(root) {
  const out = [];
  root.querySelectorAll('[data-vp]').forEach(el => {
    if (!el.dataset.vpDone) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(node => {
        const txt = node.nodeValue;
        if (!txt || !txt.trim()) return;
        const frag = document.createDocumentFragment();
        txt.split(' ').forEach((word, wi, arr) => {
          if (word) {
            const wrap = document.createElement('span');
            wrap.style.display = 'inline-block';
            wrap.style.whiteSpace = 'nowrap';
            for (const ch of word) {
              const sp = document.createElement('span');
              sp.textContent = ch;
              sp.style.display = 'inline-block';
              sp.style.fontWeight = '400';
              sp.setAttribute('data-vp-l', '1');
              wrap.appendChild(sp);
            }
            frag.appendChild(wrap);
          }
          if (wi < arr.length - 1) frag.appendChild(document.createTextNode(' '));
        });
        node.parentNode.replaceChild(frag, node);
      });
      el.dataset.vpDone = '1';
    }
    el.querySelectorAll('[data-vp-l]').forEach(l => {
      if (!l.dataset.vpWidthLocked) {
        const width = l.getBoundingClientRect().width;
        if (width > 0) {
          l.style.width = `${width.toFixed(2)}px`;
          l.style.textAlign = 'center';
          l.dataset.vpWidthLocked = '1';
        }
      }
      out.push(l);
    });
  });
  return out;
}
function startTypeMorph(rootGetter) {
  const capability = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)');
  if (capability && !capability.matches) {
    const stop = () => {};
    stop.refresh = () => {};
    return stop;
  }
  const RADIUS = 170, FROM = 400, TO = 900;
  let cache = null, dirty = false, mouse = { x: -9999, y: -9999 };
  const mm = e => { mouse = { x: e.clientX, y: e.clientY }; dirty = true; };
  let morphTouchId = null, morphHeld = false, morphTimer = null, morphOrigin = null;
  const morphPoint = list => [...list].find(t => t.identifier === morphTouchId);
  const ts = e => {
    const t = e.changedTouches && e.changedTouches[0];
    const about = t && document.elementFromPoint(t.clientX, t.clientY)?.closest('.about-section');
    if (!t || !about) return;
    morphTouchId = t.identifier;
    morphHeld = false;
    morphOrigin = { x: t.clientX, y: t.clientY };
    clearTimeout(morphTimer);
    morphTimer = setTimeout(() => { morphHeld = true; }, 160);
    mm(t);
  };
  const tm = e => {
    const t = morphPoint(e.touches);
    if (!t) return;
    if (!morphHeld && morphOrigin && Math.hypot(t.clientX - morphOrigin.x, t.clientY - morphOrigin.y) > 8) {
      clearTimeout(morphTimer);
      morphTouchId = null;
      morphOrigin = null;
      return;
    }
    if (morphHeld) e.preventDefault();
    mm(t);
  };
  const te = e => {
    if (![...e.changedTouches].some(t => t.identifier === morphTouchId)) return;
    clearTimeout(morphTimer);
    morphTouchId = null;
    morphHeld = false;
    morphOrigin = null;
  };
  const bust = () => { cache = null; dirty = true; };
  window.addEventListener('mousemove', mm);
  window.addEventListener('touchstart', ts, { passive: true });
  window.addEventListener('touchmove', tm, { passive: false });
  window.addEventListener('touchend', te, { passive: true });
  window.addEventListener('touchcancel', te, { passive: true });
  window.addEventListener('resize', bust);
  const timer = setInterval(() => {
    if (document.hidden || !dirty) return;
    dirty = false;
    const root = rootGetter();
    if (!root || !root.isConnected) return;
    if (!cache) {
      const nodes = vpSplit(root);
      if (!nodes.length) return;
      cache = nodes.map(el => {
        const r = el.getBoundingClientRect();
        return { el, cx: r.left + r.width / 2, cy: r.top + r.height / 2 + window.scrollY };
      });
    }
    const { x, y } = mouse, sy = window.scrollY;
    cache.forEach(({ el, cx, cy }) => {
      const d = Math.hypot(x - cx, y - (cy - sy));
      const fall = d >= RADIUS ? 0 : Math.exp(-((d / (RADIUS / 2)) ** 2) / 2);
      const w = Math.round((FROM + (TO - FROM) * fall) / 100) * 100;
      const s = String(Math.max(400, Math.min(900, w)));
      if (el.style.fontWeight !== s) el.style.fontWeight = s;
    });
  }, 60);
  const stop = () => { clearInterval(timer); clearTimeout(morphTimer); window.removeEventListener('mousemove', mm); window.removeEventListener('touchstart', ts); window.removeEventListener('touchmove', tm); window.removeEventListener('touchend', te); window.removeEventListener('touchcancel', te); window.removeEventListener('resize', bust); bust(); };
  // Exposed so a language switch can force a re-measure: the cached
  // positions were taken from whichever paragraph was visible at the time,
  // and the other language's letters (display:none, zero-size rect) would
  // never react to the pointer until the cache is rebuilt against reality.
  stop.refresh = bust;
  return stop;
}

// Page logic for honda.html: the bespoke Honda case page, built from
// honda-data.js and wired up with effects.js's shared helpers.
'use strict';

function esc(s) { return String(s); }
function url(src) { return src.replace(/ /g, '%20'); }
function bi(en, pt, tag, style) {
  tag = tag || 'span';
  return `<${tag} data-l="en"${style ? ` style="${style}"` : ''}>${esc(en)}</${tag}><${tag} data-l="pt"${style ? ` style="${style}"` : ''}>${esc(pt)}</${tag}>`;
}

let lang = 'pt';

function setLang(l) {
  lang = l;
  document.documentElement.dataset.lang = l;
  const u = new URL(window.location.href);
  u.searchParams.set('lang', l);
  history.replaceState(null, '', u);
  updateHomeLinks();
}

function updateHomeLinks() {
  document.querySelectorAll('#back-home, #back-home-2').forEach(a => { a.href = 'index.html?back=1&lang=' + lang; });
}

function fig(key) { return FIG[key]; }

function renderMeta() {
  document.getElementById('meta-grid').innerHTML = META.en.map((m, i) => `<div style="display:flex;flex-direction:column;gap:7px">
    <span style="font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#6C7411">${bi(m.k, META.pt[i].k)}</span>
    <span style="font-family:'IBM Plex Sans',sans-serif;font-size:14px;font-weight:400">${bi(m.v, META.pt[i].v)}</span>
  </div>`).join('');
}

function renderFigCaption(f) {
  return `<figcaption style="font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;opacity:.45;text-align:center;text-wrap:pretty">${bi(f.cap.en, f.cap.pt)}</figcaption>`;
}

function renderSections() {
  const host = document.getElementById('sections-host');
  host.innerHTML = SECTIONS.map(sec => {
    const ps = sec.ps.filter(p => p.keep);
    const bullets = (sec.bullets || []).filter(b => b.keep);
    const n = sec.n;
    const hHtml = bi(sec.h.en, sec.h.pt);

    if (sec.statement) {
      const psHtml = ps.map(p => bi(p.t.en, p.t.pt, 'p',
        'margin:0;font-family:\'IBM Plex Sans\',sans-serif;font-size:clamp(20px,2.5vw,34px);font-weight:300;line-height:1.32;letter-spacing:-.015em;text-wrap:pretty')).join('');
      return `<section style="padding:clamp(40px,6vh,70px) 0 clamp(70px,10vh,116px);border-top:1px solid rgba(17,17,17,.5)">
        <div style="display:flex;align-items:baseline;gap:16px;margin-bottom:clamp(26px,4vh,44px);font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase">
          <span style="color:#6C7411;font-variant-numeric:tabular-nums">${n}</span><span>${hHtml}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:24px;max-width:1000px">${psHtml}</div>
      </section>`;
    }

    const psHtml = ps.map(p => bi(p.t.en, p.t.pt, 'p',
      'margin:0;font-family:\'IBM Plex Sans\',sans-serif;font-size:clamp(16px,1.25vw,18px);font-weight:300;line-height:1.62;letter-spacing:-.003em;max-width:68ch;text-wrap:pretty')).join('');
    const bulletsHtml = bullets.length ? `<div style="display:flex;flex-direction:column;border-top:1px solid rgba(17,17,17,.2);margin-top:6px">
      ${bullets.map(b => `<div style="display:grid;grid-template-columns:minmax(96px,140px) minmax(0,1fr);gap:20px;padding:16px 0;border-bottom:1px solid rgba(17,17,17,.12)">
        <span style="font-size:10.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#6C7411">${bi(b.k.en, b.k.pt)}</span>
        <span style="font-family:'IBM Plex Sans',sans-serif;font-size:15px;font-weight:300;line-height:1.58;text-wrap:pretty">${bi(b.t.en, b.t.pt)}</span>
      </div>`).join('')}
    </div>` : '';

    let rowsHtml = '', bleedHtml = '';
    if (sec.rows && sec.rows.length) {
      rowsHtml = `<div style="display:flex;flex-direction:column;gap:clamp(26px,4vh,46px);margin-top:clamp(34px,5vh,60px)">
        ${sec.rows.map(r => `<div class="honda-case-row" data-count="${r.length}">
          ${r.map(key => { const f = fig(key); return `<figure style="margin:0;flex:${f.ratio || 1} 1 0;display:flex;flex-direction:column;gap:10px">
            <img src="${url(f.src)}" alt="" style="width:100%;height:auto;display:block;background:#FFFFFF">
            <figcaption style="max-width:460px;font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;opacity:.45;text-wrap:pretty">${bi(f.cap.en, f.cap.pt)}</figcaption>
          </figure>`; }).join('')}
        </div>`).join('')}
      </div>`;
    } else if (sec.bleed) {
      const f = fig(sec.bleed);
      bleedHtml = `<div style="width:100vw;margin-left:calc(50% - 50vw);margin-top:clamp(40px,6vh,72px);display:flex;flex-direction:column;gap:12px">
        <img src="${url(f.src)}" alt="" style="width:100%;height:auto;display:block;background:#FFFFFF">
        <figcaption style="padding:0 28px;font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;opacity:.45">${bi(f.cap.en, f.cap.pt)}</figcaption>
      </div>`;
    }

    return `<section style="padding-bottom:clamp(70px,10vh,116px)">
      <div class="case-body-grid">
        <div class="case-sidebar">
          <span style="font-size:10.5px;font-weight:600;letter-spacing:.16em;color:#6C7411;font-variant-numeric:tabular-nums">${n}</span>
          <h2 style="margin:0;font-size:11px;font-weight:600;letter-spacing:.16em;line-height:1.5;text-transform:uppercase;text-wrap:pretty">${hHtml}</h2>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:clamp(22px,3vw,44px);align-items:flex-start;min-width:0">
          <div style="flex:1 1 240px;min-width:min(100%,220px);display:flex;flex-direction:column;gap:22px">${psHtml}${bulletsHtml}</div>
        </div>
      </div>
      ${rowsHtml}${bleedHtml}
    </section>`;
  }).join('');
}

function renderFooterCards() {
  const host = document.getElementById('footer-cards');
  const others = CARDS.filter(c => c.num !== '01');
  host.innerHTML = others.map(c => {
    const seq = SEQ[c.num] || [];
    const href = 'index.html?back=1&lang=' + lang + '#w' + (c.num === '02' ? '2' : '3');
    return `<a href="${href}" data-open="${c.num}" data-cursor="OPEN CASE" class="footer-case-card" style="flex:1 1 240px;min-width:min(100%,240px);aspect-ratio:1/1;display:block;perspective:900px;color:#111111">
      <div class="tilt-inner" style="position:relative;width:100%;height:100%;overflow:hidden;background:#EFEDE4;border:1px solid rgba(17,17,17,.16);transition:transform .3s cubic-bezier(.2,.8,.25,1);transform-style:preserve-3d;will-change:transform">
        <img class="cyc-img" src="${url(seq[0] || c.img)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block">
        <div class="footer-case-card-copy" style="position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;gap:6px;padding:14px 16px;background:rgba(255,255,248,.9);border-top:1px solid rgba(17,17,17,.12)">
          <span class="footer-case-card-meta" style="font-size:9.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#6C7411">${c.num} · ${bi(c.tag.en, c.tag.pt)}</span>
          <span class="footer-case-card-title" style="font-family:'IBM Plex Sans',sans-serif;font-size:16.5px;font-weight:500;line-height:1.3;text-wrap:pretty">${bi(c.title.en, c.title.pt)}</span>
        </div>
      </div>
    </a>`;
  }).join('');
  host.querySelectorAll('[data-open]').forEach(card => {
    attachTilt(card, 12, 1.06);
  });
}

// Honda's own source only ever grains its data-grain-host elements and runs
// the dx decrypt-reveal system — unlike Portfolio.dc.html, it has no
// scroll-triggered revealChildren animation on its sections.
let dxPump = null;
function bootFx() {
  document.querySelectorAll('[data-grain-host]').forEach(el => addGrain(el));
  if (!dxPump) dxPump = createDxPump({ cellPx: 70, maxCells: 10, skipLarge: false });
  dxPump.collect(document.body);
}

document.addEventListener('DOMContentLoaded', () => {
  const q = new URLSearchParams(location.search);
  const ql = q.get('lang');
  lang = (ql === 'en' || ql === 'pt') ? ql : 'pt';
  document.documentElement.dataset.lang = lang;
  updateHomeLinks();

  renderMeta();
  renderSections();
  renderFooterCards();
  bindCaseImageModal(document);
  bootFx();
  bindHoldInteractions(document.body);

  const dot = document.getElementById('cursor');
  const label = document.getElementById('cursor-label');
  bindCursor(dot, label, () => lang);

  document.querySelectorAll('[data-lang-btn]').forEach(el => el.addEventListener('click', () => setLang(el.dataset.langBtn)));

  const toTop = document.querySelector('.to-top');
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  watchScrolled(on => { toTop.style.display = on ? 'flex' : 'none'; });
});

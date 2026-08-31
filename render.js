// Page logic for index.html: home view + the w2/w3 case template, built from
// data.js's WHEEL/CASES/PROTO_COPY and wired up with effects.js's helpers.
'use strict';

function esc(s) { return String(s); }
function url(src) { return src.replace(/ /g, '%20'); }
function bi(en, pt, tag, style) {
  tag = tag || 'span';
  return `<${tag} data-l="en"${style ? ` style="${style}"` : ''}>${esc(en)}</${tag}><${tag} data-l="pt"${style ? ` style="${style}"` : ''}>${esc(pt)}</${tag}>`;
}

// ---------------------------------------------------------------- state ---
let lang = 'en';
let route = 'home';
let homeY = 0;
let introActive = true;
let vpStop = null;
const builtCases = {};

function setLang(l) {
  lang = l;
  document.documentElement.dataset.lang = l;
  const u = new URL(window.location.href);
  u.searchParams.set('lang', l);
  history.replaceState(null, '', u);
  tickClock();
  if (vpStop) vpStop.refresh();
}

function tickClock() {
  const nav = document.getElementById('nav-clock');
  if (nav) nav.textContent = (lang === 'pt' ? 'BRASIL ' : 'BRAZIL ') + clockNow();
}

// ------------------------------------------------------------ work list ---
function buildWorkList() {
  const list = document.getElementById('work-list');
  list.innerHTML = WHEEL.map((w, i) => {
    const parts = { en: pick(w.title, 'en').split('•'), pt: pick(w.title, 'pt').split('•') };
    const c = w.caseId ? CASES.find(x => x.id === w.caseId) : null;
    const cursor = w.caseId ? 'OPEN CASE' : 'SOON';
    // data-orig is baked in at build time — the true text, known up front —
    // rather than read live off the DOM later, which could pick up a
    // still-scrambling dx-reveal or a previous flicker mid-flight and leave
    // the title permanently stuck on that garbage.
    const enPre = esc(parts.en[0]) + '• ', enPost = esc((parts.en[1] || '').trim());
    const ptPre = esc(parts.pt[0]) + '• ', ptPost = esc((parts.pt[1] || '').trim());
    return `<div data-row="${i}" data-case="${w.caseId || ''}" data-cursor="${cursor}" class="h-row work-row"
        style="display:grid;grid-template-columns:64px minmax(0,1fr) clamp(160px,20vw,300px) 72px;align-items:center;gap:clamp(12px,1.8vw,28px);padding:0 4px;border-bottom:1px solid rgba(17,17,17,.14);cursor:${w.caseId ? 'pointer' : 'default'};transition:background .4s ease;height:200px">
      <span class="work-row-num" style="font-size:12px;letter-spacing:.1em;opacity:.5;font-variant-numeric:tabular-nums;color:#111111">${String(i + 1).padStart(3, '0')}</span>
      <span class="row-title">
        <span data-l="en"><span data-orig="${enPre}" style="font-weight:300;white-space:nowrap">${enPre}</span><span data-orig="${enPost}" style="font-weight:500;white-space:nowrap">${enPost}</span></span>
        <span data-l="pt"><span data-orig="${ptPre}" style="font-weight:300;white-space:nowrap">${ptPre}</span><span data-orig="${ptPost}" style="font-weight:500;white-space:nowrap">${ptPost}</span></span>
      </span>
      <div class="row-slot work-row-slot" data-no-dx="1" style="position:relative;width:100%;height:140px;overflow:hidden;background:transparent;border:none">
        ${c ? `<img class="row-img" alt="" style="width:100%;height:100%;object-fit:cover;object-position:${CARD_FOCUS[c.id] || 'center'};display:block;opacity:1;border:none" src="${url(CARDSEQ[c.id][0])}">` : ''}
      </div>
      <span class="work-row-year" style="font-size:12px;letter-spacing:.1em;opacity:.55;text-align:right;font-variant-numeric:tabular-nums;color:#111111">${c ? c.year : 'SOON'}</span>
    </div>`;
  }).join('');

  list.querySelectorAll('[data-row]').forEach(row => {
    const caseId = row.dataset.case;
    const img = row.querySelector('.row-img');
    const titleEl = row.querySelector('.row-title');
    if (!caseId) buildAsciiPlaceholder(row.querySelector('.row-slot'), 1600);
    const activate = () => {
      row.style.background = 'rgba(17,17,17,.035)';
      if (caseId) {
        titleEl.style.color = '#A8CE00';
        startCycle(img, CARDSEQ[caseId], 1200);
        flickerRowTitle(titleEl);
      }
    };
    const deactivate = () => {
      row.style.background = '';
      titleEl.style.color = '#111111';
      if (caseId) stopCycle(img, CARDSEQ[caseId]);
    };
    row.addEventListener('mouseenter', activate);
    row.addEventListener('mouseleave', deactivate);
    row.addEventListener('holdstart', activate);
    row.addEventListener('holdend', deactivate);
    if (caseId) row.addEventListener('click', () => openCase(caseId));
  });
}

function flickerRowTitle(titleEl) {
  titleEl.querySelectorAll('[data-orig]').forEach(sp => {
    const full = sp.dataset.orig;
    clearInterval(sp._flkT);
    let f = 0;
    const scr = t => t.replace(/[^\s•]/g, ch => Math.random() > 0.42 ? ch : arc());
    sp._flkT = setInterval(() => {
      sp.textContent = scr(full);
      if (++f >= 5) { clearInterval(sp._flkT); sp.textContent = full; }
    }, 45);
  });
}

function pick(v, L) { return v && typeof v === 'object' ? (v[L || lang] ?? v.en) : v; }

function openCase(id) {
  if (id === 'w1') {
    sessionStorage.setItem('gh:homeY', String(window.scrollY || 0));
    window.location.href = 'honda.html?lang=' + lang;
    return;
  }
  // Remembered so "back to home" (from this case, or a same-session hop
  // through another case) restores the viewport the user actually left.
  if (route === 'home') homeY = window.scrollY || 0;
  switchRoute(id);
  window.scrollTo(0, 0);
  history.pushState(null, '', '#' + id);
}

function goHome() {
  switchRoute('home');
  window.scrollTo(0, homeY || 0);
  const u = new URL(location.href);
  u.hash = '';
  u.searchParams.delete('back');
  history.pushState(null, '', u);
}

function switchRoute(r) {
  route = r;
  document.documentElement.dataset.route = r;
  if (r !== 'home' && !builtCases[r]) buildCaseView(r);
  bootFx();
}

// ------------------------------------------------------------ case view ---
function buildCaseView(id) {
  const cs = CASES.find(c => c.id === id);
  const host = document.querySelector(`.case-view[data-case="${id}"]`);
  const otherCards = CASES.filter(c => c.id !== id);
  host.innerHTML = `
    <nav data-no-dx="1" style="position:fixed;top:0;left:0;right:0;z-index:60;padding:22px 28px;background:rgba(255,255,248,.82);backdrop-filter:blur(10px) saturate(140%);-webkit-backdrop-filter:blur(10px) saturate(140%);border-bottom:1px solid rgba(17,17,17,.1)">
      <div class="case-nav-grid">
        <div style="justify-self:start;display:flex;flex-direction:column;gap:7px">
          <span data-cursor="BACK TO HOME" class="js-go-home h-lime" style="white-space:nowrap;cursor:pointer;transition:color .2s ease">← Georgia Hoffmann</span>
          <span style="display:flex;gap:6px">
            <span class="js-lang" data-lang-btn="en" data-cursor="READ IN ENGLISH" style="cursor:pointer"><b data-l="en" style="font-weight:700">EN</b><span data-l="pt" style="opacity:.4">EN</span></span>
            <span style="opacity:.3">/</span>
            <span class="js-lang" data-lang-btn="pt" data-cursor="LER EM PORTUGUÊS" style="cursor:pointer"><b data-l="pt" style="font-weight:700">PT</b><span data-l="en" style="opacity:.4">PT</span></span>
          </span>
        </div>
        <span style="justify-self:center;text-align:center;opacity:.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${bi(pick(NAVTITLE[id], 'en'), pick(NAVTITLE[id], 'pt'))}</span>
        <span style="justify-self:end;opacity:.55;white-space:nowrap">${cs.year}</span>
      </div>
    </nav>

    <section data-grain-host="1" style="position:relative;width:100%;background:#F3F0E9;display:flex;flex-direction:column;justify-content:flex-start;padding:clamp(140px,20vh,200px) 28px clamp(52px,8vh,88px)">
      <div style="width:100%;max-width:1262px;margin:0 auto;display:flex;flex-direction:column;gap:clamp(28px,4vh,44px)">
        <div style="display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase">
          <span style="color:#6C7411;white-space:nowrap">[CASE ${cs.num}]</span>
          <span style="opacity:.5">${bi(pick(cs.kicker, 'en'), pick(cs.kicker, 'pt'))}</span>
        </div>
        <h1 style="margin:0;font-family:'IBM Plex Mono',ui-monospace,monospace;font-weight:400;font-size:clamp(38px,7.2vw,108px);line-height:.96;letter-spacing:-.045em;max-width:1180px;text-wrap:pretty">${bi(pick(cs.title, 'en'), pick(cs.title, 'pt'))}</h1>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:18px;padding:20px 0;border-top:1px solid rgba(17,17,17,.22);border-bottom:1px solid rgba(17,17,17,.22)">
          ${cs.meta.en.map((m, mi) => `<div style="display:flex;flex-direction:column;gap:7px">
            <span style="font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#6C7411">${bi(m.k, cs.meta.pt[mi].k)}</span>
            <span style="font-family:'IBM Plex Sans',sans-serif;font-size:14px;font-weight:400">${bi(m.v, cs.meta.pt[mi].v)}</span>
          </div>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:24px;font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;opacity:.5">
          <span>${bi(T.en.scroll, T.pt.scroll)}</span><span>${bi(cs.read.en, cs.read.pt)}</span>
        </div>
      </div>
    </section>

    <section data-grain-host="1" style="position:relative;width:100%;background:#DAFA20;padding:clamp(90px,14vh,160px) 28px">
      <div style="max-width:1262px;margin:0 auto;display:flex;flex-direction:column;gap:38px">
        <span style="font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#4F5049">${bi(T.en.lead, T.pt.lead)}</span>
        <p style="margin:0;font-family:'IBM Plex Sans',sans-serif;font-size:clamp(24px,3.4vw,48px);font-weight:400;line-height:1.24;color:#1A1B14;text-wrap:pretty" data-l="en">${cs.intro.en}</p>
        <p style="margin:0;font-family:'IBM Plex Sans',sans-serif;font-size:clamp(24px,3.4vw,48px);font-weight:400;line-height:1.24;color:#1A1B14;text-wrap:pretty" data-l="pt">${cs.intro.pt}</p>
      </div>
    </section>

    <div data-grain-host="1" style="position:relative;max-width:1262px;margin:0 auto;padding:clamp(70px,10vh,120px) 28px 0">
      ${renderCaseSections(cs)}
    </div>

    <footer style="padding:clamp(60px,9vh,100px) 28px 40px">
      <div style="max-width:1262px;margin:0 auto;display:flex;flex-direction:column;gap:60px">
        <div style="display:flex;flex-direction:column;gap:24px">
          <span style="font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#6C7411">${bi(T.en.more, T.pt.more)}</span>
          <div class="footer-cards" style="display:flex;gap:clamp(14px,2vw,26px);flex-wrap:wrap;align-items:stretch">
            ${otherCards.map(c => `<div data-open="${c.id}" data-cursor="OPEN CASE" class="footer-case-card" style="flex:1 1 240px;min-width:min(100%,240px);aspect-ratio:1/1;display:block;cursor:pointer;perspective:900px">
              <div class="tilt-inner" style="position:relative;width:100%;height:100%;overflow:hidden;background:#EFEDE4;border:1px solid rgba(17,17,17,.16);transition:transform .3s cubic-bezier(.2,.8,.25,1);transform-style:preserve-3d;will-change:transform">
                <img class="cyc-img" src="${url(CARDSEQ[c.id][0])}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block">
                <div class="footer-case-card-copy" style="position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;gap:6px;padding:14px 16px;background:rgba(255,255,248,.9);border-top:1px solid rgba(17,17,17,.12)">
                  <span class="footer-case-card-meta" style="font-size:9.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#6C7411">${c.num} · ${bi(pick(NAVTITLE[c.id], 'en'), pick(NAVTITLE[c.id], 'pt'))}</span>
                  <span class="footer-case-card-title" style="font-family:'IBM Plex Sans',sans-serif;font-size:15px;font-weight:400;line-height:1.3;text-wrap:pretty">${bi(pick(c.title, 'en'), pick(c.title, 'pt'))}</span>
                </div>
              </div>
            </div>`).join('')}
          </div>
          <span data-cursor="BACK TO HOME" class="js-go-home h-invert" style="align-self:flex-start;cursor:pointer;padding:14px 24px;border:1px solid rgba(17,17,17,.3);font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;transition:background-color .2s ease,color .2s ease">${bi(T.en.home, T.pt.home)}</span>
        </div>
        <div style="padding-top:20px;border-top:1px solid rgba(17,17,17,.22);display:flex;justify-content:space-between;gap:24px;font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;opacity:.5">
          <span>Case ${cs.num}</span><span>Porto Alegre / BR</span>
        </div>
      </div>
    </footer>

    <div style="position:fixed;right:28px;bottom:28px;z-index:120;display:flex;flex-direction:row-reverse;align-items:center;gap:14px">
      <a href="mailto:georgiahoffmann.web@gmail.com" data-no-dx="1" data-cursor="SEND EMAIL" style="height:41px;padding:0 20px;display:inline-flex;align-items:center;justify-content:center;border:1px solid #111111;background:#DAFA20;color:#111111;font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:background-color .2s ease;animation:fdUp .3s ease both" class="h-lime-bg">${bi(T.en.talk, T.pt.talk)}</a>
      <span class="to-top h-invert" data-no-dx="1" data-no-reveal="1" data-cursor="BACK TO TOP" style="display:none;width:41px;height:41px;box-sizing:border-box;flex-shrink:0;align-items:center;justify-content:center;border:1px solid #111111;background:#FFFFF8;color:#111111;cursor:pointer;transition:background-color .2s ease,color .2s ease;animation:fdUp .3s ease both"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" style="flex:none"><path d="M8 13.4V2.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path><path d="M3.4 7.2 8 2.6l4.6 4.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg></span>
    </div>
  `;

  bindCaseImageModal(document);

  // Wired first and isolated from the case-specific blocks below: if one of
  // those ever throws on a particular case's content, back-to-top must not
  // be left unwired because of it.
  const toTop = host.querySelector('.to-top');
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  watchScrolled(on => { toTop.style.display = on ? 'flex' : 'none'; });

  host.querySelectorAll('.js-go-home').forEach(el => el.addEventListener('click', goHome));
  host.querySelectorAll('.js-lang').forEach(el => el.addEventListener('click', () => setLang(el.dataset.langBtn)));
  try {
    host.querySelectorAll('[data-open]').forEach(card => {
      const cid = card.dataset.open;
      card.addEventListener('click', () => openCase(cid));
      attachTilt(card, 12, 1.06);
    });
    host.querySelectorAll('[data-proto-slot]').forEach(mountPhoneWidget);
    host.querySelectorAll('img[data-fit-bleed]').forEach(img => {
      const apply = () => fitBleed(img);
      if (img.complete && img.naturalWidth) apply(); else img.addEventListener('load', apply, { once: true });
    });
  } catch (err) {
    console.error('buildCaseView: non-critical wiring failed for', id, err);
  }

  builtCases[id] = true;
}

function fitBleed(img) {
  const fig = img.closest('figure');
  const wide = img.naturalWidth >= img.naturalHeight * 1.15;
  fig.style.width = wide ? '100vw' : '100%';
  fig.style.marginLeft = wide ? 'calc(50% - 50vw)' : '0';
  img.style.width = wide ? '100%' : 'min(100%,520px)';
  fig.querySelector('figcaption').style.padding = wide ? '0 28px' : '0';
}

function sectionIsStatement(sec) {
  return !(sec.figs && sec.figs.length) && !(sec.bullets && sec.bullets.length) && sec.ps.length <= 2;
}

function renderCaseSections(cs) {
  return cs.sections.en.map((secEn, i) => {
    const secPt = cs.sections.pt[i];
    const n = String(i + 1).padStart(2, '0');
    const hHtml = bi(secEn.h, secPt.h);
    if (sectionIsStatement(secEn)) {
      const psHtml = secEn.ps.map((p, pi) => bi(p, secPt.ps[pi], 'p',
        'margin:0;font-family:\'IBM Plex Sans\',sans-serif;font-size:clamp(20px,2.5vw,34px);font-weight:300;line-height:1.32;letter-spacing:-.015em;text-wrap:pretty')).join('');
      return `<section style="padding:clamp(40px,6vh,70px) 0 clamp(70px,10vh,116px);border-top:1px solid rgba(17,17,17,.5)">
        <div style="display:flex;align-items:baseline;gap:16px;margin-bottom:clamp(26px,4vh,44px);font-size:10.5px;font-weight:600;letter-spacing:.16em;text-transform:uppercase">
          <span style="color:#6C7411;font-variant-numeric:tabular-nums">${n}</span><span>${hHtml}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:24px;max-width:1000px">${psHtml}</div>
      </section>`;
    }

    const plan = !secEn.figAfterBullets && secEn.figPlan && secEn.figPlan.length ? secEn.figPlan : null;
    const blocks = [];
    secEn.ps.forEach((p, pi) => {
      blocks.push(bi(p, secPt.ps[pi], 'p',
        'margin:0;font-family:\'IBM Plex Sans\',sans-serif;font-size:clamp(16px,1.25vw,18px);font-weight:300;line-height:1.62;letter-spacing:-.003em;max-width:68ch;text-wrap:pretty'));
      if (plan) plan.filter(g => g.after === pi + 1).forEach(g => blocks.push(renderFigGroup(g, secEn.figs)));
    });
    if (plan) plan.filter(g => g.after > secEn.ps.length).forEach(g => blocks.push(renderFigGroup(g, secEn.figs)));

    const bulletsHtml = secEn.bullets && secEn.bullets.length ? renderBullets(secEn.bullets, secPt.bullets) : '';
    const accessibilityHtml = secEn.figAfterBullets
      ? `<div class="faz-churn-after">${bulletsHtml}${renderFigGroup({ rows: [{ figs: [0], w: 360 }] }, secEn.figs)}</div>`
      : bulletsHtml;

    let rowsHtml = '', bleedHtml = '';
    if (!plan && !secEn.figAfterBullets && secEn.figs && secEn.figs.length) {
      if (secEn.figStack) rowsHtml = renderStackFigs(secEn.figs);
      else if (secEn.figs.length > 1) rowsHtml = renderRowFigs(secEn.figs);
      else bleedHtml = renderBleedFig(secEn.figs[0]);
    }

    return `<section style="padding-bottom:clamp(70px,10vh,116px)">
      <div class="case-body-grid">
        <div class="case-sidebar">
          <span style="font-size:10.5px;font-weight:600;letter-spacing:.16em;color:#6C7411;font-variant-numeric:tabular-nums">${n}</span>
          <h2 style="margin:0;font-size:11px;font-weight:600;letter-spacing:.16em;line-height:1.5;text-transform:uppercase;text-wrap:pretty">${hHtml}</h2>
        </div>
        <div style="display:flex;flex-direction:column;gap:22px;min-width:0">${blocks.join('')}${accessibilityHtml}</div>
      </div>
      ${rowsHtml}${bleedHtml}
    </section>`;
  }).join('');
}

function renderBullets(bEn, bPt) {
  const rows = bEn.map((b, i) => `<div style="display:grid;grid-template-columns:minmax(96px,140px) minmax(0,1fr);gap:20px;padding:16px 0;border-bottom:1px solid rgba(17,17,17,.12)">
    <span style="font-size:10.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#6C7411">${bi(b.k, bPt[i].k)}</span>
    <span style="font-family:'IBM Plex Sans',sans-serif;font-size:15px;font-weight:300;line-height:1.58;text-wrap:pretty">${bi(b.t, bPt[i].t)}</span>
  </div>`).join('');
  return `<div style="display:flex;flex-direction:column;border-top:1px solid rgba(17,17,17,.2);margin-top:6px">${rows}</div>`;
}

function renderFigCaption(f) {
  return `<figcaption style="font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;opacity:.45;text-align:center;text-wrap:pretty">${bi(f.cap.en, f.cap.pt)}</figcaption>`;
}

function renderFigGroup(g, figs) {
  if (g.proto) {
    return `<div class="case-fig-bleed" data-proto-slot="1" data-proto="${g.proto}"></div>`;
  }
  const rowsHtml = g.rows.map(r => {
    const count = r.figs.length;
    const width = `min(${r.w || 520}px, calc((100% - ${32 * (count - 1)}px) / ${count}))`;
    const figsHtml = r.figs.map(fi => `<figure style="margin:0;display:flex;flex-direction:column;gap:10px;align-items:center;max-width:100%;width:${width}">
      <img src="${url(figs[fi].src)}" alt="" style="width:100%;height:auto;display:block;background:#FFFFFF">
      ${renderFigCaption(figs[fi])}
    </figure>`).join('');
    return `<div style="display:flex;flex-wrap:wrap;gap:clamp(16px,2.4vw,32px);justify-content:center;align-items:flex-start;width:100%">${figsHtml}</div>`;
  }).join('');
  return `<div class="case-fig-bleed">${rowsHtml}</div>`;
}

function renderRowFigs(figs) {
  const figsHtml = figs.map(f => `<figure style="margin:0;flex:1 1 240px;min-width:min(100%,240px);display:flex;flex-direction:column;gap:10px">
    <img src="${url(f.src)}" alt="" style="width:100%;height:auto;display:block;background:#FFFFFF">
    ${renderFigCaption(f)}
  </figure>`).join('');
  return `<div style="display:flex;flex-wrap:wrap;gap:clamp(16px,2.4vw,32px);align-items:flex-start;margin-top:clamp(34px,5vh,60px)">${figsHtml}</div>`;
}

function renderStackFigs(figs) {
  const widths = [640, 520];
  const figsHtml = figs.map((f, i) => `<figure style="margin:0;display:flex;flex-direction:column;gap:10px;align-items:center;width:min(100%,${widths[i] || 520}px);min-width:0">
    <img src="${url(f.src)}" alt="" style="width:100%;height:auto;display:block;background:#FFFFFF">
    ${renderFigCaption(f)}
  </figure>`).join('');
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:16px;margin-top:clamp(34px,5vh,60px)">${figsHtml}</div>`;
}

function renderBleedFig(f) {
  return `<figure style="margin:clamp(40px,6vh,72px) 0 0;display:flex;flex-direction:column;gap:12px;align-items:flex-start">
    <img data-fit-bleed="1" src="${url(f.src)}" alt="" style="width:min(100%,520px);height:auto;align-self:flex-start;display:block;background:#FFFFFF">
    ${renderFigCaption(f)}
  </figure>`;
}

// ------------------------------------------------------------- proto widget
function mountPhoneWidget(slot) {
  const tpl = document.getElementById('phone-widget-tpl');
  const node = tpl.content.cloneNode(true);
  const wrap = node.firstElementChild;
  const PC = PROTO_COPY;
  const hint = wrap.querySelector('.phone-hint');
  hint.innerHTML = bi(PC.en.hint, PC.pt.hint);
  // Matches the Figma component's own motion spec:
  //  1. Idle is panico_off. On click, dissolve 300ms ease-out to effect_off.
  //  2. The toast shows for 1800ms.
  //  3. Once the toast is gone, effect_off/effect_on loop forever: after an
  //     800ms delay, dissolve to the other state over 600ms ease-out.
  ['light', 'dark'].forEach(mode => {
    const box = wrap.querySelector(`[data-phone="${mode}"]`);
    const trigger = box.querySelector('.trigger-wrap');
    const idleImg = box.querySelector('.phone-img-idle');
    const offImg = box.querySelector('.phone-img-off');
    const onImg = box.querySelector('.phone-img-on');
    const toast = box.querySelector('.phone-toast');
    const toastH = box.querySelector('.toast-h');
    const toastT = box.querySelector('.toast-t');
    toastH.innerHTML = bi(PC.en.toastH, PC.pt.toastH);
    toastT.innerHTML = bi(PC.en.toastT, PC.pt.toastT);
    box.querySelector('.phone-caution').innerHTML = bi(PC.en.caution, PC.pt.caution);
    box.querySelector('.phone-body').innerHTML = bi(PC.en.body, PC.pt.body);

    let armed = false, tToast = null, tPulse = null, onActive = false;

    const crossfade = (fromEl, toEl, ms) => {
      fromEl.style.transition = `opacity ${ms}ms ease-out`;
      toEl.style.transition = `opacity ${ms}ms ease-out`;
      fromEl.style.opacity = '0';
      toEl.style.opacity = '1';
    };

    const pulseStep = () => {
      tPulse = setTimeout(() => {
        if (onActive) crossfade(onImg, offImg, 600); else crossfade(offImg, onImg, 600);
        onActive = !onActive;
        pulseStep();
      }, 800);
    };

    trigger.addEventListener('click', () => {
      clearTimeout(tToast); clearTimeout(tPulse);
      if (armed) {
        armed = false;
        toast.style.display = 'none';
        [idleImg, offImg, onImg].forEach(el => { el.style.transition = 'none'; });
        idleImg.style.opacity = '1'; offImg.style.opacity = '0'; onImg.style.opacity = '0';
        onActive = false;
        return;
      }
      armed = true;
      crossfade(idleImg, offImg, 300);
      toast.style.display = 'flex';
      tToast = setTimeout(() => {
        toast.style.display = 'none';
        onActive = false;
        pulseStep();
      }, 1800);
    });
  });
  slot.replaceWith(wrap);
}

// -------------------------------------------------------------- intro/hero
function bootHero() {
  const canvas = document.getElementById('field');
  if (canvas && !canvas.dataset.started) {
    canvas.dataset.started = '1';
    startField(canvas, ['uploads/1.svg', 'uploads/2.svg', 'uploads/3.svg']);
  }
  const loader = document.getElementById('loader');
  if (loader && !loader.dataset.started) {
    loader.dataset.started = '1';
    startScramble(loader);
  }
}

function bootIntro() {
  const intro = document.getElementById('intro');
  if (intro.dataset.done) return;
  intro.dataset.done = '1';
  const clockEl = document.getElementById('intro-clock');
  clockEl.textContent = (lang === 'pt' ? 'BRASIL ' : 'BRAZIL ') + clockNow();
  const skip = new URLSearchParams(location.search).get('back') === '1';
  if (skip) { intro.style.display = 'none'; introActive = false; return; }
  playIntro(intro, () => { introActive = false; });
}

function clockNow() {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date()).toUpperCase();
}

// --------------------------------------------------------- generic boot ---
let ioReveal = null, dxPump = null;

function bootFx() {
  const scope = document.body;
  // The portfolio uses clean color layers. Removing the texture overlays
  // prevents grey seams where adjacent full-bleed sections meet.
  scope.querySelectorAll('[data-grain]').forEach(el => el.remove());

  if (!ioReveal) {
    ioReveal = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { revealChildren(e.target); ioReveal.unobserve(e.target); } });
    }, { threshold: 0.12 });
  }
  scope.querySelectorAll('section').forEach(s => {
    if (s.dataset.revealed || s.dataset.revObserved) return;
    s.dataset.revObserved = '1';
    ioReveal.observe(s);
  });

  if (!dxPump) dxPump = createDxPump({ cellPx: 30, maxCells: 28, skipLarge: true });
  const visibleRoot = route === 'home' ? document.querySelector('.home-view') : document.querySelector(`.case-view[data-case="${route}"]`);
  if (visibleRoot) dxPump.collect(visibleRoot);
}

function bootCursor() {
  const dot = document.getElementById('cursor');
  const label = document.getElementById('cursor-label');
  bindCursor(dot, label, () => lang, () => introActive ? (lang === 'pt' ? '[carregando...]' : '[loading...]') : null);
}

document.addEventListener('DOMContentLoaded', () => {
  const q = new URLSearchParams(location.search);
  const ql = q.get('lang');
  if (ql === 'en' || ql === 'pt') lang = ql;
  document.documentElement.dataset.lang = lang;

  const hash = (location.hash || '').replace('#', '');
  const isBack = q.get('back') === '1';
  if (isBack) {
    homeY = parseInt(sessionStorage.getItem('gh:homeY') || '0', 10) || 0;
  }
  if (hash === 'w2' || hash === 'w3') {
    route = hash;
    document.documentElement.dataset.route = hash;
    buildCaseView(hash);
  } else {
    route = 'home';
    document.documentElement.dataset.route = 'home';
    if (isBack && homeY) setTimeout(() => window.scrollTo(0, homeY), 60);
  }

  buildWorkList();
  bootCursor();
  bootHero();
  bootIntro();
  bootFx();
  bindAsciiFlick(document.body);
  bindHoldInteractions(document.body);
  bindAmbientFlicker(document.body, 1000, () => !introActive);
  tickClock();
  setInterval(tickClock, 10000);

  document.querySelectorAll('[data-lang-btn]').forEach(el => el.addEventListener('click', () => setLang(el.dataset.langBtn)));

  // A full reload, not an in-app reset: restarts every boot step — canvas,
  // loader, intro — exactly as if the page had just been opened.
  const navReload = document.getElementById('nav-reload');
  if (navReload) navReload.addEventListener('click', () => { window.location.href = 'index.html'; });

  vpStop = startTypeMorph(() => document.querySelector('.home-view'));

  // Every home section shares data-nav-tone="dark" (dark ink reads fine on
  // all three light backgrounds), so the nav's ink color never needs to flip.
  window.addEventListener('scroll', () => { syncSectionBlur(document.body); }, { passive: true });

  window.addEventListener('popstate', () => {
    const h = (location.hash || '').replace('#', '');
    if (h === 'w2' || h === 'w3') { switchRoute(h); window.scrollTo(0, 0); }
    else { switchRoute('home'); window.scrollTo(0, homeY || 0); }
  });
});

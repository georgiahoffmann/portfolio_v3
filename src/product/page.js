export function initProductPage() {
  const q = new URLSearchParams(location.search).get('lang');
  let lang = q === 'en' || q === 'pt' ? q : 'pt';

  const setLang = l => {
    lang = l;
    document.documentElement.dataset.lang = l;
    const u = new URL(location.href);
    u.searchParams.set('lang', l);
    history.replaceState(null, '', u);
    document.querySelectorAll('[data-home-link]').forEach(a => { a.href = `/index.html?back=1&lang=${l}`; });
  };
  setLang(lang);
  document.querySelectorAll('[data-lang-btn]').forEach(el => el.addEventListener('click', () => setLang(el.dataset.langBtn)));

  if (typeof bindCursor === 'function') {
    bindCursor(document.getElementById('cursor'), document.getElementById('cursor-label'), () => lang);
  }

  document.querySelector('.scroll-hint')?.addEventListener('click', e => {
    const target = document.getElementById('case');
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
    const first = target.querySelector('section');
    if (first && typeof revealChildren === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches) revealChildren(first);
  });

  const toTop = document.querySelector('.to-top');
  if (toTop && typeof watchScrolled === 'function') {
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    watchScrolled(on => { toTop.style.display = on ? 'flex' : 'none'; });
  }
}

// Comportamento comum das páginas de produto, no mesmo padrão da honda.html:
// idioma por ?lang (padrão pt, como os cases), cursor customizado no desktop
// e botão de voltar ao topo. Usa as funções globais de /legacy/effects.js
// (script clássico, carregado antes deste módulo).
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

  // O CSS esconde o cursor do sistema em telas com hover: sem o cursor
  // customizado a página ficaria sem cursor nenhum.
  if (typeof bindCursor === 'function') {
    bindCursor(document.getElementById('cursor'), document.getElementById('cursor-label'), () => lang);
  }

  // Páginas sem .to-top (NIDO) usam a dica fixa "Role para revelar" no lugar.
  const toTop = document.querySelector('.to-top');
  if (toTop && typeof watchScrolled === 'function') {
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    watchScrolled(on => { toTop.style.display = on ? 'flex' : 'none'; });
  }
}

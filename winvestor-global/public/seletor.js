// =====================================================
// WINVESTOR.GLOBAL — LISTA DE OPÇÕES NO ESTILO DO SITE (celular e tablet)
// No celular, o <select> nativo abre a janela padrão do sistema (Android/iOS), que destoa do site.
// Em telas de toque, os <select> ficam sem receber o toque (CSS: pointer-events: none) e este script
// abre no lugar uma folha de opções própria. O <select> continua existindo de verdade: o valor escolhido
// vai para ele e dispara 'input' + 'change', então nenhum formulário precisa mudar.
// No computador nada muda (a lista nativa já fica bonita lá). Para manter o nativo: <select data-nativo>.
// =====================================================
(function () {
  const toque = () => window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = { pt: 'Fechar', en: 'Close', es: 'Cerrar', ar: 'إغلاق' };
  const idi = () => (window.WinVitrine && WinVitrine.idioma) || document.documentElement.lang.slice(0, 2) || 'pt';
  let ov = null, atual = null, focoAntes = null;

  function titulo(sel) {
    if (sel.getAttribute('aria-label')) return sel.getAttribute('aria-label');
    const lb = sel.getAttribute('aria-labelledby'); if (lb && document.getElementById(lb)) return document.getElementById(lb).textContent;
    if (sel.id) { const l = document.querySelector(`label[for="${sel.id}"]`); if (l) return l.textContent; }
    const l = sel.closest('label, .an-campo, .vf-campo, .filtro'); const sp = l && l.querySelector('span, legend, .rot');
    return (sp ? sp.textContent : sel.options[0] && sel.options[0].text) || '';
  }
  function criar() {
    ov = document.createElement('div'); ov.className = 'sel-ov'; ov.hidden = true;
    ov.innerHTML = `<div class="sel-folha" role="dialog" aria-modal="true" aria-labelledby="selTit"><div class="sel-cab"><i class="sel-alca" aria-hidden="true"></i><b id="selTit"></b><button type="button" class="sel-x" aria-label="Fechar">✕</button></div><div class="sel-lista" role="listbox"></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.sel-x')) fechar(); });
    ov.querySelector('.sel-lista').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) escolher(+b.dataset.i); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov && !ov.hidden) { e.stopPropagation(); fechar(); } }, true);
  }
  function abrir(sel) {
    if (!ov) criar();
    atual = sel; focoAntes = document.activeElement;
    ov.dir = getComputedStyle(sel).direction === 'rtl' || document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
    ov.querySelector('#selTit').textContent = titulo(sel).replace(/\s*\*\s*$/, '').trim();
    ov.querySelector('.sel-x').setAttribute('aria-label', T[idi()] || T.pt);
    let h = '', grupo = null;
    const tit = ov.querySelector('#selTit').textContent.trim().toLowerCase();
    Array.from(sel.options).forEach((o, i) => {
      if (i === 0 && o.value === '' && o.text.trim().toLowerCase() === tit) return;   // placeholder igual ao título ("Mês", "Ano")
      const g = o.parentElement.tagName === 'OPTGROUP' ? o.parentElement : null;
      if (g !== grupo) { grupo = g; if (g) h += `<p class="sel-grupo">${esc(g.label)}</p>`; }
      const vazio = o.value === '' && i === 0;            // "Dia", "Mês", "Todos"… vira só cabeçalho se for placeholder desabilitado
      if (o.hidden || (vazio && o.disabled)) return;
      const sub = /^\s+·/.test(o.text);                 // cidade dentro do país ("  · Curitiba") vira item recuado
      h += `<button type="button" role="option" data-i="${i}" class="${o.selected ? 'ativo' : ''}${vazio ? ' sel-vazio' : ''}${sub ? ' sel-sub' : ''}" aria-selected="${o.selected}" ${o.disabled ? 'disabled' : ''}><span>${esc(sub ? o.text.replace(/^\s*·\s*/, '') : o.text)}</span><i aria-hidden="true">${o.selected ? '✓' : ''}</i></button>`;
    });
    const lista = ov.querySelector('.sel-lista'); lista.innerHTML = h;
    ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto'));
    const at = lista.querySelector('.ativo');
    requestAnimationFrame(() => { if (at) lista.scrollTop = at.offsetTop - lista.clientHeight / 2 + at.offsetHeight / 2; (at || lista.querySelector('button:not([disabled])') || ov.querySelector('.sel-x')).focus({ preventScroll: true }); });
  }
  function escolher(i) {
    const sel = atual; fechar();
    if (!sel || sel.selectedIndex === i) return;
    sel.selectedIndex = i;
    sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function fechar() {
    if (!ov || ov.hidden) return;
    ov.classList.remove('aberto'); ov.hidden = true;
    const s = atual; atual = null;
    if (s && document.contains(s)) s.focus({ preventScroll: true }); else if (focoAntes && focoAntes.focus) focoAntes.focus({ preventScroll: true });
  }
  // o toque "atravessa" o select (pointer-events: none) e cai no elemento de trás: achamos o select pelo ponto tocado
  function selectNoPonto(x, y) {
    const todos = document.querySelectorAll('select:not([data-nativo]):not([disabled])');
    for (const s of todos) {
      const r = s.getBoundingClientRect();
      if (r.width && r.height && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        const topo = document.elementFromPoint(x, y);
        if (!topo || topo === s || s.parentElement.contains(topo) || topo.contains(s)) return s;   // não abre se houver algo por cima
      }
    }
    return null;
  }
  document.addEventListener('click', e => {
    if (!toque() || (ov && !ov.hidden)) return;
    const s = e.target.tagName === 'SELECT' ? e.target : selectNoPonto(e.clientX, e.clientY);
    if (!s || s.disabled || s.hasAttribute('data-nativo')) return;
    e.preventDefault(); e.stopPropagation(); abrir(s);
  }, true);
  // teclado/leitor de tela no celular: Enter ou espaço no select focado também abre a folha
  document.addEventListener('keydown', e => {
    if (!toque() || e.target.tagName !== 'SELECT' || e.target.hasAttribute('data-nativo')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(e.target); }
  });
  window.WinSeletor = { abrir, fechar };
})();

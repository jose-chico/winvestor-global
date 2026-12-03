// =====================================================
// WINVESTOR.GLOBAL — botão "Voltar" em todas as telas e janelas
// O "X" fecha; o "Voltar" leva para a tela anterior. Este script coloca um "← Voltar" em cada janela/tela que ainda não tinha.
// Janelas que já têm o seu próprio Voltar (jornada de negociação, passos do anunciar, mapa → globo) não são tocadas.
// =====================================================
(function () {
  const T = { pt: 'Voltar', en: 'Back', es: 'Volver', ar: 'رجوع' };
  const lang = () => (document.documentElement.lang || 'pt').slice(0, 2);
  const rot = () => T[lang()] || T.pt;
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const botao = (cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'vt-voltar ' + (cls || ''); b.setAttribute('aria-label', rot()); b.title = rot(); b.innerHTML = SETA + '<span class="vt-txt">' + rot() + '</span>'; return b; };

  // janelas: [contêiner, onde entra o botão, como voltar]
  const clicar = (raiz, sel) => () => { const x = raiz.querySelector(sel); if (x) x.click(); };
  function janela(caixa, onde, acao, cls) {
    if (!caixa || !onde || caixa.querySelector(':scope .vt-voltar')) return;
    const b = botao(cls); b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); acao(); });
    onde.insertBefore(b, onde.firstChild);
  }
  function varrer(raiz) {
    (raiz || document).querySelectorAll('.jornada-caixa').forEach(c => {
      if (c.querySelector('#jVoltar')) return;                      // jornada: já tem Voltar no rodapé
      const topo = c.querySelector('.j-topo > div'); if (!topo) return;
      const ov = c.closest('.jornada');
      if (ov && ov.id === 'anOverlay') return janela(c, topo, () => (window.Anunciar && Anunciar.voltar ? Anunciar.voltar() : clicar(c, '.j-fechar')()), 'vt-j');
      janela(c, topo, clicar(c, '.j-fechar'), 'vt-j');
    });
    (raiz || document).querySelectorAll('.painel-caixa').forEach(c => janela(c, c.querySelector('.painel-cab > div'), clicar(c, '.painel-fechar'), 'vt-j'));
    (raiz || document).querySelectorAll('.sim-folha').forEach(c => janela(c, c.querySelector('.sim-cab > div'), clicar(c, '.sim-x'), 'vt-j'));
    (raiz || document).querySelectorAll('.modal-caixa').forEach(c => janela(c, c, clicar(c, '.modal-fechar'), 'vt-modal'));
    // telas rolantes do site: voltam para a tela inicial (Brasil / globo)
    [['#oportunidades', '.vitrine-cab'], ['#ecossistema', '.secao-inner'], ['#governanca', '.secao-inner'], ['#anunciar', '.secao-inner']].forEach(([s, onde]) => {
      const sec = document.querySelector(s), alvo = sec && sec.querySelector(onde);
      if (sec && alvo && !sec.querySelector('.vt-voltar')) {
        const b = botao('vt-secao'); b.addEventListener('click', () => { if (window.WinVitrine && WinVitrine.voltarInicio) WinVitrine.voltarInicio(); else window.scrollTo(0, 0); });
        alvo.insertBefore(b, alvo.firstChild);
      }
    });
  }
  function atualizarRotulos() { document.querySelectorAll('.vt-voltar').forEach(b => { b.setAttribute('aria-label', rot()); b.title = rot(); const s = b.querySelector('.vt-txt'); if (s) s.textContent = rot(); }); }
  function iniciar() {
    varrer();
    // janelas criadas depois (simulador, parceiro, perfil rápido, senha…)
    new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType === 1) varrer(n); }); }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(atualizarRotulos).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  window.WinVoltar = { varrer };
})();

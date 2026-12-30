/* Título do hero sempre em UMA linha (áudio 22, 29/12): "Invista na Arábia Saudita" reduz a fonte até caber; vale para todos os polos, web e celular. Só ajusta o tamanho da fonte. */
(function () {
  'use strict';
  const h1 = () => document.querySelector('.hero h1');
  function ajustar() {
    const t = h1(); if (!t) return;
    const linha = t.querySelector('.titulo-linha'); if (!linha) return;
    t.style.fontSize = '';                                   // volta ao tamanho do CSS e mede de novo
    const max = t.parentElement ? t.parentElement.clientWidth : t.clientWidth; if (!max) return;
    let px = parseFloat(getComputedStyle(t).fontSize), n = 0;
    while (linha.scrollWidth > max && px > 15 && n++ < 60) { px -= 1; t.style.fontSize = px + 'px'; }
  }
  let tm = null;
  const agendar = () => { clearTimeout(tm); tm = setTimeout(ajustar, 60); };
  function iniciar() {
    const t = h1(); if (!t) return;
    new MutationObserver(agendar).observe(t, { childList: true, subtree: true, characterData: true });
    new MutationObserver(agendar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    window.addEventListener('resize', agendar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(agendar);
    agendar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

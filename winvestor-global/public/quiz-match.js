// Quiz rápido do Match Inteligente (PDF 25/12): 3 cliques — Tipologia, Região e Ticket — antes de abrir "Explorar Oportunidades".
// Tem opção de pular; as respostas alimentam o Perfil de Afinidade (e o Radar de Demanda). Só aparece quando o perfil ainda está vazio.
(function () {
  'use strict';
  const W = () => window.WinVitrine || {};
  const idi = () => W().idioma || 'pt';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FLAG = 'wgQuizMatch';
  const UI = {
    pt: { tit: 'Match Inteligente · Quiz rápido', sub: '3 cliques para ordenar a vitrine pelo seu perfil.', passo: 'Passo {n} de 3', q1: 'Que tipo de ativo você procura?', q2: 'Em que região?', q3: 'Qual o ticket que pretende investir?', qq: 'Sem preferência', pular: 'Pular quiz', fechar: 'Fechar' },
    en: { tit: 'Smart Match · Quick quiz', sub: '3 clicks to sort the showcase by your profile.', passo: 'Step {n} of 3', q1: 'What type of asset are you looking for?', q2: 'In which region?', q3: 'What ticket do you plan to invest?', qq: 'No preference', pular: 'Skip quiz', fechar: 'Close' },
    es: { tit: 'Match Inteligente · Quiz rápido', sub: '3 clics para ordenar la vitrina según su perfil.', passo: 'Paso {n} de 3', q1: '¿Qué tipo de activo busca?', q2: '¿En qué región?', q3: '¿Qué ticket pretende invertir?', qq: 'Sin preferencia', pular: 'Omitir quiz', fechar: 'Cerrar' },
    ar: { tit: 'المطابقة الذكية · اختبار سريع', sub: '3 نقرات لترتيب العرض وفق ملفك.', passo: 'الخطوة {n} من 3', q1: 'ما نوع الأصل الذي تبحث عنه؟', q2: 'في أي منطقة؟', q3: 'ما قيمة الاستثمار التي تنوي توظيفها؟', qq: 'بدون تفضيل', pular: 'تخطَّ الاختبار', fechar: 'إغلاق' }
  };
  const u = k => (UI[idi()] || UI.pt)[k];
  let S = null, origem = null, foco = null;

  const perfil = () => (window.Interesse && Interesse.perfil && Interesse.perfil()) || {};
  const perfilVazio = () => { const p = perfil(); return !(p.tipos && p.tipos.length) && !(p.regioes && p.regioes.length) && !p.faixa; };
  const jaFeito = () => { try { return sessionStorage.getItem(FLAG) === '1'; } catch (_) { return false; } };
  const marcar = () => { try { sessionStorage.setItem(FLAG, '1'); } catch (_) { /* ok */ } };

  function opcoes() {
    const M = window.MATCH || { TIPOS: [], REGIOES: [], FAIXAS: [] }, t = W().t || (k => k);
    const moeda = perfil().moeda || 'BRL', simb = { BRL: 'R$', USD: 'US$', EUR: '€' }[moeda] || 'R$';
    return [
      { campo: 'tipos', q: 'q1', lista: M.TIPOS.map(v => [v, t(v)]) },
      { campo: 'regioes', q: 'q2', lista: M.REGIOES.map(v => [v, t(v)]) },
      { campo: 'faixa', q: 'q3', lista: M.FAIXAS.map(f => [f.id, simb + ' ' + t('fx_' + f.id)]) }
    ];
  }
  function montar() {
    if (document.getElementById('quizMatchModal')) return;
    const el = document.createElement('div');
    el.id = 'quizMatchModal'; el.className = 'qz'; el.hidden = true;
    el.innerHTML = '<div class="qz-caixa" role="dialog" aria-modal="true" aria-labelledby="qzTit"><button type="button" class="qz-x" id="qzX" aria-label="Fechar">×</button>' +
      '<p class="qz-eyebrow" id="qzPasso"></p><h2 id="qzTit"></h2><p class="qz-sub" id="qzSub"></p><p class="qz-q" id="qzQ"></p><div class="qz-chips" id="qzChips"></div>' +
      '<div class="qz-pont" id="qzPont" aria-hidden="true"><i></i><i></i><i></i></div><button type="button" class="qz-pular" id="qzPular"></button></div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el) concluir(true); });
    el.querySelector('#qzX').addEventListener('click', () => concluir(true));
    el.querySelector('#qzPular').addEventListener('click', () => concluir(true));
    el.querySelector('#qzChips').addEventListener('click', e => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      const P = opcoes()[S.i]; if (b.dataset.v !== '') S.r[P.campo] = b.dataset.v;
      if (S.i < 2) { S.i++; pintar(); } else concluir(false);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) concluir(true); });
  }
  function pintar() {
    const P = opcoes()[S.i], el = document.getElementById('quizMatchModal');
    el.querySelector('#qzPasso').textContent = u('passo').replace('{n}', S.i + 1);
    el.querySelector('#qzTit').textContent = u('tit'); el.querySelector('#qzSub').textContent = u('sub');
    el.querySelector('#qzQ').textContent = u(P.q);
    el.querySelector('#qzChips').innerHTML = P.lista.map(([v, r]) => `<button type="button" data-v="${esc(v)}">${esc(r)}</button>`).join('') + `<button type="button" class="qz-qq" data-v="">${esc(u('qq'))}</button>`;
    el.querySelector('#qzPular').textContent = u('pular'); el.querySelector('#qzX').setAttribute('aria-label', u('fechar'));
    el.querySelectorAll('#qzPont i').forEach((i, k) => i.classList.toggle('on', k <= S.i));
    const b = el.querySelector('#qzChips button'); if (b) b.focus();
  }
  function abrir(botao) {
    montar(); S = { i: 0, r: {} }; origem = botao; foco = document.activeElement;
    const el = document.getElementById('quizMatchModal'); el.hidden = false; document.body.classList.add('qz-aberto'); pintar();
  }
  function concluir(pulou) {
    const el = document.getElementById('quizMatchModal'); if (!el || el.hidden) return;
    if (!pulou && window.Interesse && Interesse.salvarPerfil) {
      const p = Object.assign({}, perfil()), r = S.r;
      if (r.tipos) p.tipos = [r.tipos]; if (r.regioes) p.regioes = [r.regioes]; if (r.faixa) p.faixa = r.faixa;
      Interesse.salvarPerfil(p);
    }
    marcar(); el.hidden = true; document.body.classList.remove('qz-aberto');
    const b = origem; origem = null;
    if (b) setTimeout(() => b.click(), 60);   // agora abre "Explorar Oportunidades" normalmente
  }
  // intercepta o cartão azul (Comprar / Investir) na fase de captura, antes do painel abrir
  document.addEventListener('click', e => {
    const b = e.target.closest('.cartao-acao.ca-azul'); if (!b) return;
    if (jaFeito() || !perfilVazio()) return;
    e.stopImmediatePropagation(); e.preventDefault(); abrir(b);
  }, true);
  window.QuizMatch = { abrir, perfilVazio };
})();

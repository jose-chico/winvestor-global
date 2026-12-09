// =====================================================
// WINVESTOR.GLOBAL — PERFIL RÁPIDO E PONTUAÇÃO DE INTERESSE (modo demonstração)
// Briefing "Inteligência Comportamental, Preditiva e Revenue Intelligence":
//   · micro-perguntas (zero-party data): objetivo, valor pretendido, prazo e veículo (PF ou empresa)
//   · lead scoring escondido do investidor: troca de moeda +10 · análise fiscal/jurídica +20 · simulação +30 · dossiê/agendamento +50
// Só registra ações com o aceite de cookies de "desempenho" (LGPD/GDPR). Na demonstração tudo fica neste navegador
// e os leads de exemplo são SANDBOX. Na Fase 2 os eventos vão para o servidor e alimentam o Mapear Demanda e o Match preditivo.
// Quem vê a pontuação: só o comitê/diretoria, na aba "Interesse" do Painel de Governança.
// =====================================================
(function () {
  const KEY = 'winv_interesse';
  const PONTOS = { moeda: 10, analise: 20, simulacao: 30, dossie: 50 };
  const LIMITE = 3;   // cada tipo de ação conta no máximo 3 vezes (evita inflar a pontuação)
  const ler = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { eventos: o.eventos || {}, perfil: o.perfil || {}, sinais: o.sinais || {} }; } catch (_) { return { eventos: {}, perfil: {} }; } };
  const gravar = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (_) {} };
  const cookieOk = () => !!(window.WinCookies && WinCookies.permitido('desempenho'));

  function registrar(acao) {
    if (!PONTOS[acao] || !cookieOk()) return false;
    const o = ler(); o.eventos[acao] = Math.min(LIMITE, (o.eventos[acao] || 0) + 1); gravar(o); return true;
  }
  // sinais de navegação para refinar a recomendação (PDF "Match Score, Contexto Geográfico e Análise Comportamental"):
  // regiões comparadas, tipologias abertas, filtros alterados e tempo de leitura do dossiê. Não entram na pontuação de interesse.
  const SINAIS = ['regiao', 'tipologia', 'filtro', 'leitura'];
  function sinal(tipo, valor, ms) {
    if (!SINAIS.includes(tipo) || !cookieOk()) return false;
    const o = ler(), x = (o.sinais = o.sinais || {}); const m = (x[tipo] = x[tipo] || {});
    if (tipo === 'leitura') { m.segundos = Math.min(36000, (m.segundos || 0) + Math.max(0, Math.round((Number(ms) || 0) / 1000))); m.vezes = (m.vezes || 0) + 1; }
    else { const k = String(valor || '').slice(0, 40); if (!k) return false; if (Object.keys(m).length < 30 || m[k]) m[k] = Math.min(99, (m[k] || 0) + 1); }
    gravar(o); return true;
  }
  const sinais = () => ler().sinais || {};
  const pontuacao = ev => Object.keys(PONTOS).reduce((s, k) => s + PONTOS[k] * Math.min(LIMITE, (ev || {})[k] || 0), 0);
  const nivel = p => (p >= 80 ? 'qual' : p >= 30 ? 'morno' : 'curioso');
  const perfil = () => ler().perfil;
  function salvarPerfil(p) { const o = ler(); o.perfil = p || {}; gravar(o); }

  // ---------- textos do painel do comitê ----------
  const T = {
    pt: { tit: 'Pontuação de interesse', sb: 'Sandbox · Dados simulados', nota: 'Esta pontuação é escondida do investidor: só a diretoria e o comitê veem. Só conta ações de quem aceitou os cookies de desempenho. Os leads abaixo são exemplos; na Fase 2 virão do tráfego real.',
      regra: 'Pontos por ação', moeda: 'Troca de moeda', analise: 'Leitura de análise fiscal ou jurídica', simulacao: 'Simulação de retorno ou financiamento', dossie: 'Abertura de dossiê (Data Room) ou agendamento', pts: 'pts',
      curioso: 'Curioso', morno: 'Em aquecimento', qual: 'Qualificado', neste: 'Este navegador (real)', semDados: 'Ainda sem ações registradas neste navegador. Abra o site como investidor, aceite os cookies de desempenho e use a plataforma.', semCookie: 'Os cookies de desempenho não estão aceitos neste navegador, então nada é registrado.',
      faixas: 'Níveis: Curioso até 29 · Em aquecimento 30 a 79 · Qualificado 80 ou mais', vezes: 'x', obj: { renda: 'Renda', cambial: 'Proteção cambial', proprio: 'Uso próprio' }, prazo: { p1: 'até 1 ano', p3: '1 a 3 anos', p5: '3 a 5 anos', p5m: 'mais de 5 anos' }, veic: { pf: 'Pessoa física', pj: 'Empresa / holding' }, perfilT: 'Perfil rápido', ticket: { ate1: 'até 1 mi', '1a5': '1 a 5 mi', '5a20': '5 a 20 mi', '20mais': 'acima de 20 mi' } },
    en: { tit: 'Interest score', sb: 'Sandbox · Simulated data', nota: 'This score is hidden from the investor: only the board and the committee see it. It only counts actions from people who accepted performance cookies. The leads below are examples; in Phase 2 they will come from real traffic.',
      regra: 'Points per action', moeda: 'Currency switch', analise: 'Reading tax or legal analysis', simulacao: 'Return or financing simulation', dossie: 'Opening a dossier (Data Room) or booking', pts: 'pts',
      curioso: 'Curious', morno: 'Warming up', qual: 'Qualified', neste: 'This browser (real)', semDados: 'No actions recorded in this browser yet. Open the site as an investor, accept performance cookies and use the platform.', semCookie: 'Performance cookies are not accepted in this browser, so nothing is recorded.',
      faixas: 'Levels: Curious up to 29 · Warming up 30 to 79 · Qualified 80 or more', vezes: 'x', obj: { renda: 'Income', cambial: 'Currency protection', proprio: 'Own use' }, prazo: { p1: 'up to 1 year', p3: '1 to 3 years', p5: '3 to 5 years', p5m: 'over 5 years' }, veic: { pf: 'Individual', pj: 'Company / holding' }, perfilT: 'Quick profile', ticket: { ate1: 'up to 1M', '1a5': '1 to 5M', '5a20': '5 to 20M', '20mais': 'over 20M' } },
    es: { tit: 'Puntuación de interés', sb: 'Sandbox · Datos simulados', nota: 'Esta puntuación está oculta al inversor: solo la dirección y el comité la ven. Solo cuenta acciones de quien aceptó las cookies de rendimiento. Los leads de abajo son ejemplos; en la Fase 2 vendrán del tráfico real.',
      regra: 'Puntos por acción', moeda: 'Cambio de moneda', analise: 'Lectura de análisis fiscal o jurídico', simulacao: 'Simulación de retorno o financiamiento', dossie: 'Apertura de dossier (Data Room) o agendamiento', pts: 'pts',
      curioso: 'Curioso', morno: 'En calentamiento', qual: 'Calificado', neste: 'Este navegador (real)', semDados: 'Aún sin acciones registradas en este navegador. Abra el sitio como inversor, acepte las cookies de rendimiento y use la plataforma.', semCookie: 'Las cookies de rendimiento no están aceptadas en este navegador, así que no se registra nada.',
      faixas: 'Niveles: Curioso hasta 29 · En calentamiento 30 a 79 · Calificado 80 o más', vezes: 'x', obj: { renda: 'Renta', cambial: 'Protección cambiaria', proprio: 'Uso propio' }, prazo: { p1: 'hasta 1 año', p3: '1 a 3 años', p5: '3 a 5 años', p5m: 'más de 5 años' }, veic: { pf: 'Persona física', pj: 'Empresa / holding' }, perfilT: 'Perfil rápido', ticket: { ate1: 'hasta 1 M', '1a5': '1 a 5 M', '5a20': '5 a 20 M', '20mais': 'más de 20 M' } },
    ar: { tit: 'درجة الاهتمام', sb: 'بيئة تجريبية · بيانات محاكاة', nota: 'هذه الدرجة مخفية عن المستثمر: لا يراها إلا مجلس الإدارة واللجنة. تحتسب فقط إجراءات من قبل ملفات تعريف الارتباط الخاصة بالأداء. العملاء المحتملون أدناه أمثلة؛ في المرحلة 2 سيأتون من حركة حقيقية.',
      regra: 'نقاط كل إجراء', moeda: 'تبديل العملة', analise: 'قراءة تحليل ضريبي أو قانوني', simulacao: 'محاكاة العائد أو التمويل', dossie: 'فتح الملف (غرفة البيانات) أو حجز موعد', pts: 'نقطة',
      curioso: 'مهتم عابر', morno: 'قيد التسخين', qual: 'مؤهل', neste: 'هذا المتصفح (حقيقي)', semDados: 'لا توجد إجراءات مسجلة في هذا المتصفح بعد. افتح الموقع كمستثمر واقبل ملفات الأداء واستخدم المنصة.', semCookie: 'ملفات الأداء غير مقبولة في هذا المتصفح، لذلك لا يُسجَّل شيء.',
      faixas: 'المستويات: مهتم حتى 29 · قيد التسخين 30 إلى 79 · مؤهل 80 فأكثر', vezes: 'x', obj: { renda: 'دخل', cambial: 'حماية العملة', proprio: 'استخدام شخصي' }, prazo: { p1: 'حتى سنة', p3: '1 إلى 3 سنوات', p5: '3 إلى 5 سنوات', p5m: 'أكثر من 5 سنوات' }, veic: { pf: 'فرد', pj: 'شركة / قابضة' }, perfilT: 'ملف سريع', ticket: { ate1: 'حتى مليون', '1a5': '1 إلى 5 ملايين', '5a20': '5 إلى 20 مليون', '20mais': 'أكثر من 20 مليون' } }
  };
  // leads de exemplo (SANDBOX, fixos): país de origem, ações, perfil rápido
  const AMOSTRA = [
    { id: 'L-0412', pais: { pt: 'EUA', en: 'USA', es: 'EE. UU.', ar: 'الولايات المتحدة' }, ev: { moeda: 2, analise: 1, simulacao: 2, dossie: 1 }, p: { obj: 'cambial', faixa: '5a20', prazo: 'p5', veiculo: 'pj' } },
    { id: 'L-0409', pais: { pt: 'Portugal', en: 'Portugal', es: 'Portugal', ar: 'البرتغال' }, ev: { moeda: 1, analise: 2, simulacao: 1, dossie: 1 }, p: { obj: 'renda', faixa: '1a5', prazo: 'p3', veiculo: 'pf' } },
    { id: 'L-0405', pais: { pt: 'Japão', en: 'Japan', es: 'Japón', ar: 'اليابان' }, ev: { moeda: 1, analise: 1, simulacao: 1 }, p: { obj: 'renda', faixa: '1a5', prazo: 'p5', veiculo: 'pf' } },
    { id: 'L-0401', pais: { pt: 'Reino Unido', en: 'United Kingdom', es: 'Reino Unido', ar: 'المملكة المتحدة' }, ev: { moeda: 2, analise: 1 }, p: { obj: 'cambial', faixa: 'ate1', prazo: 'p3', veiculo: 'pf' } },
    { id: 'L-0398', pais: { pt: 'Emirados Árabes', en: 'UAE', es: 'Emiratos Árabes', ar: 'الإمارات' }, ev: { moeda: 1, simulacao: 1, dossie: 1 }, p: { obj: 'renda', faixa: '20mais', prazo: 'p5m', veiculo: 'pj' } },
    { id: 'L-0394', pais: { pt: 'Itália', en: 'Italy', es: 'Italia', ar: 'إيطاليا' }, ev: { moeda: 1 }, p: { obj: 'proprio', faixa: 'ate1', prazo: 'p1', veiculo: 'pf' } },
    { id: 'L-0390', pais: { pt: 'Paraguai', en: 'Paraguay', es: 'Paraguay', ar: 'باراغواي' }, ev: { moeda: 1, analise: 1 }, p: { obj: 'proprio', faixa: '1a5', prazo: 'p3', veiculo: 'pf' } },
    { id: 'L-0386', pais: { pt: 'Alemanha', en: 'Germany', es: 'Alemania', ar: 'ألمانيا' }, ev: {}, p: {} }
  ];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function linha(id, pais, ev, p, I, destaque) {
    const pts = pontuacao(ev), nv = nivel(pts);
    const acoes = Object.keys(PONTOS).filter(k => (ev || {})[k]).map(k => `<span class="int-acao">${esc(I[k])} ${(ev[k] > 1 ? I.vezes + ev[k] : '')} <b>+${PONTOS[k] * Math.min(LIMITE, ev[k])}</b></span>`).join('');
    const pf = [p.obj && I.obj[p.obj], p.faixa && I.ticket[p.faixa], p.prazo && I.prazo[p.prazo], p.veiculo && I.veic[p.veiculo]].filter(Boolean).join(' · ');
    return `<li class="an-item int-item${destaque ? ' int-real' : ''}"><div class="an-item-topo"><span class="an-cod">${esc(id)}${pais ? (id ? ' · ' : '') + esc(pais) : ''}</span><em class="an-st int-${nv}">${esc(I[nv])}</em></div>
      <b class="an-item-t int-pts">${pts} ${esc(I.pts)}</b>
      ${acoes ? `<span class="int-acoes">${acoes}</span>` : ''}${pf ? `<span class="an-item-s">${esc(I.perfilT)}: ${esc(pf)}</span>` : ''}</li>`;
  }
  function painel(idioma) {
    const I = T[idioma] || T.pt, o = ler(), temReal = Object.keys(o.eventos).length || Object.keys(o.perfil).length;
    const real = !cookieOk() ? `<p class="j-txt int-aviso">${esc(I.semCookie)}</p>` : temReal ? `<ul class="an-lista">${linha('', I.neste, o.eventos, o.perfil, I, true)}</ul>` : `<p class="j-txt int-aviso">${esc(I.semDados)}</p>`;
    return `<p class="selo-sb"><i></i>${esc(I.sb)}</p>
      <h3 class="int-tit">${esc(I.tit)}</h3><p class="j-txt">${esc(I.nota)}</p>
      <table class="int-regra"><caption>${esc(I.regra)}</caption><tbody>${Object.keys(PONTOS).map(k => `<tr><th scope="row">${esc(I[k])}</th><td>+${PONTOS[k]}</td></tr>`).join('')}</tbody></table>
      <p class="int-niveis">${esc(I.faixas)}</p>
      ${real}
      <ul class="an-lista">${AMOSTRA.map(l => linha(l.id, l.pais[idioma] || l.pais.pt, l.ev, l.p, I, false)).join('')}</ul>`;
  }
  const total = () => AMOSTRA.length + (Object.keys(ler().eventos).length ? 1 : 0);

  // liga a leitura de análise jurídica (Termos / Privacidade) ao evento "analise"
  function ligar() {
    if (window.Juridico && Juridico.abrir && !Juridico.__int) { const ab = Juridico.abrir; Juridico.abrir = function () { registrar('analise'); return ab.apply(this, arguments); }; Juridico.__int = 1; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();
  window.Interesse = { PONTOS, registrar, sinal, sinais, pontuacao, nivel, perfil, salvarPerfil, painel, total, cookieOk };
})();

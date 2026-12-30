// =====================================================
// WINVESTOR.GLOBAL — MAPEAR DEMANDA (inteligência para anunciantes) + registro de demanda
// Painel: onde está o capital, para onde quer ir, tipologias e tickets (agregado anônimo).
// Registro: qualquer visitante deixa a intenção — inclusive para Corredores em Expansão.
// Depende de: demanda.js, validacao.js, api.js (WinAPI), script.js (WinVitrine), anunciar.js (Anunciar)
// =====================================================
(function () {
  const $ = id => document.getElementById(id);
  const D = window.DEMANDA, V = window.VALIDACAO;
  const W = () => window.WinVitrine || {};
  const idi = () => W().idioma || 'pt';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CHAVE = 'winv_demandas_demo';

  const UI = {
    pt: { area: 'Radar de Demanda · Inteligência para anunciantes', titulo: 'Onde está o comprador ideal', abaPainel: 'Painel de demanda', abaRegistrar: 'Registrar demanda',
      sandbox: 'Sandbox · Dados simulados', sbNota: 'Amostra de {s} demandas simuladas + {r} registradas na plataforma. A captação global real (scraping de mercado e IA comportamental) entra na Fase 2.',
      tipologia: 'Tipologia', destino: 'Destino', todas: 'Todas', todos: 'Todos', corredoresF: 'Corredores em expansão',
      kInv: 'Investidores mapeados', kCap: 'Capital potencial', kTicket: 'Ticket médio', kCorr: 'Corredores em expansão', paises: 'países',
      sOrigem: 'Onde o capital está (residência do investidor)', sDestino: 'Para onde querem investir', sTipos: 'Tipologias mais buscadas', sFaixas: 'Faixa de ticket', sObj: 'Objetivo',
      corredor: 'Corredor em expansão', ctaTxt: 'Com estes filtros, {n} investidores e {c} em capital potencial procuram este perfil de ativo.', anunciar: 'Anunciar para esta demanda',
      fx_ate1: 'Até 1 mi', fx_1a5: '1 a 5 mi', fx_5a20: '5 a 20 mi', fx_20mais: 'Acima de 20 mi', ob_renda: 'Renda', ob_valorizacao: 'Valorização', ob_moradia: 'Moradia',
      regIntro: 'Não encontrou o que procura? Registre sua demanda: ela entra no mapa que os anunciantes consultam e você é avisado quando surgir um ativo compatível. Em países ainda não habilitados, sua intenção ajuda a abrir o Corredor em Expansão.',
      origem: 'Onde você mora', destinoF: 'Onde quer investir', habilitadosG: 'Com ativos auditados', corredoresG: 'Corredores em expansão', escolha: 'Escolha…',
      moeda: 'Moeda', faixa: 'Ticket', objetivo: 'Objetivo', nome: 'Nome', contato: 'E-mail ou WhatsApp (com DDI)',
      aceite: 'Autorizo a Winvestor a me contatar sobre esta demanda (LGPD). O anunciante vê apenas dados anônimos.', registrar: 'Registrar demanda', fechar: 'Fechar',
      okT: 'Demanda registrada', okTxt: 'Ela já entrou no Mapear Demanda. Você será avisado quando surgir um ativo compatível.',
      okCorr: '{p} é um Corredor em Expansão: ainda não há ativos auditados lá. Avisaremos quando o corredor abrir. Enquanto isso, veja oportunidades auditadas equivalentes no Brasil.',
      verBrasil: 'Ver oportunidades no Brasil', verComp: 'Ver oportunidades compatíveis', outra: 'Registrar outra', carregando: 'Carregando…' },
    en: { area: 'Demand Radar · Intelligence for advertisers', titulo: 'Where the ideal buyer is', abaPainel: 'Demand panel', abaRegistrar: 'Register demand',
      sandbox: 'Sandbox · Simulated data', sbNota: 'Sample of {s} simulated demands + {r} registered on the platform. Real global capture (market scraping and behavioral AI) comes in Phase 2.',
      tipologia: 'Type', destino: 'Destination', todas: 'All', todos: 'All', corredoresF: 'Expansion corridors',
      kInv: 'Investors mapped', kCap: 'Potential capital', kTicket: 'Average ticket', kCorr: 'Expansion corridors', paises: 'countries',
      sOrigem: 'Where the capital is (investor residence)', sDestino: 'Where they want to invest', sTipos: 'Most sought types', sFaixas: 'Ticket range', sObj: 'Goal',
      corredor: 'Expansion corridor', ctaTxt: 'With these filters, {n} investors and {c} in potential capital are looking for this asset profile.', anunciar: 'List for this demand',
      fx_ate1: 'Up to 1M', fx_1a5: '1 to 5M', fx_5a20: '5 to 20M', fx_20mais: 'Over 20M', ob_renda: 'Income', ob_valorizacao: 'Appreciation', ob_moradia: 'Home',
      regIntro: "Didn't find what you need? Register your demand: it goes into the map advertisers consult, and you're notified when a matching asset appears. In countries not yet enabled, your intent helps open the Expansion Corridor.",
      origem: 'Where you live', destinoF: 'Where you want to invest', habilitadosG: 'With audited assets', corredoresG: 'Expansion corridors', escolha: 'Choose…',
      moeda: 'Currency', faixa: 'Ticket', objetivo: 'Goal', nome: 'Name', contato: 'E-mail or WhatsApp (with country code)',
      aceite: 'I authorize Winvestor to contact me about this demand (LGPD). Advertisers only see anonymous data.', registrar: 'Register demand', fechar: 'Close',
      okT: 'Demand registered', okTxt: "It's now in Map Demand. You'll be notified when a matching asset appears.",
      okCorr: "{p} is an Expansion Corridor: there are no audited assets there yet. We'll let you know when it opens. Meanwhile, see equivalent audited opportunities in Brazil.",
      verBrasil: 'See opportunities in Brazil', verComp: 'See matching opportunities', outra: 'Register another', carregando: 'Loading…' },
    es: { area: 'Radar de Demanda · Inteligencia para anunciantes', titulo: 'Dónde está el comprador ideal', abaPainel: 'Panel de demanda', abaRegistrar: 'Registrar demanda',
      sandbox: 'Sandbox · Datos simulados', sbNota: 'Muestra de {s} demandas simuladas + {r} registradas en la plataforma. La captación global real (scraping de mercado e IA conductual) llega en la Fase 2.',
      tipologia: 'Tipología', destino: 'Destino', todas: 'Todas', todos: 'Todos', corredoresF: 'Corredores en expansión',
      kInv: 'Inversores mapeados', kCap: 'Capital potencial', kTicket: 'Ticket medio', kCorr: 'Corredores en expansión', paises: 'países',
      sOrigem: 'Dónde está el capital (residencia del inversor)', sDestino: 'Dónde quieren invertir', sTipos: 'Tipologías más buscadas', sFaixas: 'Rango de ticket', sObj: 'Objetivo',
      corredor: 'Corredor en expansión', ctaTxt: 'Con estos filtros, {n} inversores y {c} en capital potencial buscan este perfil de activo.', anunciar: 'Anunciar para esta demanda',
      fx_ate1: 'Hasta 1 M', fx_1a5: '1 a 5 M', fx_5a20: '5 a 20 M', fx_20mais: 'Más de 20 M', ob_renda: 'Renta', ob_valorizacao: 'Valorización', ob_moradia: 'Vivienda',
      regIntro: '¿No encontró lo que busca? Registre su demanda: entra en el mapa que consultan los anunciantes y le avisaremos cuando aparezca un activo compatible. En países aún no habilitados, su intención ayuda a abrir el Corredor en Expansión.',
      origem: 'Dónde vive', destinoF: 'Dónde quiere invertir', habilitadosG: 'Con activos auditados', corredoresG: 'Corredores en expansión', escolha: 'Elija…',
      moeda: 'Moneda', faixa: 'Ticket', objetivo: 'Objetivo', nome: 'Nombre', contato: 'E-mail o WhatsApp (con prefijo)',
      aceite: 'Autorizo a Winvestor a contactarme sobre esta demanda (LGPD). El anunciante solo ve datos anónimos.', registrar: 'Registrar demanda', fechar: 'Cerrar',
      okT: 'Demanda registrada', okTxt: 'Ya está en Mapear Demanda. Le avisaremos cuando aparezca un activo compatible.',
      okCorr: '{p} es un Corredor en Expansión: aún no hay activos auditados allí. Le avisaremos cuando se abra. Mientras tanto, vea oportunidades auditadas equivalentes en Brasil.',
      verBrasil: 'Ver oportunidades en Brasil', verComp: 'Ver oportunidades compatibles', outra: 'Registrar otra', carregando: 'Cargando…' },
    ar: { area: 'رادار الطلب · ذكاء للمعلنين', titulo: 'أين يوجد المشتري المثالي', abaPainel: 'لوحة الطلب', abaRegistrar: 'سجّل طلبك',
      sandbox: 'بيئة تجريبية · بيانات محاكاة', sbNota: 'عينة من {s} طلبًا محاكى + {r} مسجلة على المنصة. الاستقطاب العالمي الحقيقي يأتي في المرحلة الثانية.',
      tipologia: 'النوع', destino: 'الوجهة', todas: 'الكل', todos: 'الكل', corredoresF: 'ممرات قيد التوسع',
      kInv: 'مستثمرون مرصودون', kCap: 'رأس المال المحتمل', kTicket: 'متوسط الاستثمار', kCorr: 'ممرات قيد التوسع', paises: 'دول',
      sOrigem: 'أين يوجد رأس المال (إقامة المستثمر)', sDestino: 'أين يريدون الاستثمار', sTipos: 'الأنواع الأكثر طلبًا', sFaixas: 'نطاق الاستثمار', sObj: 'الهدف',
      corredor: 'ممر قيد التوسع', ctaTxt: 'مع هذه الفلاتر، يبحث {n} مستثمرًا و{c} من رأس المال المحتمل عن هذا النوع من الأصول.', anunciar: 'أعلن لهذا الطلب',
      fx_ate1: 'حتى مليون', fx_1a5: '1 إلى 5 ملايين', fx_5a20: '5 إلى 20 مليونًا', fx_20mais: 'أكثر من 20 مليونًا', ob_renda: 'دخل', ob_valorizacao: 'ارتفاع القيمة', ob_moradia: 'سكن',
      regIntro: 'لم تجد ما تبحث عنه؟ سجّل طلبك: يدخل في الخريطة التي يطلع عليها المعلنون ونبلغك عند ظهور أصل مناسب. في الدول غير المفعّلة بعد، تساعد رغبتك في فتح ممر التوسع.',
      origem: 'مكان إقامتك', destinoF: 'أين تريد الاستثمار', habilitadosG: 'بأصول مدققة', corredoresG: 'ممرات قيد التوسع', escolha: 'اختر…',
      moeda: 'العملة', faixa: 'قيمة الاستثمار', objetivo: 'الهدف', nome: 'الاسم', contato: 'البريد أو واتساب (مع رمز الدولة)',
      aceite: 'أوافق على تواصل Winvestor معي بخصوص هذا الطلب. يرى المعلن بيانات مجهولة فقط.', registrar: 'سجّل الطلب', fechar: 'إغلاق',
      okT: 'تم تسجيل الطلب', okTxt: 'أصبح ضمن تحليل الطلب. سنبلغك عند ظهور أصل مناسب.',
      okCorr: '{p} ممر قيد التوسع: لا توجد أصول مدققة هناك بعد. سنبلغك عند افتتاحه. في الأثناء، اطلع على فرص مدققة مماثلة في البرازيل.',
      verBrasil: 'عرض الفرص في البرازيل', verComp: 'عرض الفرص المناسبة', outra: 'سجّل طلبًا آخر', carregando: 'جارٍ التحميل…' }
  };
  const u = k => (UI[idi()] || UI.pt)[k] || UI.pt[k] || k;
  Object.assign(UI.pt, { pular: 'Pular e escolher pacote', indisp: 'O painel de demanda está temporariamente indisponível. Tente novamente em instantes.' });
  Object.assign(UI.en, { pular: 'Skip and choose a package', indisp: 'The demand panel is temporarily unavailable. Please try again shortly.' });
  Object.assign(UI.es, { pular: 'Omitir y elegir paquete', indisp: 'El panel de demanda no está disponible por ahora. Inténtelo de nuevo en unos instantes.' });
  Object.assign(UI.ar, { pular: 'تخطَّ واختر الباقة', indisp: 'لوحة الطلب غير متاحة مؤقتًا. حاول مرة أخرى بعد قليل.' });
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const nomePais = id => D.nomePais(id, idi());
  // tipologia = categoria da Lista de Tipos de Imóveis
  const NOME_EMP = { pt: 'Empreendimentos', en: 'Developments', es: 'Emprendimientos', ar: 'المشاريع' }, NOME_RURAL = { pt: 'Rural', en: 'Rural', es: 'Rural', ar: 'ريفي' };
  const nomeTipo = v => { if (v === 'empreendimentos') return NOME_EMP[idi()] || NOME_EMP.pt; if (v === 'agro') return NOME_RURAL[idi()] || NOME_RURAL.pt; const TX = window.TAXONOMIA, c = TX && TX.categoria(D.tipoNovo ? D.tipoNovo(v) : v); return c ? TX.nome(c, idi()) : (W().t ? W().t(v) : v); };
  const usd = v => {
    if (v >= 1e9) return 'US$ ' + (v / 1e9).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' bi';
    if (v >= 1e6) return 'US$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi';
    return 'US$ ' + Math.round(v / 1e3) + ' mil';
  };
  const habilitados = () => (typeof IMOVEIS !== 'undefined' && IMOVEIS.length ? [...new Set([...IMOVEIS.map(i => i.pais), 'Índia'])] : D.HABILITADOS);   // Índia: polo do anel do globo
  const online = () => window.WinAPI && WinAPI.online;
  const locais = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch (_) { return []; } };

  // ---------- dados (API quando há servidor; senão, a amostra + o que foi registrado neste navegador) ----------
  const Dados = {
    async resumo(f) {
      if (online()) {
        const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
        return (await WinAPI.req('GET', '/api/demandas/resumo' + (q ? '?' + q : ''))).resumo;
      }
      const cot = W().cotacoes ? W().cotacoes() : null;
      return D.agregar([...D.amostra(), ...locais()], f, cot, habilitados());
    },
    async registrar(d) {
      const v = D.limpar(d, c => V.email(c) || V.telefone(c));
      if (v.erro) throw { mensagem: v.erro };
      if (online()) return (await WinAPI.req('POST', '/api/demandas', d)).demanda;
      const corredor = !D.habilitado(v.demanda.destino, habilitados());
      const l = locais(); l.push({ ...v.demanda, id: 'loc' + (l.length + 1), corredor, criadoEm: new Date().toISOString() });
      try { localStorage.setItem(CHAVE, JSON.stringify(l)); } catch (_) { /* segue só nesta sessão */ }
      return { destino: v.demanda.destino, corredor };
    }
  };

  const S = { aba: 'painel', filtro: { tipo: '', destino: '' }, resumo: null, f: null, erro: '', ok: null, ocupado: false, foco: null };
  const novoForm = (o) => ({ origem: '', destino: '', tipo: '', moeda: 'USD', faixa: '', objetivo: '', nome: '', contato: '', aceite: false, ...(o || {}) });

  async function abrir(opts) {
    opts = opts || {};
    // Ajuste pontual (diretoria): a aba "Registrar demanda" saiu desta janela; o registro continua disponível por baixo (Corredor em Expansão e painel do parceiro)
    S.aba = 'painel'; S.erro = ''; S.ok = null;
    S.f = novoForm(opts.form);
    S.foco = document.activeElement;
    const ov = $('mdOverlay'); ov.hidden = false;
    requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    render(); $('mdFechar').focus();
    if (S.aba === 'painel') await carregar();
  }
  function fechar() {
    const ov = $('mdOverlay'); ov.classList.remove('aberto');
    setTimeout(() => { if (!ov.classList.contains('aberto')) ov.hidden = true; }, 280);
    document.body.style.overflow = '';
    if (S.foco && S.foco.focus && document.contains(S.foco)) S.foco.focus();
  }
  async function carregar() {
    S.resumo = null; render();
    try { S.resumo = await Dados.resumo(S.filtro); } catch (e) { S.erro = e.erro === 'erro_interno' || e.status >= 500 ? u('indisp') : (e.mensagem || 'Erro'); }
    render();
  }

  // ---------- telas ----------
  // valor (US$) e % do capital ao lado de cada país (origem = quanto sai de lá; destino = quanto vai para lá)
  function barras(itens, rot, total, marca, capital) {
    const max = Math.max(1, ...itens.map(i => i[1]));
    return `<ul class="md-barras">${itens.map(i => `<li><span class="md-rot">${esc(rot(i[0]))}${marca && i[2] ? ` <em class="md-corr">${esc(u('corredor'))}</em>` : ''}</span>
      <span class="md-barra"><i style="width:${Math.round(100 * i[1] / max)}%"></i></span><b>${i[1]}</b>${capital && i[3] != null ? `<span class="md-val">${esc(usd(i[3]))} · ${i[3] > 0 && Math.round(100 * i[3] / capital) < 1 ? '<1' : Math.round(100 * i[3] / capital)}%</span>` : ''}</li>`).join('')}</ul>`;
  }
  function telaPainel() {
    const R = S.resumo, F = S.filtro;
    const chip = (campo, v, rot) => `<button type="button" class="${F[campo] === v ? 'ativo' : ''}" aria-pressed="${F[campo] === v}" data-mdf="${campo}:${v}">${esc(rot)}</button>`;
    let h = `<p class="selo-sb"><i></i>${esc(u('sandbox'))}</p>`;
    h += `<div class="md-filtros"><div class="an-campo"><span>${esc(u('tipologia'))}</span><div class="an-chips">${chip('tipo', '', u('todas'))}${D.TIPOS.filter(v => v !== 'empreendimentos').map(v => chip('tipo', v, nomeTipo(v))).join('')}</div></div>
      <div class="an-campo"><span>${esc(u('destino'))}</span><div class="an-chips">${chip('destino', '', u('todos'))}${['brasil', 'eua', 'europa', 'golfo', 'india', 'japao'].map(r => chip('destino', r, r === 'india' ? nomePais('Índia') : (W().t ? W().t(r) : r))).join('')}${chip('destino', 'corredor', u('corredoresF'))}</div></div></div>`;
    if (!R) return h + `<p class="j-txt">${esc(u('carregando'))}</p>`;
    h += `<p class="md-nota">${esc(fmt(u('sbNota'), { s: R.nSandbox, r: R.nReal }))}</p>`;
    h += `<div class="md-kpis">
      <div><small>${esc(u('kInv'))}</small><b>${R.n.toLocaleString('pt-BR')}</b></div>
      <div><small>${esc(u('kCap'))}</small><b>${esc(usd(R.capitalUSD))}</b></div>
      <div><small>${esc(u('kTicket'))}</small><b>${esc(usd(R.ticketMedioUSD))}</b></div>
      <div><small>${esc(u('kCorr'))}</small><b>${R.corredores} <em>${esc(u('paises'))}</em></b></div></div>`;
    h += `<div class="md-grade">
      <section><h3>${esc(u('sOrigem'))}</h3>${barras(R.origem.slice(0, 8), nomePais, R.n, false, R.capitalUSD)}</section>
      <section><h3>${esc(u('sDestino'))}</h3>${barras(R.destino.slice(0, 8), nomePais, R.n, true, R.capitalUSD)}</section>
      <section><h3>${esc(u('sTipos'))}</h3>${barras(R.tipos, nomeTipo, R.n)}</section>
      <section><h3>${esc(u('sFaixas'))}</h3>${barras(R.faixas, f => 'US$ ' + u('fx_' + f), R.n)}<h3 class="md-h2">${esc(u('sObj'))}</h3>${barras(R.objetivos, o => u('ob_' + o), R.n)}</section>
    </div>`;
    h += `<div class="md-cta"><p>${esc(fmt(u('ctaTxt'), { n: R.n.toLocaleString('pt-BR'), c: usd(R.capitalUSD) }))}</p></div>`;
    return h;
  }
  function telaRegistrar() {
    const f = S.f, hab = habilitados();
    if (S.ok) {
      const corr = S.ok.corredor;
      return `<div class="md-ok"><p class="md-ok-t">✓ ${esc(u('okT'))}</p><p class="j-txt">${esc(corr ? fmt(u('okCorr'), { p: nomePais(S.ok.destino) }) : u('okTxt'))}</p>
        <div class="md-ok-acoes"><button type="button" class="j-acao" data-md="ver">${esc(u(corr ? 'verBrasil' : 'verComp'))}</button>
        <button type="button" class="j-nav" data-md="outra">${esc(u('outra'))}</button></div></div>`;
    }
    const chip = (campo, v, rot) => `<button type="button" class="${f[campo] === v ? 'ativo' : ''}" aria-pressed="${f[campo] === v}" data-mdr="${campo}:${v}">${esc(rot)}</button>`;
    const opcoes = ids => ids.map(id => `<option value="${esc(id)}">${esc(nomePais(id))}</option>`).join('');
    const ordenado = ids => [...ids].sort((a, b) => nomePais(a).localeCompare(nomePais(b)));
    const todos = ordenado(D.PAISES.map(p => p.id));
    const destHab = ordenado(D.PAISES.map(p => p.id).filter(id => D.habilitado(id, hab)));
    const destCorr = ordenado(D.corredores(hab));
    const simb = { BRL: 'R$', USD: 'US$', EUR: '€' }[f.moeda] || 'US$';
    return `<p class="j-txt">${esc(u('regIntro'))}</p>
      <form class="j-form an-form md-form" id="mdForm" novalidate>
        <label><span>${esc(u('origem'))}</span><select id="mdOrigem"><option value="">${esc(u('escolha'))}</option>${opcoes(todos)}</select></label>
        <label><span>${esc(u('destinoF'))}</span><select id="mdDestino"><option value="">${esc(u('escolha'))}</option>
          <optgroup label="${esc(u('habilitadosG'))}">${opcoes(destHab)}</optgroup><optgroup label="${esc(u('corredoresG'))}">${opcoes(destCorr)}</optgroup></select></label>
        <div class="an-campo larga"><span>${esc(u('tipologia'))}</span><div class="an-chips">${D.TIPOS.filter(v => v !== 'empreendimentos').map(v => chip('tipo', v, nomeTipo(v))).join('')}</div></div>
        <div class="an-campo larga"><span>${esc(u('moeda'))} · ${esc(u('faixa'))}</span><div class="an-chips">${D.MOEDAS.map(m => chip('moeda', m, m)).join('')}<i class="md-sep"></i>${D.FAIXAS.map(x => chip('faixa', x, simb + ' ' + u('fx_' + x))).join('')}</div></div>
        <div class="an-campo larga"><span>${esc(u('objetivo'))}</span><div class="an-chips">${D.OBJETIVOS.map(o => chip('objetivo', o, u('ob_' + o))).join('')}</div></div>
        <label><span>${esc(u('nome'))}</span><input id="mdNome" autocomplete="name" value="${esc(f.nome)}"></label>
        <label><span>${esc(u('contato'))}</span><input id="mdContato" autocomplete="email" inputmode="email" value="${esc(f.contato)}" placeholder="voce@email.com · +351…"></label>
        <label class="an-aceite larga"><input type="checkbox" id="mdAceite" ${f.aceite ? 'checked' : ''}><span>${esc(u('aceite'))}</span></label>
      </form>`;
  }
  function render() {
    $('mdArea').textContent = u('area');
    $('mdTitulo').textContent = u('titulo');
    $('mdAbas').hidden = true;
    $('mdAbas').innerHTML = ['painel', 'registrar'].map(a => `<button type="button" role="tab" aria-selected="${S.aba === a}" class="${S.aba === a ? 'ativo' : ''}" data-mdaba="${a}">${esc(u(a === 'painel' ? 'abaPainel' : 'abaRegistrar'))}</button>`).join('');
    $('mdCorpo').innerHTML = (S.aba === 'painel' ? telaPainel() : telaRegistrar()) + (S.erro ? `<p class="an-erro" role="alert">${esc(S.erro)}</p>` : '');
    if (S.aba === 'registrar' && !S.ok) {
      $('mdOrigem').value = S.f.origem; $('mdDestino').value = S.f.destino;
    }
    $('mdFecharRod').textContent = u('fechar');
    const ac = $('mdAcao');
    ac.hidden = S.aba === 'registrar' && !!S.ok;
    ac.textContent = S.aba === 'painel' ? u('anunciar') : u('registrar');
    ac.disabled = S.ocupado;
    const pl = $('mdPular'); if (pl) { pl.hidden = S.aba !== 'painel'; pl.textContent = u('pular'); }
  }
  function lerForm() {
    if (!$('mdForm')) return;
    S.f.origem = $('mdOrigem').value; S.f.destino = $('mdDestino').value;
    S.f.nome = $('mdNome').value; S.f.contato = $('mdContato').value.trim(); S.f.aceite = $('mdAceite').checked;
  }
  function pularPacote() { fechar(); if (window.Anunciar) setTimeout(() => Anunciar.abrir(), 300); }
  async function acao() {
    if (S.aba === 'painel') { fechar(); if (window.Anunciar) setTimeout(() => Anunciar.abrir(undefined, { categoria: S.filtro.tipo === 'empreendimentos' ? 'terrenos' : S.filtro.tipo, pais: S.filtro.destino }), 300); return; }
    lerForm(); S.erro = ''; S.ocupado = true; render();
    try {
      S.ok = await Dados.registrar({ ...S.f });
      if (W().toast) W().toast(u('okT'));
    } catch (e) { S.erro = e.mensagem || 'Erro'; }
    S.ocupado = false; render();
    $('mdCorpo').scrollTop = S.erro ? $('mdCorpo').scrollHeight : 0;
  }

  // ---------- eventos ----------
  function ligar() {
    $('mdFechar').addEventListener('click', fechar);
    $('mdFecharRod').addEventListener('click', fechar);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('mdOverlay').hidden) fechar(); });
    $('mdAcao').addEventListener('click', acao); $('mdPular').addEventListener('click', pularPacote);
    $('mdAbas').addEventListener('click', e => {
      const b = e.target.closest('[data-mdaba]'); if (!b) return;
      lerForm(); S.aba = b.dataset.mdaba; S.erro = ''; render();
      if (S.aba === 'painel' && !S.resumo) carregar();
    });
    $('mdCorpo').addEventListener('click', e => {
      const f = e.target.closest('[data-mdf]');
      if (f) { const [k, v] = f.dataset.mdf.split(':'); S.filtro[k] = v; carregar(); return; }
      const r = e.target.closest('[data-mdr]');
      if (r) { lerForm(); S.erro = ''; const [k, v] = r.dataset.mdr.split(':'); S.f[k] = S.f[k] === v && k !== 'moeda' ? '' : v; render(); return; }
      const a = e.target.closest('[data-md]'); if (!a) return;
      if (a.dataset.md === 'outra') { S.ok = null; S.f = novoForm({ moeda: S.f.moeda }); render(); }
      if (a.dataset.md === 'ver') {
        const ok = S.ok, tipo = S.f.tipo; fechar();
        if (W().filtrar) W().filtrar(ok.corredor ? { pais: 'Brasil', tipo } : { pais: ok.destino, tipo });
      }
    });
    $('mdCorpo').addEventListener('submit', e => { e.preventDefault(); acao(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ligar); else ligar();

  window.Mapear = { abrir, fechar, registrar: d => Dados.registrar(d) };
})();

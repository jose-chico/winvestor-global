// =====================================================
// WINVESTOR.GLOBAL — ÁREA JURÍDICA (rodapé) + renderização dos contratos
// Guia do Desenvolvedor, item 3.1: textos integrais dos contratos disponíveis para consulta pública.
// Também usada pelo passo Revisão do ANUNCIAR (contrato do perfil + Quadro Resumo).
// =====================================================
(function () {
  const $ = id => document.getElementById(id);
  const CT = () => window.CONTRATOS;
  const idi = () => (window.WinVitrine && WinVitrine.idioma) || 'pt';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UI = {
    pt: { cookiesPref: 'Preferências de cookies', area: 'Área jurídica', titulo: 'Contratos e políticas', anunciantes: 'Contrato de Anunciantes', empreendedores: 'Contrato de Empreendedores', privacidade: 'Política de Privacidade',
      versao: 'Versão', oficial: '', quadroT: 'Quadro Resumo', quadroPub: 'O Quadro Resumo é preenchido automaticamente com os dados do seu cadastro (KYC) e do anúncio na hora do aceite.',
      privT: 'Política de Privacidade em revisão', privTxt: 'A nova Política de Privacidade da Winvestor.Global (LGPD — Lei nº 13.709/2018) está em revisão pelo jurídico e será publicada aqui. Enquanto isso, seus dados seguem protegidos: documentos ficam no cofre de verificação e só são liberados no Data Room, sob NDA.', fechar: 'Fechar', compT: 'Compromisso Institucional', preench: '[preenchido automaticamente no aceite]', verOrig: 'Ver original em português', verTrad: 'Ver tradução', trNota: '' },
    en: { cookiesPref: 'Cookie preferences', area: 'Legal', titulo: 'Contracts and policies', anunciantes: 'Advertiser Agreement', empreendedores: 'Entrepreneur Agreement', privacidade: 'Privacy Policy',
      versao: 'Version', oficial: 'The official version is in Portuguese.', quadroT: 'Summary Table', quadroPub: 'The Summary Table is filled in automatically with your sign-up (KYC) and listing data at the moment of acceptance.',
      privT: 'Privacy Policy under review', privTxt: 'The new Winvestor.Global Privacy Policy (LGPD — Law 13,709/2018) is being reviewed by our legal team and will be published here. Meanwhile your data stays protected: documents stay in the verification vault and are only released in the Data Room under NDA.', fechar: 'Close', compT: 'Institutional Commitment', preench: '[filled in automatically at acceptance]', verOrig: 'View original in Portuguese', verTrad: 'View translation', trNota: 'Translation for reference only. The official version, which applies at acceptance and signature, is the Portuguese one.' },
    es: { cookiesPref: 'Preferencias de cookies', area: 'Área jurídica', titulo: 'Contratos y políticas', anunciantes: 'Contrato de Anunciantes', empreendedores: 'Contrato de Emprendedores', privacidade: 'Política de Privacidad',
      versao: 'Versión', oficial: 'La versión oficial está en portugués.', quadroT: 'Cuadro Resumen', quadroPub: 'El Cuadro Resumen se completa automáticamente con los datos de su registro (KYC) y del anuncio en el momento de la aceptación.',
      privT: 'Política de Privacidad en revisión', privTxt: 'La nueva Política de Privacidad de Winvestor.Global (LGPD — Ley 13.709/2018) está en revisión por el equipo jurídico y se publicará aquí. Mientras tanto, sus datos siguen protegidos: los documentos quedan en la bóveda de verificación y solo se liberan en el Data Room, bajo NDA.', fechar: 'Cerrar', compT: 'Compromiso Institucional', preench: '[se completa automáticamente en la aceptación]', verOrig: 'Ver original en portugués', verTrad: 'Ver traducción', trNota: 'Traducción solo para consulta. La versión oficial, que vale en la aceptación y la firma, es la portuguesa.' },
    ar: { cookiesPref: 'تفضيلات ملفات تعريف الارتباط', area: 'الشؤون القانونية', titulo: 'العقود والسياسات', anunciantes: 'عقد المعلنين', empreendedores: 'عقد روّاد الأعمال', privacidade: 'سياسة الخصوصية',
      versao: 'الإصدار', oficial: 'النسخة الرسمية باللغة البرتغالية.', quadroT: 'جدول الملخص', quadroPub: 'يُملأ جدول الملخص تلقائيًا ببيانات تسجيلك (KYC) والإعلان لحظة القبول.',
      privT: 'سياسة الخصوصية قيد المراجعة', privTxt: 'سياسة الخصوصية الجديدة لـ Winvestor.Global (قانون LGPD رقم 13.709/2018) قيد المراجعة القانونية وستُنشر هنا. وفي الأثناء تبقى بياناتك محمية: المستندات في خزنة التحقق ولا تُتاح إلا في غرفة البيانات بموجب اتفاقية سرية.', fechar: 'إغلاق', compT: 'الالتزام المؤسسي', preench: '[يُملأ تلقائيًا عند القبول]', verOrig: 'عرض الأصل بالبرتغالية', verTrad: 'عرض الترجمة', trNota: 'ترجمة للاطلاع فقط. النسخة الرسمية المعتمدة عند القبول والتوقيع هي النسخة البرتغالية.' }
  };
  const u = k => (UI[idi()] || UI.pt)[k] || UI.pt[k];

  // Política de Privacidade e Proteção de Dados — versão integral enviada pela diretoria (v2.0/2026). Texto oficial em português.
  const PRIV = {
    versao: '2.0/2026', titulo: 'Política de Privacidade e Proteção de Dados',
    sub: 'Documento Institucional • Versão 2.0/2026 • Aplicação: Plataforma Digital e Ecossistema Cross-Border',
    compromisso: 'A Winvestor.Global zela pela privacidade, confidencialidade e integridade dos dados pessoais e corporativos tratados em sua plataforma digital e em suas operações de negócios imobiliários e investimentos transfronteiriços, em conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018) e o Marco Civil da Internet (Lei nº 12.965/2014).',
    secoes: [
      { t: '1. Escopo e Abrangência', p: [
        'Esta Política de Privacidade aplica-se a todos os usuários, visitantes, investidores, compradores, proprietários, corretores, imobiliárias, incorporadores e parceiros comerciais que acessem ou utilizem os canais digitais da Winvestor.Global, incluindo websites, aplicações web, formulários de qualificação, áreas do anunciante, eventos e comunicações institucionais.',
        'Ao utilizar a plataforma ou selecionar o aceite eletrônico desta Política, o titular declara ciência sobre as diretrizes de coleta, armazenamento, uso, compartilhamento e retenção descritas neste instrumento.'] },
      { t: '2. Dados Coletados pela Plataforma', p: ['Para viabilizar o funcionamento da vitrine de negócios, a curadoria documental, o relacionamento comercial e o cumprimento de obrigações legais e regulatórias, a Winvestor.Global poderá coletar as seguintes categorias de informações:'], itens: [
        ['Dados Cadastrais e de Identificação', 'nome completo, CPF/CNPJ, documento de identificação, data de nascimento, nacionalidade, país de residência, endereço residencial ou comercial, e-mail e número de telefone.'],
        ['Dados de Conta e Acesso', 'credenciais de login, perfil de atuação (investidor, comprador, anunciante ou parceiro), preferências de idioma, histórico de solicitações e registros de aceite.'],
        ['Dados de Governança, KYC e Lastro Documental', 'informações societárias (contrato social, quadro societário, SPE), registros profissionais (como inscrição CRECI ou licenças equivalentes no exterior), matrículas, documentos técnicos e informações financeiras ou patrimoniais necessárias à verificação de conformidade (Know Your Customer — KYC e prevenção à lavagem de dinheiro).'],
        ['Dados de Ativos e Anúncios', 'informações cadastradas durante a submissão de imóveis, empreendimentos, lotes ou operações estruturadas na plataforma.'],
        ['Dados de Navegação e Dispositivo', 'endereço IP, tipo e versão do navegador, sistema operacional, páginas acessadas, tempo de permanência, origem de acesso, identificadores de sessão e geolocalização aproximada.']] },
      { t: '3. Finalidades do Tratamento de Dados', p: ['Os dados pessoais e corporativos coletados são tratados para finalidades legítimas, específicas e informadas ao titular, incluindo:'], lista: [
        'Executar o cadastro, autenticação e gestão de acesso às áreas restritas da plataforma;',
        'Realizar curadoria, análise de conformidade (KYC) e verificação documental de anunciantes, parceiros e oportunidades apresentadas;',
        'Conectar compradores, investidores, anunciantes e parceiros licenciados ou habilitados no Brasil e no exterior, viabilizando o atendimento solicitado;',
        'Enviar comunicações operacionais, atualizações de status de cadastro/anúncio e informativos ou oportunidades alinhadas ao perfil do usuário;',
        'Prevenir fraudes, garantir a segurança da informação, cumprir determinações legais, regulatórias ou ordens de autoridades competentes e resguardar direitos em processos judiciais, administrativos ou arbitrais.'] },
      { t: '4. Uso de Cookies e Tecnologias de Monitoramento', id: 'privCookies', p: ['A plataforma utiliza cookies e tecnologias similares para assegurar sua operação técnica, aprimorar a experiência de navegação e gerar métricas estatísticas de desempenho.'], tabela: [
        ['Estritamente Necessários', 'Autenticação de sessão, segurança do ambiente, prevenção contra acessos fraudulentos e funcionamento essencial das páginas.', 'Indispensáveis ao funcionamento técnico do site.'],
        ['Funcionalidade', 'Memorização de preferências de idioma, configurações de interface e respostas anteriores em formulários.', 'Configurável nas preferências do navegador.'],
        ['Desempenho e Métrica', 'Coleta agregada e estatística de visitas, origem de tráfego e páginas acessadas para diagnóstico e melhoria contínua.', 'Configurável via preferências de cookies/navegador.'],
        ['Comunicação e Segmentação', 'Direcionamento de conteúdos e oportunidades compatíveis com o perfil de interesse demonstrado pelo usuário.', 'Opcional; pode ser revogado a qualquer momento.']] },
      { t: '5. Compartilhamento e Transferência Internacional de Dados', p: ['Considerando a natureza internacional da Winvestor.Global, os dados estritamente necessários à execução da operação solicitada pelo usuário poderão ser compartilhados com:'], itens: [
        ['Parceiros Estratégicos e Profissionais Habilitados', 'imobiliárias, corretores licenciados, incorporadores, instituições financeiras e assessores jurídicos ou contábeis no Brasil e no exterior (como nos Estados Unidos e demais praças de atuação), exclusivamente para dar andamento ao atendimento, à intermediação ou à estruturação demandada;'],
        ['Fornecedores de Infraestrutura Tecnológica', 'provedores de hospedagem em nuvem, autenticação, meios de pagamento, verificação documental e ferramentas de comunicação, sujeitos a obrigações contratuais de sigilo e segurança;'],
        ['Autoridades Públicas e Regulatórias', 'quando exigido por lei, regulamentação aplicável ou ordem judicial/administrativa.']],
        depois: ['Quando houver transferência internacional de dados, a Winvestor.Global adota salvaguardas contratual e tecnicamente adequadas para preservar nível de proteção compatível com a legislação brasileira.'] },
      { t: '6. Comunicações e E-mails Informativos', p: ['Usuários cadastrados poderão receber comunicações transacionais (relacionadas à conta, curadoria ou solicitações em andamento) e informativos sobre oportunidades e novidades da plataforma. O titular pode cancelar o recebimento de comunicações promocionais a qualquer momento por meio do link de descadastramento disponível nas próprias mensagens ou pelos canais oficiais de atendimento.'] },
      { t: '7. Registro de Atividades, Segurança e Retenção', p: [
        'A Winvestor.Global mantém registros eletrônicos de acesso e ações relevantes na plataforma (como endereço IP, data, hora e eventos de autenticação), em conformidade com o Marco Civil da Internet, além de controles técnicos e administrativos voltados à proteção contra acessos não autorizados, perda ou alteração indevida de dados.',
        'Os dados pessoais são mantidos pelo período necessário ao cumprimento das finalidades para as quais foram coletados. Mesmo após solicitação de exclusão pelo titular, a Winvestor.Global poderá reter informações pelo prazo exigido para cumprimento de obrigações legais ou regulatórias, auditoria, prevenção a fraudes e exercício regular de direitos.'] },
      { t: '8. Direitos do Titular e Canal de Atendimento', p: [
        'Nos termos da LGPD, o titular poderá solicitar a confirmação da existência de tratamento, o acesso aos dados, a correção de informações incompletas ou desatualizadas, a portabilidade, a revogação de consentimento ou a eliminação de dados tratados com base no consentimento, observadas as hipóteses legais de guarda obrigatória.',
        'Para dúvidas, solicitações relacionadas à privacidade ou exercício de direitos como titular de dados, entre em contato pelos canais oficiais da Winvestor.Global disponibilizados na plataforma (winvestor.global / área de contato institucional).'] }
    ]
  };
  const COL_T = { pt: ['Categoria', 'Finalidade na Plataforma', 'Gestão pelo Usuário'] };
  const TR = l => (l !== 'pt' && window.JURIDICO_TR && window.JURIDICO_TR[l]) || null;
  // tradução + original (oculto) com botão de alternância. A versão oficial é sempre a em português.
  function bilingue(trad, orig, l) {
    if (!trad) return orig;
    const dir = l === 'ar' ? ' dir="rtl"' : '';
    return `<div class="ct-bi" data-ver="tr"><div class="ct-trbar"><small>${esc(u('trNota'))}</small><button type="button" class="j-link" data-ct-alt data-a="${esc(u('verOrig'))}" data-b="${esc(u('verTrad'))}">${esc(u('verOrig'))}</button></div>`
      + `<div class="ct-v ct-v-tr" lang="${l}"${dir}>${trad}</div><div class="ct-v ct-v-pt" lang="pt" dir="ltr" hidden>${orig}</div></div>`;
  }
  function privCorpo(P, cols, comp, rodape) {
    let h = `<p class="ct-ver">${esc(u('versao'))} ${esc(PRIV.versao)}</p>
      <h3 class="ct-tit">${esc(P.titulo)}</h3><p class="ct-sub">${esc(P.sub)}</p>
      <div class="ct-comp"><b>${esc(comp)}:</b> ${esc(P.compromisso)}</div>`;
    P.secoes.forEach(sx => {
      h += `<h4${sx.id ? ` id="${sx.id}"` : ''}>${esc(sx.t)}</h4>` + (sx.p || []).map(x => `<p>${esc(x)}</p>`).join('');
      if (sx.itens) h += `<ul class="ct-itens">${sx.itens.map(([b, x]) => `<li><b>${esc(b)}:</b> ${esc(x)}</li>`).join('')}</ul>`;
      if (sx.lista) h += `<ul class="ct-itens">${sx.lista.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
      if (sx.tabela) h += `<div class="ct-tabela ct-tab3" role="table"><div class="ct-cab" role="row">${cols.map(c => `<b role="columnheader">${esc(c)}</b>`).join('')}</div>${sx.tabela.map(r => `<div role="row"><b role="cell" data-c="${esc(cols[0] || '')}">${esc(r[0])}</b><p role="cell" data-c="${esc(cols[1] || '')}">${esc(r[1])}</p><small role="cell" data-c="${esc(cols[2] || '')}">${esc(r[2])}</small></div>`).join('')}</div>`
        + `<p><button type="button" class="j-link" data-cookies-pref>${esc(u('cookiesPref'))} →</button></p>`;
      (sx.depois || []).forEach(x => { h += `<p>${esc(x)}</p>`; });
    });
    return h + `<p class="ct-ver">${esc(rodape)} (v${esc(PRIV.versao)})</p>`;
  }
  function htmlPriv() {
    const l = idi(), T = TR(l);
    const orig = privCorpo(PRIV, COL_T.pt, 'Compromisso Institucional', 'Winvestor.Global — Política de Privacidade');
    const trad = T && T.privacidade ? (() => { const P = T.privacidade; return privCorpo(P, P.colunas, P.compromissoT.replace(/:$/, ''), P.rodape); })() : null;
    return `<article class="ct-doc ct-privdoc">${bilingue(trad, orig, l)}</article>`;
  }

  // contrato completo em HTML. quadro: linhas [[campo, valor]] (opcional; sem ele mostra os campos do modelo)
  function contratoCorpo(T, ver, q, publico) {
    let h = `<p class="ct-ver">${esc(u('versao'))} ${esc(ver)}</p>
      <h3 class="ct-tit">${esc(T.titulo)}</h3><p class="ct-sub">${esc(T.subtitulo)}</p><p class="ct-pre">${esc(T.preambulo)}</p>`;
    T.clausulas.forEach(c => {
      h += `<h4>${esc(c.t)}</h4>` + c.p.map(p => `<p>${esc(p)}</p>`).join('');
      if (c.quadro) h += `<div class="ct-quadro" dir="ltr" lang="pt"><b>${esc(u('quadroT'))}</b><dl>${q.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${publico ? `<small>${esc(u('quadroPub'))}</small>` : ''}</div>`;
      if (c.tabela) h += `<div class="ct-tabela">${c.tabela.map(r => `<div><b>${esc(r[0])}</b><p>${esc(r[1])}</p><small>${esc(r[2])}</small></div>`).join('')}</div>`;
    });
    return h + `<p class="ct-aceite">☐ ${esc(T.aceite)}</p>`;
  }
  // contrato completo em HTML. quadro: linhas [[campo, valor]] (opcional; sem ele mostra os campos do modelo)
  // Em EN/ES/AR mostra a tradução para consulta e o original em português (o que vale no aceite) com um toque.
  function html(tipo, quadro) {
    const C = CT(); if (!C) return '';
    const l = idi(), TT = TR(l);
    const q = quadro || C.quadro({}, { dados: { perfilAnuncio: tipo === 'empreendedores' ? 'empreendedor' : '' } }).map(([k]) => [k, u('preench')]);
    const orig = contratoCorpo(C.textoDe(tipo, q), C.VERSOES[tipo], q, !quadro);
    const usQ = C.ehQuadroUS(q);
    const trad = TT && TT[tipo] && !usQ ? contratoCorpo(TT[tipo], C.VERSOES[tipo], q, !quadro) : null;
    return `<article class="ct-doc">${bilingue(trad, orig, l)}</article>`;
  }

  let aba = 'anunciantes', focoAntes = null, tFechar = 0;
  function render() {
    $('jrArea').textContent = u('area'); $('jrTitulo').textContent = u('titulo'); $('jrFecharRod').textContent = u('fechar');
    $('jrAbas').innerHTML = ['anunciantes', 'empreendedores', 'privacidade'].map(k => `<button type="button" role="tab" data-jr="${k}" class="${aba === k ? 'ativo' : ''}" aria-selected="${aba === k}">${esc(u(k))}</button>`).join('');
    $('jrAbas').querySelectorAll('[data-jr]').forEach(b => b.onclick = () => { aba = b.dataset.jr; render(); $('jrCorpo').scrollTop = 0; });
    $('jrCorpo').innerHTML = aba === 'privacidade' ? htmlPriv() : html(aba);
  }
  function abrir(qual) {
    focoAntes = document.activeElement; aba = qual || 'anunciantes';
    const ov = $('jrOverlay'); clearTimeout(tFechar); ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden'; render();
    setTimeout(() => $('jrFechar') && $('jrFechar').focus(), 60);
  }
  function fechar() {
    const ov = $('jrOverlay'); ov.classList.remove('aberto'); clearTimeout(tFechar); tFechar = setTimeout(() => { ov.hidden = true; }, 280);
    document.body.style.overflow = ''; if (focoAntes && focoAntes.focus) focoAntes.focus();
  }
  function iniciar() {
    const ov = $('jrOverlay'); if (!ov) return;
    $('jrFechar').onclick = fechar; $('jrFecharRod').onclick = fechar;
    ov.addEventListener('click', e => { if (e.target === ov) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) fechar(); });
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-ct-alt]'); if (!t) return;
      e.preventDefault(); const bi = t.closest('.ct-bi'); const pt = bi.dataset.ver !== 'pt';
      bi.dataset.ver = pt ? 'pt' : 'tr'; bi.querySelector('.ct-v-tr').hidden = pt; bi.querySelector('.ct-v-pt').hidden = !pt;
      t.textContent = pt ? t.dataset.b : t.dataset.a;
    });
    document.addEventListener('click', e => { const b = e.target.closest('[data-juridico]'); if (b) { e.preventDefault(); abrir(b.dataset.juridico); } });
  }

  // ---------- aviso e preferências de cookies (Política de Privacidade v2.0, item 4) ----------
  // A escolha fica guardada no navegador. WinCookies.permitido('desempenho' | 'funcionalidade' | 'comunicacao')
  // deve ser consultado antes de ligar qualquer métrica ou segmentação no futuro (hoje a plataforma não usa nenhuma).
  const CK_CHAVE = 'wg-cookies', CK_VER = 1;
  const CK_CATS = [['necessarios', 'ckNec', 'ckNecD', true], ['funcionalidade', 'ckFunc', 'ckFuncD'], ['desempenho', 'ckDes', 'ckDesD'], ['comunicacao', 'ckCom', 'ckComD']];
  const tt = k => (window.WinVitrine && WinVitrine.t ? WinVitrine.t(k) : k);
  function ckLer() { try { const o = JSON.parse(localStorage.getItem(CK_CHAVE) || 'null'); return o && o.v === CK_VER ? o : null; } catch (_) { return null; } }
  let ckMem = null;   // vale na sessão mesmo se o navegador bloquear o armazenamento
  const ckAtual = () => ckMem || ckLer();
  function ckGravar(o) { const esc_ = o;
    ckMem = { v: CK_VER, necessarios: true, funcionalidade: !!esc_.funcionalidade, desempenho: !!esc_.desempenho, comunicacao: !!esc_.comunicacao, em: new Date().toISOString() };
    try { localStorage.setItem(CK_CHAVE, JSON.stringify(ckMem)); } catch (_) {}
    $('cookiesFaixa').hidden = true; document.body.classList.remove('com-cookies');
    document.dispatchEvent(new CustomEvent('winvestor:cookies', { detail: ckMem }));
  }
  let ckFocoAntes = null;
  function ckAbrir() {
    ckFocoAntes = document.activeElement;
    const a = ckAtual() || { funcionalidade: true, desempenho: false, comunicacao: false };
    $('ckLista').innerHTML = CK_CATS.map(([id, n, d, fixo]) => `<label class="ck-item"><span><b>${esc(tt(n))}</b><small>${esc(tt(d))}</small></span>${fixo
      ? `<em>${esc(tt('ckSempre'))}</em><input type="checkbox" checked disabled hidden>`
      : `<input type="checkbox" role="switch" data-ck="${id}" ${a[id] ? 'checked' : ''}><i class="ck-sw" aria-hidden="true"></i>`}</label>`).join('');
    $('ckFechar').setAttribute('aria-label', u('fechar'));
    const ov = $('ckOverlay'); ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto'));
    setTimeout(() => { const x = $('ckLista').querySelector('input:not([disabled])'); if (x) x.focus(); }, 60);
  }
  function ckFechar() { const ov = $('ckOverlay'); ov.classList.remove('aberto'); ov.hidden = true; if (ckFocoAntes && ckFocoAntes.focus) ckFocoAntes.focus(); }
  const ckDaTela = () => { const o = {}; $('ckLista').querySelectorAll('[data-ck]').forEach(i => { o[i.dataset.ck] = i.checked; }); return o; };
  function ckIniciar() {
    if (!$('cookiesFaixa')) return;
    if (!ckAtual()) { $('cookiesFaixa').hidden = false; document.body.classList.add('com-cookies'); }
    $('ckAceitar').onclick = () => ckGravar({ funcionalidade: true, desempenho: true, comunicacao: true });
    $('ckTodos').onclick = () => { ckGravar({ funcionalidade: true, desempenho: true, comunicacao: true }); ckFechar(); aviso(); };
    $('ckSoNec').onclick = () => { ckGravar({}); ckFechar(); aviso(); };
    $('ckSalvar').onclick = () => { ckGravar(ckDaTela()); ckFechar(); aviso(); };
    $('ckFechar').onclick = ckFechar;
    $('ckOverlay').addEventListener('click', e => { if (e.target.id === 'ckOverlay') ckFechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ckOverlay').hidden) { e.stopPropagation(); ckFechar(); } }, true);
    document.addEventListener('click', e => { if (e.target.closest('[data-cookies-pref]')) { e.preventDefault(); ckAbrir(); } });
  }
  const aviso = () => { if (window.WinVitrine && WinVitrine.toast) WinVitrine.toast(tt('ckSalvo')); };
  window.WinCookies = { permitido: cat => cat === 'necessarios' || !!(ckAtual() || {})[cat], abrir: ckAbrir, escolha: ckAtual };
  window.Juridico = { abrir, fechar, html, htmlPriv, PRIV };
  const iniciarTudo = () => { iniciar(); ckIniciar(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarTudo); else iniciarTudo();
})();

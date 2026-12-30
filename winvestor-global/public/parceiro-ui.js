// =====================================================
// WINVESTOR.GLOBAL — "SEJA UM PARCEIRO INSTITUCIONAL" (advogados, contadores, wealth advisors e Family Offices)
// Playbook Técnico de Captação B2B2C & Family Offices, método 4. Formulário público: o cadastro vira um lead na aba
// "Leads B2B2C & Family Offices" do painel do comitê. Com servidor, grava na API; na demonstração, neste navegador.
// A classificação do perfil é feita por regras (parceiros.js) e NÃO aparece para quem se cadastra.
// =====================================================
(function () {
  const P = window.PARCEIROS, V = window.VALIDACAO;
  const CHAVE = 'winv_parceiros';
  const TX = {
    pt: {iscaT:'Guia Fiscal do Investidor Internacional', iscaSub:'Brasil · Estados Unidos · Portugal', iscaTxt:'Receba o guia (material de demonstração) e conheça o programa de parceiros. Preencha seus dados para liberar o download.', iscaB:'Liberar o guia', iscaOk:'Guia liberado', iscaOkTxt:'Baixe o material abaixo. Nossa equipe também poderá entrar em contato pelo e-mail informado.', baixar:'Baixar o guia (PDF)', iscaSim:'Documento de demonstração · sem valor legal',  area: 'Programa B2B2C Partner', t: 'Seja um Parceiro Institucional', sub: 'Advogados, Contadores, Wealth Advisors e Family Offices', intro: 'Registre as demandas dos seus clientes com sigilo profissional e participe da originação. Preencha o cadastro e nossa equipe retorna em breve.',
      nome: 'Nome completo', email: 'E-mail corporativo', tel: 'Telefone / WhatsApp com DDI (opcional)', emp: 'Escritório ou empresa', cargo: 'Cargo', pais: 'País onde atua', lgpd: 'Autorizo a Winvestor.Global a entrar em contato por e-mail, telefone ou WhatsApp sobre o programa de parceiros e a tratar meus dados para esse fim, conforme a ', lgpdL: 'Política de Privacidade', lgpd2: '. Posso retirar a autorização a qualquer momento.',
      enviar: 'Enviar cadastro', env: 'Enviando…', ok: 'Cadastro recebido', okTxt: 'Obrigado! Nossa equipe vai entrar em contato pelo e-mail informado.', fechar: 'Fechar', sb: 'Sandbox · Dados simulados', sbNota: 'Na demonstração o cadastro fica só neste navegador.', rede: 'Não foi possível enviar agora. Tente de novo.',
      entrar: 'Já sou parceiro? Entrar', loginT: 'Entrar no painel do parceiro', loginTxt: 'Use o e-mail e a senha criados ao ativar seu convite.', senha: 'Senha', entrarB: 'Entrar', entrando: 'Entrando…', demoBtn: 'Ver painel de demonstração', demoTxt: 'Sem servidor, o painel funciona em modo demonstração, só neste navegador.', voltar: 'Voltar ao cadastro',
      ativT: 'Ative seu acesso de parceiro', ativTxt: 'Seu cadastro foi aprovado. Crie uma senha para entrar no painel (mínimo de 8 caracteres).', conf: 'Repita a senha', ativB: 'Ativar acesso', curta: 'A senha precisa ter pelo menos 8 caracteres.', dif: 'As senhas não conferem.', venceu: 'Este convite venceu ou já foi usado. Peça um novo ao comitê.',
      painelT: 'Painel do parceiro', ola: 'Olá', sigilo: 'Sigilo profissional: registre apenas uma referência interna do cliente (ex.: Cliente A). Não informe nome nem contato do cliente final.', dmT: 'Registrar demanda de cliente', dest: 'País de interesse', tipo: 'Tipo de imóvel', faixa: 'Faixa de ticket', moeda: 'Moeda', obj: 'Objetivo (opcional)', mora: 'País onde o cliente mora (opcional)', refc: 'Referência interna do cliente (opcional)', escolha: 'Escolha…', registrar: 'Registrar demanda', regOk: 'Demanda registrada. Ela alimenta o Mapear Demanda e o comitê dá o retorno a você.',
      minhas: 'Minhas demandas', nenhuma: 'Você ainda não registrou demandas.', corr: 'Corredor em expansão', indT: 'Seu link de indicação', indTxt: 'Convide outros advogados, contadores e gestores de patrimônio. O cadastro feito por este link fica atrelado a você.', copiar: 'Copiar link', copiado: 'Link copiado', indN: 'indicados', comis: 'Participação (fee de originação): condições definidas em contrato pela Winvestor.Global.', sair: 'Sair',
      fx: { ate1: 'até US$ 1 mi', '1a5': 'US$ 1 a 5 mi', '5a20': 'US$ 5 a 20 mi', '20mais': 'acima de US$ 20 mi' }, ob: { renda: 'Renda', valorizacao: 'Valorização', moradia: 'Moradia' } },
    en: {iscaT:'Tax Guide for the International Investor', iscaSub:'Brazil · United States · Portugal', iscaTxt:'Get the guide (demonstration material) and learn about the partner program. Fill in your details to unlock the download.', iscaB:'Unlock the guide', iscaOk:'Guide unlocked', iscaOkTxt:'Download the material below. Our team may also contact you at the e-mail provided.', baixar:'Download the guide (PDF)', iscaSim:'Demonstration document · no legal value',  area: 'B2B2C Partner Program', t: 'Become an Institutional Partner', sub: 'Lawyers, Accountants, Wealth Advisors and Family Offices', intro: 'Register your clients’ demands with professional confidentiality and take part in origination. Fill in the form and our team will get back to you soon.',
      nome: 'Full name', email: 'Corporate e-mail', tel: 'Phone / WhatsApp with country code (optional)', emp: 'Firm or company', cargo: 'Job title', pais: 'Country where you operate', lgpd: 'I authorize Winvestor.Global to contact me by e-mail, phone or WhatsApp about the partner program and to process my data for this purpose, in accordance with the ', lgpdL: 'Privacy Policy', lgpd2: '. I can withdraw this authorization at any time.',
      enviar: 'Submit', env: 'Sending…', ok: 'Registration received', okTxt: 'Thank you! Our team will contact you at the e-mail provided.', fechar: 'Close', sb: 'Sandbox · Simulated data', sbNota: 'In the demo the registration stays in this browser only.', rede: 'Could not send right now. Please try again.',
      entrar: 'Already a partner? Sign in', loginT: 'Sign in to the partner dashboard', loginTxt: 'Use the e-mail and password you created when you activated your invitation.', senha: 'Password', entrarB: 'Sign in', entrando: 'Signing in…', demoBtn: 'View demo dashboard', demoTxt: 'Without a server, the dashboard runs in demo mode, in this browser only.', voltar: 'Back to registration',
      ativT: 'Activate your partner access', ativTxt: 'Your registration was approved. Create a password to enter the dashboard (at least 8 characters).', conf: 'Repeat the password', ativB: 'Activate access', curta: 'The password must have at least 8 characters.', dif: 'The passwords do not match.', venceu: 'This invitation expired or was already used. Ask the committee for a new one.',
      painelT: 'Partner dashboard', ola: 'Hello', sigilo: 'Professional confidentiality: register only an internal reference for the client (e.g. Client A). Do not enter the end client’s name or contact.', dmT: 'Register a client demand', dest: 'Country of interest', tipo: 'Property type', faixa: 'Ticket range', moeda: 'Currency', obj: 'Goal (optional)', mora: 'Country where the client lives (optional)', refc: 'Client internal reference (optional)', escolha: 'Choose…', registrar: 'Register demand', regOk: 'Demand registered. It feeds Demand Mapping and the committee will get back to you.',
      minhas: 'My demands', nenhuma: 'You have not registered any demands yet.', corr: 'Expansion corridor', indT: 'Your referral link', indTxt: 'Invite other lawyers, accountants and wealth advisors. Registrations made through this link are tied to you.', copiar: 'Copy link', copiado: 'Link copied', indN: 'referred', comis: 'Participation (origination fee): terms set by contract with Winvestor.Global.', sair: 'Sign out',
      fx: { ate1: 'up to US$ 1M', '1a5': 'US$ 1 to 5M', '5a20': 'US$ 5 to 20M', '20mais': 'over US$ 20M' }, ob: { renda: 'Income', valorizacao: 'Appreciation', moradia: 'Home' } },
    es: {iscaT:'Guía Fiscal del Inversor Internacional', iscaSub:'Brasil · Estados Unidos · Portugal', iscaTxt:'Reciba la guía (material de demostración) y conozca el programa de socios. Complete sus datos para liberar la descarga.', iscaB:'Liberar la guía', iscaOk:'Guía liberada', iscaOkTxt:'Descargue el material a continuación. Nuestro equipo también podrá contactarlo por el correo informado.', baixar:'Descargar la guía (PDF)', iscaSim:'Documento de demostración · sin valor legal',  area: 'Programa B2B2C Partner', t: 'Sea un Socio Institucional', sub: 'Abogados, Contadores, Wealth Advisors y Family Offices', intro: 'Registre las demandas de sus clientes con secreto profesional y participe en la originación. Complete el registro y nuestro equipo le responderá pronto.',
      nome: 'Nombre completo', email: 'Correo corporativo', tel: 'Teléfono / WhatsApp con código de país (opcional)', emp: 'Despacho o empresa', cargo: 'Cargo', pais: 'País donde opera', lgpd: 'Autorizo a Winvestor.Global a contactarme por correo, teléfono o WhatsApp sobre el programa de socios y a tratar mis datos para ese fin, conforme a la ', lgpdL: 'Política de Privacidad', lgpd2: '. Puedo retirar la autorización en cualquier momento.',
      enviar: 'Enviar registro', env: 'Enviando…', ok: 'Registro recibido', okTxt: '¡Gracias! Nuestro equipo se pondrá en contacto por el correo informado.', fechar: 'Cerrar', sb: 'Sandbox · Datos simulados', sbNota: 'En la demostración el registro queda solo en este navegador.', rede: 'No fue posible enviar ahora. Inténtelo de nuevo.',
      entrar: '¿Ya es socio? Ingresar', loginT: 'Ingresar al panel del socio', loginTxt: 'Use el correo y la contraseña creados al activar su invitación.', senha: 'Contraseña', entrarB: 'Ingresar', entrando: 'Ingresando…', demoBtn: 'Ver panel de demostración', demoTxt: 'Sin servidor, el panel funciona en modo demostración, solo en este navegador.', voltar: 'Volver al registro',
      ativT: 'Active su acceso de socio', ativTxt: 'Su registro fue aprobado. Cree una contraseña para entrar al panel (mínimo 8 caracteres).', conf: 'Repita la contraseña', ativB: 'Activar acceso', curta: 'La contraseña debe tener al menos 8 caracteres.', dif: 'Las contraseñas no coinciden.', venceu: 'Esta invitación venció o ya fue usada. Pida una nueva al comité.',
      painelT: 'Panel del socio', ola: 'Hola', sigilo: 'Secreto profesional: registre solo una referencia interna del cliente (ej.: Cliente A). No informe nombre ni contacto del cliente final.', dmT: 'Registrar demanda de cliente', dest: 'País de interés', tipo: 'Tipo de inmueble', faixa: 'Rango de ticket', moeda: 'Moneda', obj: 'Objetivo (opcional)', mora: 'País donde vive el cliente (opcional)', refc: 'Referencia interna del cliente (opcional)', escolha: 'Elija…', registrar: 'Registrar demanda', regOk: 'Demanda registrada. Alimenta el Mapear Demanda y el comité le responderá.',
      minhas: 'Mis demandas', nenhuma: 'Aún no registró demandas.', corr: 'Corredor en expansión', indT: 'Su enlace de referido', indTxt: 'Invite a otros abogados, contadores y gestores de patrimonio. Los registros hechos por este enlace quedan vinculados a usted.', copiar: 'Copiar enlace', copiado: 'Enlace copiado', indN: 'referidos', comis: 'Participación (fee de originación): condiciones definidas por contrato con Winvestor.Global.', sair: 'Salir',
      fx: { ate1: 'hasta US$ 1 M', '1a5': 'US$ 1 a 5 M', '5a20': 'US$ 5 a 20 M', '20mais': 'más de US$ 20 M' }, ob: { renda: 'Renta', valorizacao: 'Valorización', moradia: 'Vivienda' } },
    ar: {iscaT:'الدليل الضريبي للمستثمر الدولي', iscaSub:'البرازيل · الولايات المتحدة · البرتغال', iscaTxt:'احصل على الدليل (مادة تجريبية) وتعرّف على برنامج الشركاء. املأ بياناتك لفتح التنزيل.', iscaB:'فتح الدليل', iscaOk:'تم فتح الدليل', iscaOkTxt:'نزّل المادة أدناه. قد يتواصل معك فريقنا أيضًا عبر البريد المُدخل.', baixar:'تنزيل الدليل (PDF)', iscaSim:'وثيقة تجريبية · بلا قيمة قانونية',  area: 'برنامج الشركاء B2B2C', t: 'كن شريكًا مؤسسيًا', sub: 'المحامون والمحاسبون ومستشارو الثروات والمكاتب العائلية', intro: 'سجّل طلبات عملائك بسرية مهنية وشارك في التوليد. املأ النموذج وسيتواصل معك فريقنا قريبًا.',
      nome: 'الاسم الكامل', email: 'البريد الإلكتروني للعمل', tel: 'الهاتف / واتساب مع رمز الدولة (اختياري)', emp: 'المكتب أو الشركة', cargo: 'المسمى الوظيفي', pais: 'بلد العمل', lgpd: 'أفوّض Winvestor.Global بالتواصل معي عبر البريد الإلكتروني أو الهاتف أو واتساب بشأن برنامج الشركاء ومعالجة بياناتي لهذا الغرض، وفقًا لـ', lgpdL: 'سياسة الخصوصية', lgpd2: '. ويمكنني سحب هذا التفويض في أي وقت.',
      enviar: 'إرسال', env: 'جارٍ الإرسال…', ok: 'تم استلام التسجيل', okTxt: 'شكرًا لك! سيتواصل معك فريقنا عبر البريد المُدخل.', fechar: 'إغلاق', sb: 'بيئة تجريبية · بيانات محاكاة', sbNota: 'في العرض التجريبي يبقى التسجيل في هذا المتصفح فقط.', rede: 'تعذّر الإرسال الآن. حاول مرة أخرى.',
      entrar: 'هل أنت شريك؟ تسجيل الدخول', loginT: 'تسجيل الدخول إلى لوحة الشريك', loginTxt: 'استخدم البريد وكلمة المرور اللذين أنشأتهما عند تفعيل دعوتك.', senha: 'كلمة المرور', entrarB: 'دخول', entrando: 'جارٍ الدخول…', demoBtn: 'عرض لوحة تجريبية', demoTxt: 'بدون خادم تعمل اللوحة في وضع العرض التجريبي، في هذا المتصفح فقط.', voltar: 'العودة إلى التسجيل',
      ativT: 'فعّل وصولك كشريك', ativTxt: 'تمت الموافقة على تسجيلك. أنشئ كلمة مرور للدخول إلى اللوحة (8 أحرف على الأقل).', conf: 'أعد كتابة كلمة المرور', ativB: 'تفعيل الوصول', curta: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.', dif: 'كلمتا المرور غير متطابقتين.', venceu: 'انتهت صلاحية هذه الدعوة أو استُخدمت من قبل. اطلب دعوة جديدة من اللجنة.',
      painelT: 'لوحة الشريك', ola: 'مرحبًا', sigilo: 'السرية المهنية: سجّل مرجعًا داخليًا للعميل فقط (مثل: العميل أ). لا تُدخل اسم العميل النهائي ولا بيانات اتصاله.', dmT: 'تسجيل طلب عميل', dest: 'بلد الاهتمام', tipo: 'نوع العقار', faixa: 'شريحة التذكرة', moeda: 'العملة', obj: 'الهدف (اختياري)', mora: 'بلد إقامة العميل (اختياري)', refc: 'المرجع الداخلي للعميل (اختياري)', escolha: 'اختر…', registrar: 'تسجيل الطلب', regOk: 'تم تسجيل الطلب. يغذّي خريطة الطلب وستتواصل معك اللجنة.',
      minhas: 'طلباتي', nenhuma: 'لم تسجّل أي طلبات بعد.', corr: 'ممر قيد التوسع', indT: 'رابط الإحالة الخاص بك', indTxt: 'ادعُ محامين ومحاسبين ومستشاري ثروات آخرين. التسجيلات عبر هذا الرابط تُنسب إليك.', copiar: 'نسخ الرابط', copiado: 'تم نسخ الرابط', indN: 'محالون', comis: 'المشاركة (رسوم التوليد): الشروط تُحدَّد بعقد مع Winvestor.Global.', sair: 'خروج',
      fx: { ate1: 'حتى مليون دولار', '1a5': '1 إلى 5 ملايين دولار', '5a20': '5 إلى 20 مليون دولار', '20mais': 'أكثر من 20 مليون دولار' }, ob: { renda: 'دخل', valorizacao: 'ارتفاع القيمة', moradia: 'سكن' } }
  };
  const idioma = () => (window.WinVitrine && WinVitrine.idioma) || (function () { try { return localStorage.getItem('wg-idioma') || 'pt'; } catch (_) { return 'pt'; } })();
  const T = k => (TX[idioma()] || TX.pt)[k] || TX.pt[k];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const online = () => !!(window.WinAPI && WinAPI.online);
  const locais = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch (_) { return []; } };
  // lista para o painel do comitê no modo demonstração: cadastros feitos neste navegador + amostra Sandbox
  const lista = () => [...locais().slice().reverse(), ...P.AMOSTRA];

  // ---------- API própria do parceiro (sessão separada da conta de investidor/anunciante e do comitê) ----------
  const BASE = (window.WINVESTOR_API_URL || '').replace(/\/$/, '');
  const SK = 'winv_parc_tk', RK = 'winv_ref';
  const tokenP = () => { try { return sessionStorage.getItem(SK) || ''; } catch (_) { return ''; } };
  const guardarTk = t => { try { t ? sessionStorage.setItem(SK, t) : sessionStorage.removeItem(SK); } catch (_) {} };
  const refSalvo = () => { try { return localStorage.getItem(RK) || ''; } catch (_) { return ''; } };
  async function api(metodo, rota, corpo, comToken) {
    let r;
    try { r = await fetch(BASE + rota, { method: metodo, headers: { 'Content-Type': 'application/json', ...(comToken && tokenP() ? { Authorization: 'Bearer ' + tokenP() } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined }); }
    catch (_) { throw { status: 0, mensagem: T('rede') }; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw { status: r.status, ...j };
    return j;
  }
  // modo demonstração (sem servidor): painel e demandas ficam só neste navegador
  const DK = 'winv_parc_demo';
  const demoLer = () => { try { return JSON.parse(localStorage.getItem(DK) || '[]'); } catch (_) { return []; } };
  const demoGravar = l => { try { localStorage.setItem(DK, JSON.stringify(l)); } catch (_) {} };

  let S = { isca: false, modo: 'form', f: {}, erro: '', ocupado: false, feito: false, foco: null, token: '', p: null, dm: [], aviso: '' };
  function garantir() {
    if (document.getElementById('pcOverlay')) return;
    const ov = document.createElement('div'); ov.className = 'jornada dr-ov'; ov.id = 'pcOverlay'; ov.hidden = true;
    ov.innerHTML = `<div class="jornada-caixa" role="dialog" aria-modal="true" aria-labelledby="pcTitulo">
      <header class="j-topo"><div><p class="j-imovel" id="pcArea"></p><h2 id="pcTitulo"></h2></div>
        <button type="button" class="j-fechar" id="pcFechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="j-corpo an-corpo" id="pcCorpo"></div></div>`;
    document.body.appendChild(ov);
    document.getElementById('pcFechar').addEventListener('click', fechar);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) { e.stopPropagation(); fechar(); } }, true);
  }
  async function abrir(modo, token) {
    garantir();
    const isca = modo === 'isca'; if (isca) modo = 'form';
    S = { isca, modo: modo || 'form', f: {}, erro: '', ocupado: false, feito: false, foco: document.activeElement, token: token || '', p: null, dm: [], aviso: '' };
    if (!modo && tokenP() && online()) { try { await entrarPainel(); } catch (_) { guardarTk(''); } }
    desenhar();
    const ov = document.getElementById('pcOverlay'); ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const i = ov.querySelector('input'); if (i) i.focus(); }, 80);
  }
  // abre direto o formulário de uma trilha (mesmo com parceiro logado)
  async function abrirTrilha(id) {
    await abrir('form');
    if (P.trilhaDe(id)) { S.trilha = id; S.geral = false; S.campos = {}; S.erro = ''; desenhar(); }
  }
  function fechar() {
    const ov = document.getElementById('pcOverlay'); if (!ov) return;
    ov.classList.remove('aberto'); setTimeout(() => { if (!ov.classList.contains('aberto')) ov.hidden = true; }, 280);
    document.body.style.overflow = '';
    if (S.foco && S.foco.focus && document.contains(S.foco)) S.foco.focus();
  }
  const campo = (id, rot, tipo, extra) => `<label><span>${esc(T(rot))}</span><input id="pc_${id}" type="${tipo || 'text'}" value="${esc(S.f[id] || '')}" ${extra || ''}></label>`;
  const nomePais = id => (window.DEMANDA ? DEMANDA.nomePais(id, idioma()) : id);
  const nomeTipo = v => { const TX = window.TAXONOMIA, c = TX && TX.categoria(DEMANDA.tipoNovo ? DEMANDA.tipoNovo(v) : v); return c ? TX.nome(c, idioma()) : v; };
  const sel = (id, rot, opcoes, valor, extra) => `<label><span>${esc(T(rot))}</span><select id="pc_${id}" ${extra || ''}><option value="">${esc(T('escolha'))}</option>${opcoes.map(([v, n]) => `<option value="${esc(v)}" ${v === valor ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
  const linkInd = () => (S.p && S.p.refCode ? location.origin + location.pathname + '?ref=' + S.p.refCode : '');
  function desenhar() {
    const m = S.modo;
    document.getElementById('pcArea').textContent = T('area');
    document.getElementById('pcTitulo').textContent = T(m === 'painel' ? 'painelT' : m === 'login' ? 'loginT' : m === 'ativar' ? 'ativT' : S.isca ? 'iscaT' : 't');
    document.getElementById('pcFechar').setAttribute('aria-label', T('fechar'));
    const erro = S.erro ? `<p class="j-erro an-erro" role="alert">${esc(S.erro)}</p>` : '';
    const sb = online() ? '' : `<p class="selo-sb"><i></i>${esc(T('sb'))}</p><p class="sb-nota">${esc(T('sbNota'))}</p>`;
    const c = document.getElementById('pcCorpo');
    if (m === 'form' && S.feito) {
      if (S.isca) { c.innerHTML = `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span><b>${esc(T('iscaOk'))}</b> ${esc(T('iscaOkTxt'))}</span></div><a class="j-acao" id="pcBaixar" href="assets/guia-fiscal-${['pt', 'en', 'es', 'ar'].includes(idioma()) ? idioma() : 'en'}.pdf" download target="_blank" rel="noopener">${esc(T('baixar'))}</a><p class="an-item-s">${esc(T('iscaSim'))}</p><button type="button" class="j-link" data-pc="fechar">${esc(T('fechar'))}</button>`; c.querySelector('[data-pc]').onclick = fechar; return; }
      c.innerHTML = `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span><b>${esc(T('ok'))}</b> ${esc(T('okTxt'))}</span></div><button type="button" class="j-acao" data-pc="fechar">${esc(T('fechar'))}</button>`;
      c.querySelector('[data-pc]').onclick = fechar; return;
    }
    if (m === 'login') {
      c.innerHTML = `${sb}<p class="j-txt">${esc(T('loginTxt'))}</p><form class="j-form an-form" id="pcForm" novalidate>
        ${campo('email', 'email', 'email', 'autocomplete="username"')}${campo('senha', 'senha', 'password', 'autocomplete="current-password"')}
        ${erro}<button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T(S.ocupado ? 'entrando' : 'entrarB'))}</button></form>
        ${online() ? '' : `<p class="j-txt">${esc(T('demoTxt'))}</p><button type="button" class="j-link" data-pc="demo">${esc(T('demoBtn'))}</button>`}
        <button type="button" class="j-link" data-pc="cadastro">${esc(T('voltar'))}</button>`;
      document.getElementById('pcForm').onsubmit = e => { e.preventDefault(); ler(); entrar(); }; ligarAcoes(c); return;
    }
    if (m === 'ativar') {
      c.innerHTML = `<p class="j-txt">${esc(T('ativTxt'))}</p><form class="j-form an-form" id="pcForm" novalidate>
        ${campo('senha', 'senha', 'password', 'autocomplete="new-password" minlength="8"')}${campo('conf', 'conf', 'password', 'autocomplete="new-password" minlength="8"')}
        ${erro}<button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T('ativB'))}</button></form>`;
      document.getElementById('pcForm').onsubmit = e => { e.preventDefault(); ler(); ativar(); }; return;
    }
    if (m === 'painel') { c.innerHTML = htmlPainel(sb, erro); ligarPainel(c); return; }
    if (!S.isca && !S.trilha && !S.geral) {
      c.innerHTML = `${sb}<p class="pc-sub">${esc(U('passo'))}</p><div class="pc-trilhas">${P.TRILHAS.map(t => `<button type="button" class="pc-trilha" data-trilha="${t.id}"><b>${esc(lg(t.nome))}</b><span>${esc(lg(t.resumo))}</span></button>`).join('')}</div>
        <button type="button" class="j-link" data-trilha-geral>${esc(U('geral'))}</button><button type="button" class="j-link" data-pc="login">${esc(T('entrar'))}</button>`;
      ligarTrilha(c); ligarAcoes(c); return;
    }
    const paises = (window.DEMANDA ? DEMANDA.PAISES : []).map(p => `<option value="${esc(nomePais(p.id))}">`).join('');
    const TRB = P.trilhaDe(S.trilha);
    c.innerHTML = `${sb}<p class="pc-sub">${esc(TRB ? lg(TRB.nome) : T(S.isca ? 'iscaSub' : 'sub'))}</p><p class="j-txt">${esc(TRB ? lg(TRB.resumo) : T(S.isca ? 'iscaTxt' : 'intro'))}</p>
      <form class="j-form an-form" id="pcForm" novalidate>
        ${S.trilha ? '' : `${campo('nome', 'nome', 'text', 'autocomplete="name"')}${campo('email', 'email', 'email', 'autocomplete="email" inputmode="email"')}
        ${campo('telefone', 'tel', 'tel', 'autocomplete="tel" inputmode="tel"')}${campo('empresa', 'emp', 'text', 'autocomplete="organization"')}
        ${campo('cargo', 'cargo', 'text', 'autocomplete="organization-title"')}${campo('pais', 'pais', 'text', 'list="pcPaises"')}`}<datalist id="pcPaises">${paises}</datalist>
        ${trilhaBloco()}
        <label class="pc-aceite"><input id="pc_aceite" type="checkbox" ${S.f.aceite ? 'checked' : ''}><span>${esc(T('lgpd'))}<a href="#" data-juridico="privacidade" class="pc-pol">${esc(T('lgpdL'))}</a>${esc(T('lgpd2'))}</span></label>
        ${erro}<button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T(S.ocupado ? 'env' : S.isca ? 'iscaB' : 'enviar'))}</button></form>
      ${S.isca ? '' : `<button type="button" class="j-link" data-pc="login">${esc(T('entrar'))}</button>`}`;
    document.getElementById('pcForm').onsubmit = e => { e.preventDefault(); enviar(); }; ligarAcoes(c); ligarTrilha(c);
  }
  function ligarAcoes(c) {
    c.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => {
      const a = b.dataset.pc;
      if (a === 'login') { ler(); S.modo = 'login'; S.erro = ''; desenhar(); }
      else if (a === 'cadastro') { S.modo = 'form'; S.erro = ''; desenhar(); }
      else if (a === 'demo') { demoPainel(); }
    });
  }

  // ---------- trilhas de parceria (diretoria 07/12) ----------
  const TRU = {
    pt: { passo: 'Passo 1 · Escolha a trilha de parceria', passo2: 'Passo 2 · Dados da trilha', geral: 'Advogados, contadores, wealth advisors e family offices (cadastro geral)', trocar: 'Trocar trilha', moeda: 'Moeda', conv: 'Equivale a', cta: 'Usamos seus dados para analisar sua proposta de parceria e entrar em contato com você.', sel: 'Selecione', exp: 'Exportar CSV (planilha / CRM)', trilha: 'Trilha', campos: 'Dados da trilha', nenhum: 'Nada para exportar.' },
    en: { passo: 'Step 1 · Choose your partnership track', passo2: 'Step 2 · Track details', geral: 'Lawyers, accountants, wealth advisors and family offices (general registration)', trocar: 'Change track', moeda: 'Currency', conv: 'Equivalent to', cta: 'We use your data to review your partnership proposal and contact you.', sel: 'Select', exp: 'Export CSV (spreadsheet / CRM)', trilha: 'Track', campos: 'Track details', nenhum: 'Nothing to export.' },
    es: { passo: 'Paso 1 · Elija la vía de alianza', passo2: 'Paso 2 · Datos de la vía', geral: 'Abogados, contadores, wealth advisors y family offices (registro general)', trocar: 'Cambiar vía', moeda: 'Moneda', conv: 'Equivale a', cta: 'Usamos sus datos para analizar su propuesta de alianza y ponernos en contacto con usted.', sel: 'Seleccione', exp: 'Exportar CSV (hoja / CRM)', trilha: 'Vía', campos: 'Datos de la vía', nenhum: 'Nada para exportar.' },
    ar: { passo: 'الخطوة 1 · اختر مسار الشراكة', passo2: 'الخطوة 2 · بيانات المسار', geral: 'المحامون والمحاسبون ومستشارو الثروات والمكاتب العائلية (تسجيل عام)', trocar: 'تغيير المسار', moeda: 'العملة', conv: 'ما يعادل', cta: 'نستخدم بياناتك لدراسة طلب الشراكة الخاص بك والتواصل معك.', sel: 'اختر', exp: 'تصدير CSV (جدول / CRM)', trilha: 'المسار', campos: 'بيانات المسار', nenhum: 'لا يوجد ما يُصدَّر.' }
  };
  const U = k => (TRU[idioma()] || TRU.pt)[k];
  const lg = o => (o && (o[idioma()] || o.pt)) || '';
  const cambio = () => { try { const t = (document.querySelector('.dolar-chip') || {}).textContent || ''; const m = t.match(/(\d+[.,]\d+)/); const v = m ? parseFloat(m[1].replace(',', '.')) : 0; return v > 2 && v < 20 ? v : 5.3; } catch (_) { return 5.3; } };
  const fmt = (n, m) => { try { return new Intl.NumberFormat(idioma() === 'ar' ? 'ar' : idioma(), { style: 'currency', currency: m, maximumFractionDigits: 0 }).format(n); } catch (_) { return m + ' ' + Math.round(n); } };
  function trilhaCampo(c) {
    const v = (S.campos || {})[c.id], id = 'pcf_' + c.id, r = esc(lg(c.r)) + (c.req ? ' *' : '');
    if (c.t === 'area') return `<label class="pc-full"><span>${r}</span><textarea id="${id}" rows="3" maxlength="800">${esc(v || '')}</textarea></label>`;
    if (c.t === 'sel') return `<label><span>${r}</span><select id="${id}"><option value="">${esc(U('sel'))}</option>${c.op.map(([k, n]) => `<option value="${esc(k)}" ${v === k ? 'selected' : ''}>${esc(lg(n))}</option>`).join('')}</select></label>`;
    if (c.t === 'pais') return `<label><span>${r}</span><input id="${id}" type="text" maxlength="160" list="pcPaises" autocomplete="country-name" value="${esc(v || '')}"></label>`;
    if (c.t === 'multi') { const sel = Array.isArray(v) ? v : []; return `<fieldset class="pc-full pc-multi"><legend>${r}</legend><span class="pc-opcoes">${c.op.map(([k, n]) => `<label class="pc-op"><input type="checkbox" data-multi="${c.id}" value="${esc(k)}" ${sel.includes(k) ? 'checked' : ''}><span>${esc(lg(n))}</span></label>`).join('')}</span></fieldset>`; }
    if (c.t === 'check') return `<label class="pc-aceite pc-full"><input id="${id}" type="checkbox" ${v ? 'checked' : ''}><span>${r}</span></label>`;
    if (c.t === 'num') {
      const mo = c.moeda ? `<select id="pcf_${c.moeda}" class="pc-moeda" aria-label="${esc(U('moeda'))}">${P.MOEDAS.map(m => `<option ${((S.campos || {})[c.moeda] || 'USD') === m ? 'selected' : ''}>${m}</option>`).join('')}</select>` : '';
      return `<label><span>${r}</span><span class="pc-valor"><input id="${id}" type="number" min="0" step="any" inputmode="decimal" value="${esc(v == null ? '' : v)}" data-conv>${mo}</span><small class="pc-conv-t" data-conv-t="${c.id}"></small></label>`;
    }
    return `<label><span>${r}</span><input id="${id}" type="text" maxlength="160" value="${esc(v || '')}"></label>`;
  }
  const BASE_TIPO = { nome: ['text', 'autocomplete="name"'], email: ['email', 'autocomplete="email" inputmode="email"'], telefone: ['tel', 'autocomplete="tel" inputmode="tel"'], empresa: ['text', 'autocomplete="organization"'], cargo: ['text', 'autocomplete="organization-title"'], pais: ['text', 'list="pcPaises" autocomplete="country-name"'] };
  function baseCampo(it) {
    const [tp, ex] = BASE_TIPO[it.b];
    return `<label><span>${esc(lg(it.r))}${it.req ? ' *' : ''}</span><input id="pc_${it.b}" type="${tp}" maxlength="120" value="${esc(S.f[it.b] || '')}" ${ex}></label>`;
  }
  function trilhaBloco() {
    const t = P.trilhaDe(S.trilha); if (!t) return '';
    return `<fieldset class="pc-trilha-campos"><legend>${esc(U('passo2'))} — ${esc(lg(t.nome))}</legend>${(t.ordem || t.campos).map(it => it.b ? baseCampo(it) : trilhaCampo(t.campos.find(c => c.id === (it.id || it)))).join('')}
      <p class="sb-nota pc-full">${esc(U('cta'))}</p><button type="button" class="j-link pc-full" data-pc-trocar>${esc(U('trocar'))}</button></fieldset>`;
  }
  function lerTrilha() {
    const t = P.trilhaDe(S.trilha); if (!t) return;
    const c = { ...(S.campos || {}) };
    t.campos.forEach(k => {
      if (k.t === 'multi') { c[k.id] = [...document.querySelectorAll('[data-multi="' + k.id + '"]:checked')].map(x => x.value); return; }
      const e = document.getElementById('pcf_' + k.id); if (!e) return;
      c[k.id] = k.t === 'check' ? e.checked : e.value;
      if (k.moeda) { const m = document.getElementById('pcf_' + k.moeda); if (m) c[k.moeda] = m.value; }
    });
    S.campos = c;
  }
  function atualizarConv(corpo) {
    corpo.querySelectorAll('[data-conv]').forEach(inp => {
      const out = corpo.querySelector(`[data-conv-t="${inp.id.replace('pcf_', '')}"]`); if (!out) return;
      const sel = inp.parentNode.querySelector('.pc-moeda'), m = sel ? sel.value : 'USD', n = parseFloat(inp.value);
      if (!(n > 0)) { out.textContent = ''; return; }
      const x = cambio(), alvo = m === 'BRL' ? 'USD' : 'BRL', val = m === 'BRL' ? n / x : m === 'USD' ? n * x : n * x * 1.08;
      out.textContent = U('conv') + ' ≈ ' + fmt(val, alvo);
    });
  }
  function ligarTrilha(c) {
    c.querySelectorAll('[data-trilha]').forEach(b => b.onclick = () => { S.trilha = b.dataset.trilha; S.campos = {}; S.erro = ''; desenhar(); });
    c.querySelectorAll('[data-trilha-geral]').forEach(b => b.onclick = () => { S.geral = true; desenhar(); });
    c.querySelectorAll('[data-pc-trocar]').forEach(b => b.onclick = () => { ler(); S.trilha = ''; S.geral = false; desenhar(); });
    const inp = () => atualizarConv(c); c.addEventListener('input', inp); c.addEventListener('change', inp); atualizarConv(c);
  }
  function csvTrilhas(itens) {
    const linhas = (itens || []).filter(p => !p.sandbox);
    const chaves = []; linhas.forEach(p => Object.keys(p.campos || {}).forEach(k => { if (!chaves.includes(k)) chaves.push(k); }));
    const cab = ['id', 'criadoEm', 'trilha', 'perfil', 'nome', 'email', 'telefone', 'empresa', 'cargo', 'pais', 'status', 'origem', ...chaves];
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"';
    return '﻿' + [cab.join(','), ...linhas.map(p => cab.map(k => q(chaves.includes(k) ? (p.campos || {})[k] : p[k])).join(','))].join('\r\n');
  }
  function ler() {
    const g = id => (document.getElementById('pc_' + id) || {}).value || '';
    S.f = { ...S.f, nome: g('nome') || S.f.nome, email: g('email') || S.f.email, telefone: g('telefone'), empresa: g('empresa'), cargo: g('cargo'), pais: g('pais'), senha: g('senha'), conf: g('conf'), aceite: !!(document.getElementById('pc_aceite') || {}).checked };
    lerTrilha(); if (S.trilha) { S.f.trilha = S.trilha; S.f.campos = S.campos; }
  }
  async function registrar(d) {
    const v = P.limpar(d, { telefone: V && V.telefone });
    if (v.erro) throw { mensagem: v.erro };
    const ref = refSalvo();
    if (online()) return (await api('POST', '/api/parceiros', { ...d, ref })).parceiro;
    const l = locais(); const i = l.findIndex(p => p.email === v.parceiro.email);
    const reg = { ...v.parceiro, id: i >= 0 ? l[i].id : 'P-' + String(200 + l.length + 1), criadoEm: new Date().toISOString() };
    if (i >= 0) l[i] = reg; else l.push(reg);
    try { localStorage.setItem(CHAVE, JSON.stringify(l)); } catch (_) { /* segue só nesta sessão */ }
    return { perfil: v.parceiro.perfil };
  }
  async function enviar() {
    ler(); S.ocupado = true; S.erro = ''; desenhar();
    try { await registrar({ ...S.f, origem: S.isca ? 'guia_fiscal' : 'site' }); S.feito = true; }
    catch (e) { S.erro = (e && e.mensagem) || T('rede'); }
    S.ocupado = false; desenhar();
  }
  async function entrarPainel() {
    const r = await api('GET', '/api/parceiros/eu', null, true);
    S.p = r.parceiro; S.dm = (await api('GET', '/api/parceiros/demandas', null, true)).demandas; S.modo = 'painel';
  }
  async function entrar() {
    S.ocupado = true; S.erro = ''; desenhar();
    try {
      if (!online()) throw { mensagem: T('demoTxt') };
      const r = await api('POST', '/api/parceiros/login', { email: S.f.email, senha: S.f.senha }); guardarTk(r.token);
      await entrarPainel();
    } catch (e) { S.erro = (e && e.mensagem) || T('rede'); }
    S.ocupado = false; desenhar();
  }
  async function ativar() {
    if ((S.f.senha || '').length < 8) { S.erro = T('curta'); return desenhar(); }
    if (S.f.senha !== S.f.conf) { S.erro = T('dif'); return desenhar(); }
    S.ocupado = true; S.erro = ''; desenhar();
    try {
      const r = await api('POST', '/api/parceiros/ativar', { token: S.token, senha: S.f.senha }); guardarTk(r.token);
      try { history.replaceState(null, '', location.pathname + location.hash); } catch (_) {}
      await entrarPainel();
    } catch (e) { S.erro = e && e.erro === 'link_invalido' ? T('venceu') : (e && e.mensagem) || T('rede'); }
    S.ocupado = false; desenhar();
  }
  function demoPainel() {
    S.p = { nome: 'Parceiro Demo', empresa: 'Escritório Demo', refCode: 'DEMO1234', indicados: 0 }; S.dm = demoLer().slice().reverse(); S.modo = 'painel'; S.erro = ''; desenhar();
  }
  // rótulo da faixa de ticket com o símbolo da moeda escolhida (R$, US$ ou €); o cálculo (demanda.js) não muda
  const SIMB = { BRL: 'R$', USD: 'US$', EUR: '€' };
  function fxTxt(f, moeda) {
    const x = T('fx')[f] || '', s = SIMB[moeda] || 'US$';
    if (s === 'US$') return x;
    return idioma() === 'ar' ? s + ' ' + x.replace(/\s*دولار/, '') : x.replace('US$', s);
  }
  const dmData = d => { try { return new Date(d).toLocaleDateString(idioma() === 'pt' ? 'pt-BR' : idioma()); } catch (_) { return ''; } };
  function htmlPainel(sb, erro) {
    const D = window.DEMANDA, p = S.p || {};
    const paises = D.PAISES.map(x => [x.id, nomePais(x.id)]);
    const fx = D.FAIXAS.map(f => [f, fxTxt(f, 'BRL')]), ob = D.OBJETIVOS.map(o => [o, T('ob')[o]]), tp = D.TIPOS.map(v => [v, nomeTipo(v)]), mo = D.MOEDAS.map(m => [m, m]);
    const dm = S.dm.length ? `<ul class="an-lista">${S.dm.map(d => `<li class="an-item"><div class="an-item-topo"><span class="an-cod">${esc(dmData(d.criadoEm))}</span>${d.corredor ? `<em class="an-st md-corr">${esc(T('corr'))}</em>` : ''}</div>
        <b class="an-item-t">${esc(nomePais(d.destino))} · ${esc(nomeTipo(d.tipo))} · ${esc(fxTxt(d.faixa, d.moeda))}</b>
        <span class="an-item-s">${[d.referencia, d.objetivo && T('ob')[d.objetivo], d.origem && nomePais(d.origem)].filter(Boolean).map(esc).join(' · ')}</span></li>`).join('')}</ul>` : `<p class="j-txt">${esc(T('nenhuma'))}</p>`;
    const ind = linkInd();
    return `${sb}<div class="pc-topo"><span>${esc(T('ola'))}, <b>${esc(p.nome || '')}</b>${p.empresa ? ' · ' + esc(p.empresa) : ''}</span><button type="button" class="j-link" data-pcp="sair">${esc(T('sair'))}</button></div>
      <p class="j-txt pc-sigilo">${esc(T('sigilo'))}</p>
      <h3 class="int-tit">${esc(T('dmT'))}</h3>
      <form class="j-form an-form" id="pcDm" novalidate>
        ${sel('dest', 'dest', paises, '')}${sel('tipo', 'tipo', tp, '')}${sel('faixa', 'faixa', fx, '')}${sel('moeda', 'moeda', mo, 'USD'.length ? 'BRL' : '')}
        ${sel('obj', 'obj', ob, '')}${sel('mora', 'mora', paises, '')}
        <label class="pc-larga"><span>${esc(T('refc'))}</span><input id="pc_refc" type="text" maxlength="40"></label>
        ${erro}${S.aviso ? `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(S.aviso)}</span></div>` : ''}
        <button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T('registrar'))}</button></form>
      <h3 class="int-tit">${esc(T('minhas'))}</h3>${dm}
      <h3 class="int-tit">${esc(T('indT'))}</h3><p class="j-txt">${esc(T('indTxt'))}</p>
      <div class="pc-link"><code>${esc(ind)}</code><button type="button" class="j-nav" data-pcp="copiar">${esc(T('copiar'))}</button></div>
      <p class="an-item-s">${Number(p.indicados || 0)} ${esc(T('indN'))}</p><p class="j-txt">${esc(T('comis'))}</p>`;
  }
  function ligarPainel(c) {
    c.querySelector('[data-pcp="sair"]').onclick = () => { guardarTk(''); S.modo = 'login'; S.p = null; S.erro = ''; S.aviso = ''; desenhar(); };
    c.querySelector('[data-pcp="copiar"]').onclick = async e => { try { await navigator.clipboard.writeText(linkInd()); e.target.textContent = T('copiado'); } catch (_) { /* sem permissão */ } };
    const mo = document.getElementById('pc_moeda');
    if (mo) mo.onchange = () => { const fa = document.getElementById('pc_faixa'); if (fa) [...fa.options].forEach(o => { if (o.value) o.textContent = fxTxt(o.value, mo.value); }); };
    document.getElementById('pcDm').onsubmit = ev => { ev.preventDefault(); registrarDemanda(); };
  }
  async function registrarDemanda() {
    const g = id => (document.getElementById('pc_' + id) || {}).value || '';
    const d = { destino: g('dest'), tipo: g('tipo'), faixa: g('faixa'), moeda: g('moeda') || 'BRL', objetivo: g('obj'), origem: g('mora'), referencia: g('refc') };
    S.ocupado = true; S.erro = ''; S.aviso = '';
    try {
      const v = DEMANDA.limpar({ ...d, nome: '', contato: 'parceiro@demo.invalid', aceite: true }, c => !!c);
      if (v.erro) throw { mensagem: v.erro };
      if (online()) { await api('POST', '/api/parceiros/demandas', d, true); S.dm = (await api('GET', '/api/parceiros/demandas', null, true)).demandas; }
      else { const l = demoLer(); l.push({ ...d, corredor: !DEMANDA.habilitado(d.destino, DEMANDA.HABILITADOS), criadoEm: new Date().toISOString() }); demoGravar(l); S.dm = l.slice().reverse(); }
      S.aviso = T('regOk');
    } catch (e) { S.erro = (e && e.mensagem) || T('rede'); if (e && e.status === 401) { guardarTk(''); S.modo = 'login'; } }
    S.ocupado = false; desenhar();
  }

  // ---------- painel do comitê: aba "Leads B2B2C & Family Offices" ----------
  const PT = {
    pt: { cons:'Consentimento', cNao:'Pendente', cVia:{ formulario:'Formulário do site', formulario_origem:'Formulário de origem (LinkedIn)', confirmado_comite:'Confirmado pelo comitê' }, cConf:'Confirmar consentimento', cNota:'Como o consentimento foi obtido? (ex.: e-mail de 03/12 autorizando)', cSalvar:'Salvar', cBloq:'Sem consentimento registrado: não contatar até confirmar.', naoC:'Não contatar', marcarN:'Marcar como não contatar', reativar:'Reativar contato', cVer:'versão', imp:'Importar planilha (CSV)', impNota:'Leads do LinkedIn Ads, Apollo ou outra planilha. Colunas reconhecidas: nome (ou nome e sobrenome), e-mail, telefone, empresa, cargo e país. E-mails que já existem são ignorados.', impOri:'Origem da planilha', impIni:'Escolher arquivo e importar', impRes:'Importação concluída', impN:'importados', impJa:'já existiam', impIg:'ignorados (sem nome ou e-mail válido)', impErro:'Não foi possível ler a planilha.', impLocal:'Na demonstração os leads ficam só neste navegador.', oLin:'LinkedIn Ads', oApo:'Apollo / Sales Navigator', oOut:'Outra planilha', conv: 'Gerar convite', convR: 'Gerar novo convite', st: { novo: 'Novo', convidado: 'Convidado', ativo: 'Ativo' }, stL: 'Status', link: 'Link de ativação (válido por 7 dias)', enviado: 'E-mail enviado ao parceiro.', semMail: 'E-mail não configurado: copie o link e envie ao parceiro.', copia: 'Copiar link', copiado: 'Copiado', erroC: 'Não foi possível gerar o convite.', ind: 'indicados', via: 'Indicado por', tit: 'Leads B2B2C & Family Offices', nota: 'Parceiros institucionais que se cadastraram. O perfil é classificado automaticamente por regras (cargo e empresa); o comitê pode conferir e dar retorno.', todos: 'Todos', vazio: 'Ainda sem leads.', corp: 'E-mail corporativo', pessoal: 'E-mail pessoal', sb: 'Sandbox · Dados simulados', ori: 'Origem',
      perfil: { family_office: 'Family Office', advogado: 'Advogado', contador: 'Contador', consultor: 'Consultor / Wealth Advisor', outro: 'A classificar' }, origem: { guia_fiscal: 'Guia Fiscal (isca)', site: 'Site (parceiro)', linkedin_ads: 'LinkedIn Ads', apollo: 'Apollo / Sales Navigator', camara: 'Câmara de comércio', indicacao: 'Indicação', outro: 'Outra' } },
    en: { cons:'Consent', cNao:'Pending', cVia:{ formulario:'Website form', formulario_origem:'Source form (LinkedIn)', confirmado_comite:'Confirmed by the committee' }, cConf:'Confirm consent', cNota:'How was consent obtained? (e.g. e-mail of 03/12 authorising)', cSalvar:'Save', cBloq:'No consent on record: do not contact until confirmed.', naoC:'Do not contact', marcarN:'Mark as do not contact', reativar:'Reactivate contact', cVer:'version', imp:'Import spreadsheet (CSV)', impNota:'Leads from LinkedIn Ads, Apollo or another spreadsheet. Recognised columns: name (or first and last name), e-mail, phone, company, job title and country. E-mails that already exist are skipped.', impOri:'Spreadsheet source', impIni:'Choose file and import', impRes:'Import finished', impN:'imported', impJa:'already existed', impIg:'skipped (no name or valid e-mail)', impErro:'Could not read the spreadsheet.', impLocal:'In the demo, leads stay only in this browser.', oLin:'LinkedIn Ads', oApo:'Apollo / Sales Navigator', oOut:'Other spreadsheet', conv: 'Generate invite', convR: 'Generate new invite', st: { novo: 'New', convidado: 'Invited', ativo: 'Active' }, stL: 'Status', link: 'Activation link (valid for 7 days)', enviado: 'E-mail sent to the partner.', semMail: 'E-mail not configured: copy the link and send it to the partner.', copia: 'Copy link', copiado: 'Copied', erroC: 'Could not generate the invitation.', ind: 'referrals', via: 'Referred by', tit: 'B2B2C & Family Office leads', nota: 'Institutional partners who registered. The profile is classified automatically by rules (job title and company); the committee can review and follow up.', todos: 'All', vazio: 'No leads yet.', corp: 'Corporate e-mail', pessoal: 'Personal e-mail', sb: 'Sandbox · Simulated data', ori: 'Source',
      perfil: { family_office: 'Family Office', advogado: 'Lawyer', contador: 'Accountant', consultor: 'Consultant / Wealth Advisor', outro: 'To classify' }, origem: { guia_fiscal: 'Tax Guide (lead magnet)', site: 'Website (partner)', linkedin_ads: 'LinkedIn Ads', apollo: 'Apollo / Sales Navigator', camara: 'Chamber of commerce', indicacao: 'Referral', outro: 'Other' } },
    es: { cons:'Consentimiento', cNao:'Pendiente', cVia:{ formulario:'Formulario del sitio', formulario_origem:'Formulario de origen (LinkedIn)', confirmado_comite:'Confirmado por el comité' }, cConf:'Confirmar consentimiento', cNota:'¿Cómo se obtuvo el consentimiento? (ej.: correo del 03/12 autorizando)', cSalvar:'Guardar', cBloq:'Sin consentimiento registrado: no contactar hasta confirmar.', naoC:'No contactar', marcarN:'Marcar como no contactar', reativar:'Reactivar contacto', cVer:'versión', imp:'Importar planilla (CSV)', impNota:'Leads de LinkedIn Ads, Apollo u otra planilla. Columnas reconocidas: nombre (o nombre y apellido), correo, teléfono, empresa, cargo y país. Los correos que ya existen se omiten.', impOri:'Origen de la planilla', impIni:'Elegir archivo e importar', impRes:'Importación concluida', impN:'importados', impJa:'ya existían', impIg:'omitidos (sin nombre o correo válido)', impErro:'No se pudo leer la planilla.', impLocal:'En la demostración los leads quedan solo en este navegador.', oLin:'LinkedIn Ads', oApo:'Apollo / Sales Navigator', oOut:'Otra planilla', conv: 'Generar invitación', convR: 'Generar nueva invitación', st: { novo: 'Nuevo', convidado: 'Invitado', ativo: 'Activo' }, stL: 'Estado', link: 'Enlace de activación (válido por 7 días)', enviado: 'Correo enviado al socio.', semMail: 'Correo no configurado: copie el enlace y envíelo al socio.', copia: 'Copiar enlace', copiado: 'Copiado', erroC: 'No se pudo generar la invitación.', ind: 'referidos', via: 'Referido por', tit: 'Leads B2B2C y Family Offices', nota: 'Socios institucionales que se registraron. El perfil se clasifica automáticamente por reglas (cargo y empresa); el comité puede revisar y responder.', todos: 'Todos', vazio: 'Aún sin leads.', corp: 'Correo corporativo', pessoal: 'Correo personal', sb: 'Sandbox · Datos simulados', ori: 'Origen',
      perfil: { family_office: 'Family Office', advogado: 'Abogado', contador: 'Contador', consultor: 'Consultor / Wealth Advisor', outro: 'Por clasificar' }, origem: { guia_fiscal: 'Guía Fiscal (cebo)', site: 'Sitio (socio)', linkedin_ads: 'LinkedIn Ads', apollo: 'Apollo / Sales Navigator', camara: 'Cámara de comercio', indicacao: 'Referido', outro: 'Otra' } },
    ar: { cons:'الموافقة', cNao:'قيد الانتظار', cVia:{ formulario:'نموذج الموقع', formulario_origem:'نموذج المصدر (LinkedIn)', confirmado_comite:'أكدتها اللجنة' }, cConf:'تأكيد الموافقة', cNota:'كيف تم الحصول على الموافقة؟ (مثال: بريد 03/12 يأذن بذلك)', cSalvar:'حفظ', cBloq:'لا توجد موافقة مسجلة: لا تتواصل قبل التأكيد.', naoC:'عدم التواصل', marcarN:'وضع علامة عدم التواصل', reativar:'إعادة تفعيل التواصل', cVer:'الإصدار', imp:'استيراد جدول (CSV)', impNota:'عملاء من LinkedIn Ads أو Apollo أو جدول آخر. الأعمدة المعترف بها: الاسم (أو الاسم الأول والأخير) والبريد والهاتف والشركة والمسمى الوظيفي والدولة. تُتجاهل رسائل البريد الموجودة مسبقًا.', impOri:'مصدر الجدول', impIni:'اختيار الملف والاستيراد', impRes:'اكتمل الاستيراد', impN:'تم استيراده', impJa:'موجود مسبقًا', impIg:'تم تجاهله (بلا اسم أو بريد صالح)', impErro:'تعذّرت قراءة الجدول.', impLocal:'في النسخة التجريبية تبقى العملاء في هذا المتصفح فقط.', oLin:'LinkedIn Ads', oApo:'Apollo / Sales Navigator', oOut:'جدول آخر', conv: 'إنشاء دعوة', convR: 'إنشاء دعوة جديدة', st: { novo: 'جديد', convidado: 'مدعو', ativo: 'نشط' }, stL: 'الحالة', link: 'رابط التفعيل (صالح لمدة 7 أيام)', enviado: 'تم إرسال البريد إلى الشريك.', semMail: 'البريد غير مُفعَّل: انسخ الرابط وأرسله إلى الشريك.', copia: 'نسخ الرابط', copiado: 'تم النسخ', erroC: 'تعذّر إنشاء الدعوة.', ind: 'إحالات', via: 'بإحالة من', tit: 'عملاء B2B2C والمكاتب العائلية', nota: 'الشركاء المؤسسيون الذين سجّلوا. يُصنَّف الملف تلقائيًا بالقواعد (المسمى الوظيفي والشركة)، ويمكن للجنة المراجعة والمتابعة.', todos: 'الكل', vazio: 'لا عملاء بعد.', corp: 'بريد العمل', pessoal: 'بريد شخصي', sb: 'بيئة تجريبية · بيانات محاكاة', ori: 'المصدر',
      perfil: { family_office: 'مكتب عائلي', advogado: 'محامٍ', contador: 'محاسب', consultor: 'مستشار / مستشار ثروات', outro: 'قيد التصنيف' }, origem: { guia_fiscal: 'الدليل الضريبي', site: 'الموقع (شريك)', linkedin_ads: 'إعلانات لينكدإن', apollo: 'Apollo / Sales Navigator', camara: 'غرفة التجارة', indicacao: 'إحالة', outro: 'أخرى' } }
  };
  const dataCurta = d => { try { return new Date(d).toLocaleDateString(idioma() === 'pt' ? 'pt-BR' : idioma()); } catch (_) { return ''; } };
  // aba vazia (ainda sem leads reais): mostra exemplos fictícios, funil de exemplo e atalho para a Originação IA — tudo marcado como DEMONSTRAÇÃO
  const DEMO = {
    pt: { av: 'DEMONSTRAÇÃO · exemplos fictícios. Somem assim que houver leads reais.', fun: 'Funil de originação (exemplo)', et: { mapeado: 'Mapeado', dossie: 'Dossiê preparado', contato: 'Em contato', ativo: 'Parceiro ativo' }, ia: 'Abrir Originação IA (mapear novos parceiros)' },
    en: { av: 'DEMO · fictitious examples. They disappear as soon as there are real leads.', fun: 'Origination funnel (example)', et: { mapeado: 'Mapped', dossie: 'Dossier prepared', contato: 'In contact', ativo: 'Active partner' }, ia: 'Open AI Origination (map new partners)' },
    es: { av: 'DEMOSTRACIÓN · ejemplos ficticios. Desaparecen cuando haya leads reales.', fun: 'Embudo de originación (ejemplo)', et: { mapeado: 'Mapeado', dossie: 'Dossier preparado', contato: 'En contacto', ativo: 'Socio activo' }, ia: 'Abrir Originación IA (mapear nuevos socios)' },
    ar: { av: 'عرض تجريبي · أمثلة وهمية. تختفي عند وجود عملاء محتملين حقيقيين.', fun: 'قمع الاستقطاب (مثال)', et: { mapeado: 'تم الرصد', dossie: 'ملف جاهز', contato: 'قيد التواصل', ativo: 'شريك نشط' }, ia: 'فتح الاستقطاب بالذكاء الاصطناعي (رصد شركاء جدد)' }
  };
  function html(itens, idi, S) {
    const I = PT[idi] || PT.pt, f = (S && S.pfiltro) || '', cont = {};
    const ehDemo = !(itens && itens.length); if (ehDemo) itens = P.AMOSTRA; const D = DEMO[idi] || DEMO.pt;
    (itens || []).forEach(p => { cont[p.perfil] = (cont[p.perfil] || 0) + 1; });
    const filtros = `<div class="pc-filtros" role="group">${['', ...P.PERFIS].map(k => `<button type="button" data-pfiltro="${k}" class="${f === k ? 'ativo' : ''}">${esc(k ? I.perfil[k] : I.todos)} <i>${k ? (cont[k] || 0) : (itens || []).length}</i></button>`).join('')}</div>`;
    const vis = (itens || []).filter(p => !f || p.perfil === f);
    const lis = vis.length ? `<ul class="an-lista">${vis.map(p => `<li class="an-item"><div class="an-item-topo"><span class="an-cod">${esc(p.id)} · ${esc(dataCurta(p.criadoEm))}</span><em class="an-st pc-${esc(p.perfil)}">${esc(I.perfil[p.perfil] || p.perfil)}</em></div>
        <b class="an-item-t">${esc(p.nome)} · ${esc(p.cargo)}</b>
        <span class="an-item-s">${esc(p.empresa)} · ${esc(p.pais)}</span>${p.trilha && P.trilhaDe(p.trilha) ? `<span class="an-item-s">${esc((TRU[idi] || TRU.pt).trilha)}: <b>${esc(lg(P.trilhaDe(p.trilha).nome))}</b></span>` : ''}
        <span class="an-item-s">${esc(p.email)}${p.telefone ? ' · ' + esc(p.telefone) : ''} · ${esc(p.corporativo ? I.corp : I.pessoal)}</span>
        <span class="an-item-s">${esc(I.stL)}: <b>${esc(I.st[p.status || 'novo'] || p.status)}</b>${p.indicados ? ' · ' + p.indicados + ' ' + esc(I.ind) : ''}${p.indicadoPor ? ' · ' + esc(I.via) + ' ' + esc(p.indicadoPor) : ''}</span>
        <span class="an-item-s">${esc(I.ori)}: ${esc(I.origem[p.origem] || p.origem)}${p.sandbox ? ' · ' + esc(I.sb) : ''}</span>${p.sandbox ? '' : `<span class="an-item-s">${esc(I.cons)}: <b>${p.consentimento ? esc(I.cVia[p.consentimento.via] || p.consentimento.via) + (p.consentimento.versao ? ' · ' + esc(I.cVer) + ' ' + esc(p.consentimento.versao) : '') + (p.consentimento.nota ? ' · ' + esc(p.consentimento.nota) : '') : esc(I.cNao)}</b>${p.naoContatar ? ` · <em class="an-st pc-nc">${esc(I.naoC)}</em>` : ''}</span>`}${p.sandbox || !online() ? '' : `<div class="pc-conv" data-pcid="${esc(p.id)}">${p.naoContatar || !p.consentimento ? `<p class="sb-nota">${esc(p.naoContatar ? I.naoC : I.cBloq)}</p>` : `<button type="button" class="j-nav" data-pconvite="${esc(p.id)}">${esc(p.status === 'novo' || !p.status ? I.conv : I.convR)}</button> `}${!p.consentimento ? `<button type="button" class="j-nav" data-pconsent="${esc(p.id)}">${esc(I.cConf)}</button> ` : ''}<button type="button" class="j-link" data-pnc="${esc(p.id)}" data-pncv="${p.naoContatar ? '0' : '1'}">${esc(p.naoContatar ? I.reativar : I.marcarN)}</button></div>`}</li>`).join('')}</ul>` : `<p class="j-txt">${esc(I.vazio)}</p>`;
    const imp = `<details class="pc-imp"><summary>${esc(I.imp)}</summary><p class="j-txt">${esc(I.impNota)}</p>${online() ? '' : `<p class="sb-nota">${esc(I.impLocal)}</p>`}
      <label><span>${esc(I.impOri)}</span><select id="pcImpOri"><option value="linkedin_ads">${esc(I.oLin)}</option><option value="apollo">${esc(I.oApo)}</option><option value="outro">${esc(I.oOut)}</option></select></label>
      <input type="file" id="pcImpArq" accept=".csv,text/csv,text/plain" hidden><button type="button" class="j-nav" id="pcImpBtn">${esc(I.impIni)}</button><div id="pcImpRes" class="pc-conv"></div></details>`;
    let topo = '';
    if (ehDemo) {
      const n = {}; itens.forEach(p => { n[p.etapa] = (n[p.etapa] || 0) + 1; });
      topo = `<p class="ao-aviso"><b>${esc(D.av)}</b></p><div class="pc-funil" aria-label="${esc(D.fun)}"><b class="pc-funil-t">${esc(D.fun)}</b>${['mapeado', 'dossie', 'contato', 'ativo'].map(k => `<span class="pc-etapa"><i>${n[k] || 0}</i>${esc(D.et[k])}</span>`).join('')}</div><button type="button" class="j-nav pc-ia" data-pc-ia>${esc(D.ia)}</button>`;
    }
    const exp = `<button type="button" class="j-nav" data-pc-csv>${esc(((TRU[idi] || TRU.pt)).exp)}</button>`;
    return `<h3 class="int-tit">${esc(I.tit)}</h3><p class="j-txt">${esc(I.nota)}</p>${topo}${imp}${exp}${filtros}${lis}`;
  }
  // botão "Gerar convite" (aba do comitê): usa a sessão do comitê (WinAPI.req)
  function ligar(corpo, idi, recarregar) {
    const I = PT[idi] || PT.pt;
    const arq = corpo.querySelector('#pcImpArq'), btn = corpo.querySelector('#pcImpBtn');
    if (arq && btn) {
      btn.onclick = () => arq.click();
      arq.onchange = async () => {
        const res = corpo.querySelector('#pcImpRes'), f = arq.files && arq.files[0]; if (!f) return;
        const origem = corpo.querySelector('#pcImpOri').value;
        try {
          const linhas = P.lerCsv(await f.text());
          if (!linhas.length) throw new Error('vazio');
          let r;
          if (online()) r = await WinAPI.req('POST', '/api/governanca/parceiros/importar', { origem, linhas });
          else {
            r = { importados: 0, jaExistiam: 0, ignorados: 0 }; const l = locais();
            linhas.forEach(x => { const v = P.importar(x, origem); if (v.erro) r.ignorados++; else if ([...l, ...P.AMOSTRA].some(p => p.email === v.parceiro.email)) r.jaExistiam++; else { l.push({ ...v.parceiro, id: 'P-' + String(200 + l.length + 1), status: 'novo', criadoEm: new Date().toISOString() }); r.importados++; } });
            try { localStorage.setItem(CHAVE, JSON.stringify(l)); } catch (_) {}
          }
          res.innerHTML = `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span><b>${esc(I.impRes)}</b> ${r.importados} ${esc(I.impN)} · ${r.jaExistiam} ${esc(I.impJa)} · ${r.ignorados} ${esc(I.impIg)}</span></div>`;
          if (r.importados && recarregar) setTimeout(recarregar, 2200);
        } catch (e) { res.innerHTML = `<p class="j-erro an-erro">${esc((e && e.mensagem) || I.impErro)}</p>`; }
        arq.value = '';
      };
    }
    corpo.querySelectorAll('[data-pc-csv]').forEach(b => b.onclick = async () => {
      try {
        const itens = online() ? (await WinAPI.req('GET', '/api/governanca/parceiros')).parceiros : locais();
        if (!(itens || []).length) { b.textContent = (TRU[idi] || TRU.pt).nenhum; return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csvTrilhas(itens)], { type: 'text/csv;charset=utf-8' })); a.download = 'parcerias-winvestor.csv'; document.body.appendChild(a); a.click(); a.remove();
      } catch (_) { b.textContent = (TRU[idi] || TRU.pt).nenhum; }
    });
    corpo.querySelectorAll('[data-pc-ia]').forEach(b => b.onclick = () => { if (window.Governanca && Governanca.fechar) Governanca.fechar(); setTimeout(() => { window.AdminOrigem && AdminOrigem.abrir(); }, 150); });
    corpo.querySelectorAll('[data-pnc]').forEach(b => b.onclick = async () => {
      try { await WinAPI.req('POST', '/api/governanca/parceiros/' + encodeURIComponent(b.dataset.pnc) + '/nao-contatar', { valor: b.dataset.pncv === '1' }); if (recarregar) recarregar(); } catch (_) {}
    });
    corpo.querySelectorAll('[data-pconsent]').forEach(b => b.onclick = () => {
      const box = b.closest('.pc-conv'); if (box.querySelector('.pc-cform')) return;
      box.insertAdjacentHTML('beforeend', `<div class="pc-cform"><input type="text" maxlength="300" placeholder="${esc(I.cNota)}"><button type="button" class="j-nav">${esc(I.cSalvar)}</button></div>`);
      const f = box.querySelector('.pc-cform'); f.querySelector('input').focus();
      f.querySelector('button').onclick = async () => {
        try { await WinAPI.req('POST', '/api/governanca/parceiros/' + encodeURIComponent(b.dataset.pconsent) + '/consentimento', { nota: f.querySelector('input').value }); if (recarregar) recarregar(); }
        catch (e) { f.insertAdjacentHTML('beforeend', `<p class="j-erro an-erro">${esc((e && e.mensagem) || I.erroC)}</p>`); }
      };
    });
    corpo.querySelectorAll('[data-pconvite]').forEach(b => b.onclick = async () => {
      const box = b.closest('.pc-conv'); b.disabled = true;
      try {
        const r = await WinAPI.req('POST', '/api/governanca/parceiros/' + encodeURIComponent(b.dataset.pconvite) + '/convite', { idioma: idi });
        box.innerHTML = `<p class="j-txt">${esc(r.enviado ? I.enviado : I.semMail)}</p><p class="an-item-s">${esc(I.link)}</p><div class="pc-link"><code>${esc(r.link)}</code><button type="button" class="j-nav">${esc(I.copia)}</button></div>`;
        box.querySelector('button').onclick = async e => { try { await navigator.clipboard.writeText(r.link); e.target.textContent = I.copiado; } catch (_) {} };
      } catch (e) { b.disabled = false; box.insertAdjacentHTML('beforeend', `<p class="j-erro an-erro">${esc((e && e.mensagem) || I.erroC)}</p>`); }
    });
  }
  window.ParceirosPainel = { html, ligar };

  // convites e links: ?parceiro=TOKEN abre a ativação; ?ref=CODE guarda a indicação e abre o cadastro
  function iniciar() {
    let q; try { q = new URLSearchParams(location.search); } catch (_) { return; }
    const tk = q.get('parceiro') || '', ref = (q.get('ref') || '').toUpperCase();
    if (ref && /^[A-F0-9]{6,12}$/.test(ref)) { try { localStorage.setItem(RK, ref); } catch (_) {} setTimeout(() => abrir('form'), 700); }
    if (q.get('guia')) setTimeout(() => abrir('isca'), 700);
    if (/^[a-f0-9]{64}$/.test(tk)) setTimeout(() => abrir('ativar', tk), 700);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-parceiro],[data-isca]'); if (b) { e.preventDefault(); abrir(b.hasAttribute('data-isca') ? 'isca' : undefined); } });
  window.Parceiros = { abrir, abrirTrilha, fechar, registrar, lista, total: () => lista().length };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

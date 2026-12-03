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
    pt: { area: 'Programa B2B2C Partner', t: 'Seja um Parceiro Institucional', sub: 'Advogados, Contadores, Wealth Advisors e Family Offices', intro: 'Registre as demandas dos seus clientes com sigilo profissional e participe da originação. Preencha o cadastro e nossa equipe retorna em breve.',
      nome: 'Nome completo', email: 'E-mail corporativo', tel: 'Telefone / WhatsApp com DDI (opcional)', emp: 'Escritório ou empresa', cargo: 'Cargo', pais: 'País onde atua', lgpd: 'Autorizo a Winvestor.Global a entrar em contato e tratar estes dados para o programa de parceiros (LGPD/GDPR).',
      enviar: 'Enviar cadastro', env: 'Enviando…', ok: 'Cadastro recebido', okTxt: 'Obrigado! Nossa equipe vai entrar em contato pelo e-mail informado.', fechar: 'Fechar', sb: 'Sandbox · Dados simulados', sbNota: 'Na demonstração o cadastro fica só neste navegador.', rede: 'Não foi possível enviar agora. Tente de novo.' },
    en: { area: 'B2B2C Partner Program', t: 'Become an Institutional Partner', sub: 'Lawyers, Accountants, Wealth Advisors and Family Offices', intro: 'Register your clients’ demands with professional confidentiality and take part in origination. Fill in the form and our team will get back to you soon.',
      nome: 'Full name', email: 'Corporate e-mail', tel: 'Phone / WhatsApp with country code (optional)', emp: 'Firm or company', cargo: 'Job title', pais: 'Country where you operate', lgpd: 'I authorize Winvestor.Global to contact me and process this data for the partner program (LGPD/GDPR).',
      enviar: 'Submit', env: 'Sending…', ok: 'Registration received', okTxt: 'Thank you! Our team will contact you at the e-mail provided.', fechar: 'Close', sb: 'Sandbox · Simulated data', sbNota: 'In the demo the registration stays in this browser only.', rede: 'Could not send right now. Please try again.' },
    es: { area: 'Programa B2B2C Partner', t: 'Sea un Socio Institucional', sub: 'Abogados, Contadores, Wealth Advisors y Family Offices', intro: 'Registre las demandas de sus clientes con secreto profesional y participe en la originación. Complete el registro y nuestro equipo le responderá pronto.',
      nome: 'Nombre completo', email: 'Correo corporativo', tel: 'Teléfono / WhatsApp con código de país (opcional)', emp: 'Despacho o empresa', cargo: 'Cargo', pais: 'País donde opera', lgpd: 'Autorizo a Winvestor.Global a contactarme y tratar estos datos para el programa de socios (LGPD/GDPR).',
      enviar: 'Enviar registro', env: 'Enviando…', ok: 'Registro recibido', okTxt: '¡Gracias! Nuestro equipo se pondrá en contacto por el correo informado.', fechar: 'Cerrar', sb: 'Sandbox · Datos simulados', sbNota: 'En la demostración el registro queda solo en este navegador.', rede: 'No fue posible enviar ahora. Inténtelo de nuevo.' },
    ar: { area: 'برنامج الشركاء B2B2C', t: 'كن شريكًا مؤسسيًا', sub: 'المحامون والمحاسبون ومستشارو الثروات والمكاتب العائلية', intro: 'سجّل طلبات عملائك بسرية مهنية وشارك في التوليد. املأ النموذج وسيتواصل معك فريقنا قريبًا.',
      nome: 'الاسم الكامل', email: 'البريد الإلكتروني للعمل', tel: 'الهاتف / واتساب مع رمز الدولة (اختياري)', emp: 'المكتب أو الشركة', cargo: 'المسمى الوظيفي', pais: 'بلد العمل', lgpd: 'أفوّض Winvestor.Global بالتواصل معي ومعالجة هذه البيانات لبرنامج الشركاء (LGPD/GDPR).',
      enviar: 'إرسال', env: 'جارٍ الإرسال…', ok: 'تم استلام التسجيل', okTxt: 'شكرًا لك! سيتواصل معك فريقنا عبر البريد المُدخل.', fechar: 'إغلاق', sb: 'بيئة تجريبية · بيانات محاكاة', sbNota: 'في العرض التجريبي يبقى التسجيل في هذا المتصفح فقط.', rede: 'تعذّر الإرسال الآن. حاول مرة أخرى.' }
  };
  const idioma = () => (window.WinVitrine && WinVitrine.idioma) || (function () { try { return localStorage.getItem('wg-idioma') || 'pt'; } catch (_) { return 'pt'; } })();
  const T = k => (TX[idioma()] || TX.pt)[k] || TX.pt[k];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const online = () => !!(window.WinAPI && WinAPI.online);
  const locais = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch (_) { return []; } };
  // lista para o painel do comitê no modo demonstração: cadastros feitos neste navegador + amostra Sandbox
  const lista = () => [...locais().slice().reverse(), ...P.AMOSTRA];
  async function registrar(d) {
    const v = P.limpar(d, { telefone: V && V.telefone });
    if (v.erro) throw { mensagem: v.erro };
    if (online()) return (await WinAPI.req('POST', '/api/parceiros', d)).parceiro;
    const l = locais(); const i = l.findIndex(p => p.email === v.parceiro.email);
    const reg = { ...v.parceiro, id: i >= 0 ? l[i].id : 'P-' + String(200 + l.length + 1), criadoEm: new Date().toISOString() };
    if (i >= 0) l[i] = reg; else l.push(reg);
    try { localStorage.setItem(CHAVE, JSON.stringify(l)); } catch (_) { /* segue só nesta sessão */ }
    return { perfil: v.parceiro.perfil };
  }

  let S = { f: {}, erro: '', ocupado: false, feito: false, foco: null };
  function garantir() {
    if (document.getElementById('pcOverlay')) return;
    const ov = document.createElement('div'); ov.className = 'jornada dr-ov'; ov.id = 'pcOverlay'; ov.hidden = true;
    ov.innerHTML = `<div class="jornada-caixa" role="dialog" aria-modal="true" aria-labelledby="pcTitulo">
      <header class="j-topo"><div><p class="j-imovel" id="pcArea"></p><h2 id="pcTitulo"></h2></div>
        <button type="button" class="j-fechar" id="pcFechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="j-corpo an-corpo" id="pcCorpo"></div></div>`;
    document.body.appendChild(ov);
    document.getElementById('pcFechar').addEventListener('click', fechar);
    ov.addEventListener('click', e => { if (e.target === ov) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) { e.stopPropagation(); fechar(); } }, true);
  }
  function abrir() {
    garantir();
    S = { f: {}, erro: '', ocupado: false, feito: false, foco: document.activeElement };
    desenhar();
    const ov = document.getElementById('pcOverlay'); ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const i = ov.querySelector('input'); if (i) i.focus(); }, 80);
  }
  function fechar() {
    const ov = document.getElementById('pcOverlay'); if (!ov) return;
    ov.classList.remove('aberto'); setTimeout(() => { if (!ov.classList.contains('aberto')) ov.hidden = true; }, 280);
    document.body.style.overflow = '';
    if (S.foco && S.foco.focus && document.contains(S.foco)) S.foco.focus();
  }
  const campo = (id, rot, tipo, extra) => `<label><span>${esc(T(rot))}</span><input id="pc_${id}" type="${tipo || 'text'}" value="${esc(S.f[id] || '')}" ${extra || ''}></label>`;
  function desenhar() {
    document.getElementById('pcArea').textContent = T('area');
    document.getElementById('pcTitulo').textContent = T('t');
    document.getElementById('pcFechar').setAttribute('aria-label', T('fechar'));
    const erro = S.erro ? `<p class="j-erro an-erro" role="alert">${esc(S.erro)}</p>` : '';
    const sb = online() ? '' : `<p class="selo-sb"><i></i>${esc(T('sb'))}</p><p class="sb-nota">${esc(T('sbNota'))}</p>`;
    const c = document.getElementById('pcCorpo');
    if (S.feito) {
      c.innerHTML = `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span><b>${esc(T('ok'))}</b> ${esc(T('okTxt'))}</span></div><button type="button" class="j-acao" data-pc="fechar">${esc(T('fechar'))}</button>`;
      c.querySelector('[data-pc]').onclick = fechar; return;
    }
    const paises = (window.DEMANDA ? DEMANDA.PAISES : []).map(p => `<option value="${esc(DEMANDA.nomePais(p.id, idioma()))}">`).join('');
    c.innerHTML = `${sb}<p class="pc-sub">${esc(T('sub'))}</p><p class="j-txt">${esc(T('intro'))}</p>
      <form class="j-form an-form" id="pcForm" novalidate>
        ${campo('nome', 'nome', 'text', 'autocomplete="name"')}${campo('email', 'email', 'email', 'autocomplete="email" inputmode="email"')}
        ${campo('telefone', 'tel', 'tel', 'autocomplete="tel" inputmode="tel"')}${campo('empresa', 'emp', 'text', 'autocomplete="organization"')}
        ${campo('cargo', 'cargo', 'text', 'autocomplete="organization-title"')}${campo('pais', 'pais', 'text', 'list="pcPaises"')}<datalist id="pcPaises">${paises}</datalist>
        <label class="pc-aceite"><input id="pc_aceite" type="checkbox" ${S.f.aceite ? 'checked' : ''}><span>${esc(T('lgpd'))}</span></label>
        ${erro}<button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T(S.ocupado ? 'env' : 'enviar'))}</button></form>`;
    document.getElementById('pcForm').onsubmit = e => { e.preventDefault(); enviar(); };
  }
  function ler() {
    const g = id => (document.getElementById('pc_' + id) || {}).value || '';
    S.f = { nome: g('nome'), email: g('email'), telefone: g('telefone'), empresa: g('empresa'), cargo: g('cargo'), pais: g('pais'), aceite: !!(document.getElementById('pc_aceite') || {}).checked };
  }
  async function enviar() {
    ler(); S.ocupado = true; S.erro = ''; desenhar();
    try { await registrar({ ...S.f, origem: 'site' }); S.feito = true; }
    catch (e) { S.erro = (e && e.mensagem) || T('rede'); }
    S.ocupado = false; desenhar();
  }

  // ---------- painel do comitê: aba "Leads B2B2C & Family Offices" ----------
  const PT = {
    pt: { tit: 'Leads B2B2C & Family Offices', nota: 'Parceiros institucionais que se cadastraram. O perfil é classificado automaticamente por regras (cargo e empresa); o comitê pode conferir e dar retorno.', todos: 'Todos', vazio: 'Ainda sem leads.', corp: 'E-mail corporativo', pessoal: 'E-mail pessoal', sb: 'Sandbox · Dados simulados', ori: 'Origem',
      perfil: { family_office: 'Family Office', advogado: 'Advogado', contador: 'Contador', consultor: 'Consultor / Wealth Advisor', outro: 'A classificar' }, origem: { site: 'Site (parceiro)', linkedin_ads: 'LinkedIn Ads', apollo: 'Apollo / Sales Navigator', camara: 'Câmara de comércio', indicacao: 'Indicação', outro: 'Outra' } },
    en: { tit: 'B2B2C & Family Office leads', nota: 'Institutional partners who registered. The profile is classified automatically by rules (job title and company); the committee can review and follow up.', todos: 'All', vazio: 'No leads yet.', corp: 'Corporate e-mail', pessoal: 'Personal e-mail', sb: 'Sandbox · Simulated data', ori: 'Source',
      perfil: { family_office: 'Family Office', advogado: 'Lawyer', contador: 'Accountant', consultor: 'Consultant / Wealth Advisor', outro: 'To classify' }, origem: { site: 'Website (partner)', linkedin_ads: 'LinkedIn Ads', apollo: 'Apollo / Sales Navigator', camara: 'Chamber of commerce', indicacao: 'Referral', outro: 'Other' } },
    es: { tit: 'Leads B2B2C y Family Offices', nota: 'Socios institucionales que se registraron. El perfil se clasifica automáticamente por reglas (cargo y empresa); el comité puede revisar y responder.', todos: 'Todos', vazio: 'Aún sin leads.', corp: 'Correo corporativo', pessoal: 'Correo personal', sb: 'Sandbox · Datos simulados', ori: 'Origen',
      perfil: { family_office: 'Family Office', advogado: 'Abogado', contador: 'Contador', consultor: 'Consultor / Wealth Advisor', outro: 'Por clasificar' }, origem: { site: 'Sitio (socio)', linkedin_ads: 'LinkedIn Ads', apollo: 'Apollo / Sales Navigator', camara: 'Cámara de comercio', indicacao: 'Referido', outro: 'Otra' } },
    ar: { tit: 'عملاء B2B2C والمكاتب العائلية', nota: 'الشركاء المؤسسيون الذين سجّلوا. يُصنَّف الملف تلقائيًا بالقواعد (المسمى الوظيفي والشركة)، ويمكن للجنة المراجعة والمتابعة.', todos: 'الكل', vazio: 'لا عملاء بعد.', corp: 'بريد العمل', pessoal: 'بريد شخصي', sb: 'بيئة تجريبية · بيانات محاكاة', ori: 'المصدر',
      perfil: { family_office: 'مكتب عائلي', advogado: 'محامٍ', contador: 'محاسب', consultor: 'مستشار / مستشار ثروات', outro: 'قيد التصنيف' }, origem: { site: 'الموقع (شريك)', linkedin_ads: 'إعلانات لينكدإن', apollo: 'Apollo / Sales Navigator', camara: 'غرفة التجارة', indicacao: 'إحالة', outro: 'أخرى' } }
  };
  const dataCurta = d => { try { return new Date(d).toLocaleDateString(idioma() === 'pt' ? 'pt-BR' : idioma()); } catch (_) { return ''; } };
  function html(itens, idi, S) {
    const I = PT[idi] || PT.pt, f = (S && S.pfiltro) || '', cont = {};
    (itens || []).forEach(p => { cont[p.perfil] = (cont[p.perfil] || 0) + 1; });
    const filtros = `<div class="pc-filtros" role="group">${['', ...P.PERFIS].map(k => `<button type="button" data-pfiltro="${k}" class="${f === k ? 'ativo' : ''}">${esc(k ? I.perfil[k] : I.todos)} <i>${k ? (cont[k] || 0) : (itens || []).length}</i></button>`).join('')}</div>`;
    const vis = (itens || []).filter(p => !f || p.perfil === f);
    const lis = vis.length ? `<ul class="an-lista">${vis.map(p => `<li class="an-item"><div class="an-item-topo"><span class="an-cod">${esc(p.id)} · ${esc(dataCurta(p.criadoEm))}</span><em class="an-st pc-${esc(p.perfil)}">${esc(I.perfil[p.perfil] || p.perfil)}</em></div>
        <b class="an-item-t">${esc(p.nome)} · ${esc(p.cargo)}</b>
        <span class="an-item-s">${esc(p.empresa)} · ${esc(p.pais)}</span>
        <span class="an-item-s">${esc(p.email)}${p.telefone ? ' · ' + esc(p.telefone) : ''} · ${esc(p.corporativo ? I.corp : I.pessoal)}</span>
        <span class="an-item-s">${esc(I.ori)}: ${esc(I.origem[p.origem] || p.origem)}${p.sandbox ? ' · ' + esc(I.sb) : ''}</span></li>`).join('')}</ul>` : `<p class="j-txt">${esc(I.vazio)}</p>`;
    return `<h3 class="int-tit">${esc(I.tit)}</h3><p class="j-txt">${esc(I.nota)}</p>${filtros}${lis}`;
  }
  window.ParceirosPainel = { html };
  document.addEventListener('click', e => { const b = e.target.closest('[data-parceiro]'); if (b) { e.preventDefault(); abrir(); } });
  window.Parceiros = { abrir, fechar, registrar, lista, total: () => lista().length };
})();

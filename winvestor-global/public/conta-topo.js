// =====================================================
// WINVESTOR.GLOBAL — CONTA DO USUÁRIO NO TOPO DIREITO
// (PDF "Especificação Unificada de UX, Autenticação e Arquitetura de Rotas")
//  · Visitante: ícone + "Entrar / Cadastrar" → modal com duas abas (Entrar | Criar Conta)
//  · Autenticado: iniciais + nome + seta → menu: Meu Perfil de Afinidade, Ativos Salvos / Alertas, Meus Anúncios (anunciante), Sair
//  · Cadastro rápido: nome, e-mail, telefone com DDI, país e perfil principal, senha (mín. 8)
//  · Verificação do e-mail por código/link e login Google/Apple (os botões só aparecem se o servidor tiver as chaves)
// Usa o mesmo backend do Anunciar (WinConta.backend()): API quando online, dados locais na demonstração.
// =====================================================
(function () {
  const TX = {
    pt: { phEmail:'Digite seu e-mail',phSenha:'Digite sua senha',mIrdS:'Portal do Sócio Investidor',mIrdA:'IR DESK · Administração',mIrdF:'IR DESK · Fechamento mensal',f2T:'Verificação em duas etapas',f2Txt:'Abra o aplicativo autenticador e digite o código de 6 dígitos.',f2Cod:'Código do aplicativo',f2Btn:'Confirmar',f2Cfg:'Primeiro acesso: escaneie o QR code no aplicativo autenticador (Google Authenticator, Microsoft Authenticator, Authy) ou digite a chave abaixo. Depois digite o código de 6 dígitos.',f2Chave:'Chave de configuração',f2Voltar:'Voltar',mDesk:'EXEC DESK · IA',entrar: 'Entrar / Cadastrar', areaT: 'Minha conta', abaE: 'Entrar', abaC: 'Criar Conta', email: 'E-mail', senha: 'Senha', senha8: 'Senha (mínimo de 8 caracteres)', nome: 'Nome completo', tel: 'Telefone / WhatsApp', ddi: 'País / DDI', pais: 'País', perfil: 'Perfil principal',
      pInv: 'Investidor / Comprador', pPro: 'Proprietário', pCor: 'Corretor Licenciado', pImo: 'Imobiliária / Incorporadora', btnE: 'Entrar', btnC: 'Criar conta', esqueci: 'Esqueci minha senha', ou: 'ou continue com', ver: 'Mostrar senha',
      mPerfil: 'Meu Perfil de Afinidade', mSalvos: 'Ativos Salvos / Alertas', mAnuncios: 'Meus Anúncios', mSair: 'Sair', mVerificar: 'Verificar e-mail', conta: 'Conta', fechar: 'Fechar',
      vT: 'Confirme seu e-mail', vTxt: 'Enviamos um código de 6 dígitos e um link para', vCod: 'Código', vBtn: 'Confirmar', vRe: 'Reenviar código', vDepois: 'Verificar depois', vOk: 'E-mail confirmado.', vReOk: 'Enviamos um novo código.', vErro: 'Código incorreto.', vLinkOk: 'E-mail confirmado. Obrigado!', vLinkErro: 'Link inválido ou vencido. Entre na sua conta e peça um novo código.',
      bemVindo: 'Bem-vindo(a)', nomeObr: 'Informe nome e sobrenome.', mailObr: 'Informe um e-mail válido.', telObr: 'Informe o telefone com DDI e número.', paisObr: 'Escolha o país.', perfObr: 'Escolha o perfil principal.', senhaCurta: 'A senha precisa ter pelo menos 8 caracteres.', senhaObr: 'Informe a senha.', rede: 'Não foi possível conectar. Tente de novo.', demo: 'Modo demonstração: a conta fica salva só neste navegador.', salvosVazio: 'Você ainda não salvou ativos. Use ♡ Salvar nos cards.', salvosN: 'ativos salvos', socialErro: 'Não foi possível concluir o login social.', naoVer: 'E-mail não verificado' },
    en: { phEmail:'Enter your email',phSenha:'Enter your password',mIrdS:'Investor Partner Portal',mIrdA:'IR DESK · Administration',mIrdF:'IR DESK · Monthly closing',f2T:'Two-step verification',f2Txt:'Open your authenticator app and enter the 6-digit code.',f2Cod:'App code',f2Btn:'Confirm',f2Cfg:'First access: scan the QR code with your authenticator app (Google Authenticator, Microsoft Authenticator, Authy) or type the key below. Then enter the 6-digit code.',f2Chave:'Setup key',f2Voltar:'Back',mDesk:'EXEC DESK · IA',entrar: 'Sign In / Register', areaT: 'My account', abaE: 'Sign In', abaC: 'Create Account', email: 'Email', senha: 'Password', senha8: 'Password (minimum 8 characters)', nome: 'Full name', tel: 'Phone / WhatsApp', ddi: 'Country / code', pais: 'Country', perfil: 'Main profile',
      pInv: 'Investor / Buyer', pPro: 'Owner', pCor: 'Licensed Broker', pImo: 'Real Estate Agency / Developer', btnE: 'Sign in', btnC: 'Create account', esqueci: 'Forgot my password', ou: 'or continue with', ver: 'Show password',
      mPerfil: 'My Affinity Profile', mSalvos: 'Saved Assets / Alerts', mAnuncios: 'My Listings', mSair: 'Sign out', mVerificar: 'Verify email', conta: 'Account', fechar: 'Close',
      vT: 'Confirm your email', vTxt: 'We sent a 6-digit code and a link to', vCod: 'Code', vBtn: 'Confirm', vRe: 'Resend code', vDepois: 'Verify later', vOk: 'Email confirmed.', vReOk: 'We sent a new code.', vErro: 'Incorrect code.', vLinkOk: 'Email confirmed. Thank you!', vLinkErro: 'Invalid or expired link. Sign in and request a new code.',
      bemVindo: 'Welcome', nomeObr: 'Enter first and last name.', mailObr: 'Enter a valid email.', telObr: 'Enter the phone with country code and number.', paisObr: 'Choose the country.', perfObr: 'Choose the main profile.', senhaCurta: 'The password needs at least 8 characters.', senhaObr: 'Enter the password.', rede: 'Could not connect. Try again.', demo: 'Demo mode: the account is saved only in this browser.', salvosVazio: 'You have not saved assets yet. Use ♡ Save on the cards.', salvosN: 'saved assets', socialErro: 'Could not complete the social sign-in.', naoVer: 'Email not verified' },
    es: { phEmail:'Escribe tu correo',phSenha:'Escribe tu contraseña',mIrdS:'Portal del Socio Inversor',mIrdA:'IR DESK · Administración',mIrdF:'IR DESK · Cierre mensual',f2T:'Verificación en dos pasos',f2Txt:'Abra su aplicación de autenticación e ingrese el código de 6 dígitos.',f2Cod:'Código de la aplicación',f2Btn:'Confirmar',f2Cfg:'Primer acceso: escanee el código QR con su aplicación de autenticación (Google Authenticator, Microsoft Authenticator, Authy) o escriba la clave. Luego ingrese el código de 6 dígitos.',f2Chave:'Clave de configuración',f2Voltar:'Volver',mDesk:'EXEC DESK · IA',entrar: 'Entrar / Registrarse', areaT: 'Mi cuenta', abaE: 'Entrar', abaC: 'Crear Cuenta', email: 'Correo', senha: 'Contraseña', senha8: 'Contraseña (mínimo 8 caracteres)', nome: 'Nombre completo', tel: 'Teléfono / WhatsApp', ddi: 'País / prefijo', pais: 'País', perfil: 'Perfil principal',
      pInv: 'Inversor / Comprador', pPro: 'Propietario', pCor: 'Corredor Licenciado', pImo: 'Inmobiliaria / Desarrolladora', btnE: 'Entrar', btnC: 'Crear cuenta', esqueci: 'Olvidé mi contraseña', ou: 'o continúe con', ver: 'Mostrar contraseña',
      mPerfil: 'Mi Perfil de Afinidad', mSalvos: 'Activos Guardados / Alertas', mAnuncios: 'Mis Anuncios', mSair: 'Salir', mVerificar: 'Verificar correo', conta: 'Cuenta', fechar: 'Cerrar',
      vT: 'Confirme su correo', vTxt: 'Enviamos un código de 6 dígitos y un enlace a', vCod: 'Código', vBtn: 'Confirmar', vRe: 'Reenviar código', vDepois: 'Verificar después', vOk: 'Correo confirmado.', vReOk: 'Enviamos un nuevo código.', vErro: 'Código incorrecto.', vLinkOk: '¡Correo confirmado! Gracias.', vLinkErro: 'Enlace inválido o vencido. Entre a su cuenta y pida un nuevo código.',
      bemVindo: 'Bienvenido(a)', nomeObr: 'Informe nombre y apellido.', mailObr: 'Informe un correo válido.', telObr: 'Informe el teléfono con prefijo y número.', paisObr: 'Elija el país.', perfObr: 'Elija el perfil principal.', senhaCurta: 'La contraseña necesita al menos 8 caracteres.', senhaObr: 'Informe la contraseña.', rede: 'No fue posible conectar. Intente de nuevo.', demo: 'Modo demostración: la cuenta queda guardada solo en este navegador.', salvosVazio: 'Aún no guardó activos. Use ♡ Guardar en las tarjetas.', salvosN: 'activos guardados', socialErro: 'No fue posible completar el acceso social.', naoVer: 'Correo no verificado' },
    ar: { phEmail:'أدخل بريدك الإلكتروني',phSenha:'أدخل كلمة المرور',mIrdS:'بوابة الشريك المستثمر',mIrdA:'IR DESK · الإدارة',mIrdF:'IR DESK · الإغلاق الشهري',f2T:'التحقق بخطوتين',f2Txt:'افتح تطبيق المصادقة وأدخل الرمز المكوّن من 6 أرقام.',f2Cod:'رمز التطبيق',f2Btn:'تأكيد',f2Cfg:'أول دخول: امسح رمز QR بتطبيق المصادقة (Google Authenticator أو Microsoft Authenticator أو Authy) أو اكتب المفتاح أدناه. ثم أدخل الرمز المكوّن من 6 أرقام.',f2Chave:'مفتاح الإعداد',f2Voltar:'رجوع',mDesk:'EXEC DESK · IA',entrar: 'دخول / تسجيل', areaT: 'حسابي', abaE: 'دخول', abaC: 'إنشاء حساب', email: 'البريد الإلكتروني', senha: 'كلمة المرور', senha8: 'كلمة المرور (8 أحرف على الأقل)', nome: 'الاسم الكامل', tel: 'الهاتف / واتساب', ddi: 'الدولة / الرمز', pais: 'الدولة', perfil: 'الملف الرئيسي',
      pInv: 'مستثمر / مشترٍ', pPro: 'مالك', pCor: 'وسيط مرخّص', pImo: 'وكالة عقارية / مطوّر', btnE: 'دخول', btnC: 'إنشاء حساب', esqueci: 'نسيت كلمة المرور', ou: 'أو تابع باستخدام', ver: 'إظهار كلمة المرور',
      mPerfil: 'ملف التقارب الخاص بي', mSalvos: 'الأصول المحفوظة / التنبيهات', mAnuncios: 'إعلاناتي', mSair: 'خروج', mVerificar: 'تأكيد البريد', conta: 'الحساب', fechar: 'إغلاق',
      vT: 'أكّد بريدك الإلكتروني', vTxt: 'أرسلنا رمزًا من 6 أرقام ورابطًا إلى', vCod: 'الرمز', vBtn: 'تأكيد', vRe: 'إعادة إرسال الرمز', vDepois: 'التأكيد لاحقًا', vOk: 'تم تأكيد البريد.', vReOk: 'أرسلنا رمزًا جديدًا.', vErro: 'الرمز غير صحيح.', vLinkOk: 'تم تأكيد البريد. شكرًا!', vLinkErro: 'الرابط غير صالح أو منتهي. سجّل الدخول واطلب رمزًا جديدًا.',
      bemVindo: 'مرحبًا', nomeObr: 'أدخل الاسم الأول والأخير.', mailObr: 'أدخل بريدًا إلكترونيًا صالحًا.', telObr: 'أدخل الهاتف مع رمز الدولة والرقم.', paisObr: 'اختر الدولة.', perfObr: 'اختر الملف الرئيسي.', senhaCurta: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.', senhaObr: 'أدخل كلمة المرور.', rede: 'تعذّر الاتصال. حاول مرة أخرى.', demo: 'وضع تجريبي: يُحفظ الحساب في هذا المتصفح فقط.', salvosVazio: 'لم تحفظ أصولًا بعد. استخدم ♡ حفظ في البطاقات.', salvosN: 'أصول محفوظة', socialErro: 'تعذّر إكمال الدخول الاجتماعي.', naoVer: 'البريد غير مؤكد' }
  };
  const idioma = () => { const l = (document.documentElement.lang || 'pt').slice(0, 2); return TX[l] ? l : 'pt'; };
  const T = k => (TX[idioma()] || TX.pt)[k] || TX.pt[k] || k;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = id => document.getElementById(id);
  const W = () => window.WinConta;
  const B = () => W() && W().backend();
  const online = () => !!(window.WinAPI && WinAPI.online);
  const PERFIS = [['investidor', 'pInv'], ['proprietario', 'pPro'], ['corretor', 'pCor'], ['incorporador', 'pImo']];
  const ANUNCIANTE = u => !!u && (u.perfil === 'anunciante' || (u.perfis || []).some(p => ['proprietario', 'corretor', 'imobiliaria', 'incorporador', 'empreendedor'].includes(p)));

  let S = { aba: 'entrar', erro: '', ocupado: false, passo: 'form', foco: null, d: { nome: '', email: '', ddi: '', num: '', pais: '', perfil: 'investidor' }, aviso: '' };
  let cfg = null, ultimoId = undefined;

  const usuario = () => { try { return B() ? B().usuario() : null; } catch (_) { return null; } };
  const iniciais = n => String(n || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '·';
  const primeiroNome = n => String(n || '').trim().split(/\s+/)[0] || '';

  // ---------- topo ----------
  const SETA = '<svg class="ct-seta" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function pintarTopo() {
    const u = usuario(), id = u ? u.email || u.nome : null;
    document.querySelectorAll('[data-conta]').forEach(el => {
      const nomeEl = el.querySelector('.usuario-nome') || el.querySelector('[data-conta-nome]');
      const ini = el.querySelector('.ini');
      el.classList.toggle('logado', !!u);
      el.setAttribute('aria-haspopup', u ? 'menu' : 'dialog');
      el.setAttribute('aria-expanded', 'false');
      if (nomeEl) {
        nomeEl.querySelectorAll('.ct-seta').forEach(x => x.remove());
        if (u) { nomeEl.removeAttribute('data-i18n'); nomeEl.textContent = u.nome || u.email; if (el.classList.contains('usuario') || el.classList.contains('nav-usuario')) nomeEl.insertAdjacentHTML('beforeend', SETA); }
        else { nomeEl.setAttribute('data-i18n', 'ctEntrar'); nomeEl.textContent = T('entrar'); }
      }
      if (ini) ini.textContent = u ? iniciais(u.nome) : '';
      el.setAttribute('aria-label', u ? (u.nome || '') + ' · ' + T('areaT') : T('entrar'));
    });
    if (id !== ultimoId) { const mudou = ultimoId !== undefined; ultimoId = id; if (mudou) document.dispatchEvent(new CustomEvent('winvestor:conta', { detail: { usuario: u } })); }
  }

  // ---------- menu da conta ----------
  function fecharMenu() { const m = $('ctMenu'); if (m) m.remove(); document.querySelectorAll('[data-conta][aria-expanded="true"]').forEach(x => x.setAttribute('aria-expanded', 'false')); }
  function abrirMenu(el) {
    const u = usuario(); if (!u) return abrirModal('entrar');
    if ($('ctMenu')) return fecharMenu();
    const ehComite = u.perfil === 'auditor' || u.perfil === 'founder_admin' || u.perfil === 'investor_partner' || u.perfil === 'financeiro';
    const item = (id, rot, extra) => `<button type="button" role="menuitem" data-ct="${id}">${esc(rot)}${extra ? ` <small>${esc(extra)}</small>` : ''}</button>`;
    const naoVer = u.emailVerificado === false && cfg && cfg.email;
    const m = document.createElement('div'); m.id = 'ctMenu'; m.className = 'ct-menu'; m.setAttribute('role', 'menu');
    m.innerHTML = `<div class="ct-cab"><b>${esc(u.nome || '')}</b><span>${esc(u.email || '')}</span>${naoVer ? `<em>${esc(T('naoVer'))}</em>` : ''}</div>
      ${u.perfil === 'founder_admin' ? item('desk', T('mDesk')) + item('irAdm', T('mIrdA')).replace('<button ', '<button class="ct-sep" ') : ''}
      ${u.perfil === 'investor_partner' ? item('ird', T('mIrdS')).replace('<button ', '<button class="ct-sep" ') : u.perfil === 'financeiro' ? item('ird', T('mIrdF')).replace('<button ', '<button class="ct-sep" ') : ''}
      ${ehComite ? '' : item('perfil', T('mPerfil')) + item('salvos', T('mSalvos'))}
      ${!ehComite && ANUNCIANTE(u) ? item('anuncios', T('mAnuncios')) : ''}
      ${naoVer ? item('verificar', T('mVerificar')) : ''}
      ${item('sair', T('mSair'))}`;
    document.body.appendChild(m);
    const r = el.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl';
    m.style.top = Math.round(r.bottom + 8) + 'px';
    if (rtl) m.style.left = Math.max(8, Math.round(r.left)) + 'px'; else m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
    el.setAttribute('aria-expanded', 'true');
    m.querySelector('button').focus();
    m.addEventListener('click', e => { const b = e.target.closest('[data-ct]'); if (b) { fecharMenu(); acao(b.dataset.ct); } });
  }
  async function acao(a) {
    if (a === 'perfil') { const b = $('vfPerfil'); if (b) b.click(); }
    else if (a === 'salvos') salvos();
    else if (a === 'desk') { if (window.AdminOrigem) AdminOrigem.abrir(); }
    else if (a === 'irAdm') { if (window.AdminOrigem) AdminOrigem.abrirIR(); }
    else if (a === 'ird') { if (window.IRDesk) IRDesk.abrirPorPerfil(); }
    else if (a === 'anuncios') { if (window.Anunciar) Anunciar.abrir(); }
    else if (a === 'verificar') abrirModal('verificar');
    else if (a === 'sair') { try { await B().sair(); } catch (_) {} pintarTopo(); }
  }
  // Ativos salvos: leva à vitrine mostrando só o que foi salvo (favoritos já existem; alertas entram numa próxima etapa)
  function salvos() {
    const alvo = $('oportunidades'); if (alvo && alvo.scrollIntoView) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.dispatchEvent(new CustomEvent('winvestor:salvos', { detail: { vazio: T('salvosVazio'), n: T('salvosN') } }));
  }

  // ---------- modal ----------
  function garantir() {
    if ($('ctOverlay')) return;
    const ov = document.createElement('div'); ov.className = 'jornada dr-ov'; ov.id = 'ctOverlay'; ov.hidden = true;
    ov.innerHTML = `<div class="jornada-caixa ct-caixa" role="dialog" aria-modal="true" aria-labelledby="ctTitulo">
      <header class="j-topo"><div><p class="j-imovel" id="ctArea"></p><h2 id="ctTitulo"></h2></div>
        <button type="button" class="j-fechar" id="ctFechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="j-corpo an-corpo" id="ctCorpo"></div></div>`;
    document.body.appendChild(ov);
    $('ctFechar').addEventListener('click', fecharModal);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!ov.hidden) { e.stopPropagation(); fecharModal(); } else fecharMenu(); } }, true);
  }
  function ddiInicial() { return { pt: '55', en: '1', es: '34', ar: '966' }[idioma()] || '55'; }
  function abrirModal(aba) {
    garantir(); fecharMenu();
    const antigo = S.d;
    S = { aba: aba === 'criar' ? 'criar' : aba, erro: '', ocupado: false, passo: aba === 'verificar' ? 'verificar' : 'form', foco: document.activeElement, d: { ...antigo, ddi: antigo.ddi || ddiInicial() }, aviso: !online() ? T('demo') : '' };
    desenhar();
    const ov = $('ctOverlay'); ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    if (B().apresentacaoStatus) B().apresentacaoStatus().then(r => { if (r && r.ativo && !S.apres) { S.apres = true; if (!ov.hidden && S.passo === 'form') { lerForm(); desenhar(); } } });
    carregarConfig().then(() => { if (!ov.hidden && S.passo === 'form' && cfg && cfg.ok) { lerForm(); desenhar(); } });
    setTimeout(() => { const i = ov.querySelector('input'); if (i) i.focus(); }, 90);
  }
  function fecharModal() {
    const ov = $('ctOverlay'); if (!ov) return;
    ov.classList.remove('aberto'); setTimeout(() => { if (!ov.classList.contains('aberto')) ov.hidden = true; }, 280);
    document.body.style.overflow = '';
    if (S.foco && S.foco.focus && document.contains(S.foco)) S.foco.focus();
  }
  // Só guarda a resposta do servidor quando ela de fato chegou (antes, uma consulta feita cedo demais ficava "sem login social" para sempre)
  async function carregarConfig() {
    if (cfg && cfg.ok) return cfg;
    if (!online()) return cfg || { email: false, google: null, apple: null };
    try { cfg = Object.assign({ ok: true }, await WinAPI.req('GET', '/api/auth/config')); } catch (_) { /* tenta de novo na próxima abertura */ }
    return cfg || { email: false, google: null, apple: null };
  }

  const campo = (id, rot, tipo, val, extra) => `<label class="ct-campo"><span>${esc(rot)}</span><input id="${id}" type="${tipo}" value="${esc(val || '')}" ${extra || ''}></label>`;
  function ddis() { return (W() && W().ddis) || [['55', '🇧🇷', 'Brasil'], ['1', '🇺🇸', 'EUA / Canadá']]; }
  function htmlSocial() {
    if (!online() || !cfg || (!cfg.google && !cfg.apple)) return '';
    return `<div class="ct-social"><p>${esc(T('ou'))}</p><div class="ct-social-bt">${cfg.google ? '<div id="ctGoogle"></div>' : ''}${cfg.apple ? '<button type="button" class="ct-apple" id="ctApple"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.600-2.800-1.800-3.400-1.800-1.400-.2-2.800.8-3.500.8-.7 0-1.800-.8-3-.8-1.500 0-3 .9-3.800 2.300-1.600 2.800-.4 7 1.200 9.300.8 1.100 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7 1.400 0 1.800.7 3 .7 1.300 0 2.100-1.100 2.800-2.200.9-1.300 1.300-2.500 1.300-2.600-.1 0-2.500-1-2.500-3.800zM14.200 5.900c.6-.8 1.100-1.900.9-3-.9 0-2.100.6-2.700 1.400-.6.700-1.100 1.800-.9 2.900 1 .1 2.100-.5 2.700-1.300z"/></svg><span>Apple</span></button>' : ''}</div></div>`;
  }
  function desenhar() {
    $('ctArea').textContent = T('areaT'); $('ctFechar').setAttribute('aria-label', T('fechar'));
    const c = $('ctCorpo'); const err = S.erro ? `<p class="j-erro an-erro" role="alert">${esc(S.erro)}</p>` : '';
    const u = usuario();
    if (S.passo === 'fa2') {
      const D = S.fa2 || {};
      $('ctTitulo').textContent = T('f2T');
      c.innerHTML = `<p class="j-txt">${esc(T(D.qr ? 'f2Cfg' : 'f2Txt'))}</p>
        ${D.qr ? `<div class="ct-qr"><img src="${esc(D.qr)}" alt="QR code" width="168" height="168"><small>${esc(T('f2Chave'))}</small><code dir="ltr">${esc(D.chave || '')}</code></div>` : ''}
        <form class="j-form an-form" id="ctForm" novalidate>${campo('ctCod', T('f2Cod'), 'text', '', 'inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*"')}${err}
        <button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T('f2Btn'))}</button></form>
        <button type="button" class="j-link j-alterna" data-ct-a="voltar">${esc(T('f2Voltar'))}</button>`;
      $('ctForm').onsubmit = e => { e.preventDefault(); enviar2fa(); };
      c.querySelectorAll('[data-ct-a="voltar"]').forEach(b => b.onclick = () => { S.passo = 'form'; S.fa2 = null; S.erro = ''; desenhar(); });
      const ci = $('ctCod'); if (ci) { ci.addEventListener('input', () => { ci.value = ci.value.replace(/\D/g, '').slice(0, 6); }); ci.focus(); }
      return;
    }
    if (S.passo === 'verificar') {
      $('ctTitulo').textContent = T('vT');
      c.innerHTML = `<p class="j-txt">${esc(T('vTxt'))} <b>${esc((u && u.email) || S.d.email)}</b>.</p>
        <form class="j-form an-form" id="ctForm" novalidate>${campo('ctCod', T('vCod'), 'text', '', 'inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*"')}
        ${S.aviso ? `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(S.aviso)}</span></div>` : ''}${err}
        <button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T('vBtn'))}</button></form>
        <button type="button" class="j-link j-alterna" data-ct-a="reenviar">${esc(T('vRe'))}</button><button type="button" class="j-link j-alterna" data-ct-a="depois">${esc(T('vDepois'))}</button>`;
      $('ctForm').onsubmit = e => { e.preventDefault(); confirmar(); };
      c.querySelectorAll('[data-ct-a]').forEach(b => b.onclick = () => (b.dataset.ctA === 'depois' ? fecharModal() : reenviar()));
      return;
    }
    const criar = S.aba === 'criar'; $('ctTitulo').textContent = T(criar ? 'abaC' : 'abaE');
    const abas = `<div class="ct-abas" role="tablist"><button type="button" role="tab" aria-selected="${!criar}" data-ct-aba="entrar" class="${criar ? '' : 'ativo'}">${esc(T('abaE'))}</button><button type="button" role="tab" aria-selected="${criar}" data-ct-aba="criar" class="${criar ? 'ativo' : ''}">${esc(T('abaC'))}</button></div>`;
    const aviso = S.aviso ? `<p class="j-txt ct-aviso">${esc(S.aviso)}</p>` : '';
    const senhaCampo = (id, rot, ac) => `<label class="ct-campo ct-senha"><span>${esc(rot)}</span><div><input id="${id}" type="password" autocomplete="${ac}"><button type="button" class="ct-olho" data-ct-olho="${id}" aria-label="${esc(T('ver'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div></label>`;
    let h;
    if (!criar) {
      h = `${abas}${aviso}<form class="j-form an-form" id="ctForm" novalidate>${campo('ctEmail', T('email'), 'email', S.d.email, 'autocomplete="email" inputmode="email"')}${senhaCampo('ctSenha', T('senha'), 'current-password')}${err}
        <button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T('btnE'))}</button></form>
        ${window.RecuperarSenha && online() ? `<button type="button" class="j-link j-alterna" data-ct-a="esqueci">${esc(T('esqueci'))}</button>` : ''}${htmlSocial()}${S.apres ? '<button type="button" class="j-acao ct-apres" data-ct-a="apres">Entrar como Fundador (apresentação)</button>' : ''}`;
    } else {
      const d = S.d;
      h = `${abas}${aviso}<form class="j-form an-form" id="ctForm" novalidate>
        ${campo('ctNome', T('nome'), 'text', d.nome, 'autocomplete="name"')}
        ${campo('ctEmail', T('email'), 'email', d.email, 'autocomplete="email" inputmode="email"')}
        <div class="ct-campo ct-tel"><span id="ctTelRot">${esc(T('tel'))}</span><div class="ct-tel-l"><select id="ctDdi" aria-label="${esc(T('ddi'))}">${ddis().map(([n, b, nm]) => `<option value="${n}" ${n === d.ddi ? 'selected' : ''}>${b} +${n} · ${esc(nm)}</option>`).join('')}</select><input id="ctTel" type="tel" inputmode="tel" autocomplete="tel-national" aria-labelledby="ctTelRot" value="${esc(d.num)}"></div></div>
        <label class="ct-campo"><span>${esc(T('pais'))}</span><select id="ctPais"><option value=""></option>${ddis().map(([, b, nm]) => `<option value="${esc(nm)}" ${nm === d.pais ? 'selected' : ''}>${b} ${esc(nm)}</option>`).join('')}</select></label>
        <div class="ct-campo"><span>${esc(T('perfil'))}</span><div class="an-chips" role="radiogroup">${PERFIS.map(([v, k]) => `<button type="button" role="radio" aria-checked="${d.perfil === v}" data-ct-perfil="${v}" class="${d.perfil === v ? 'ativo' : ''}">${esc(T(k))}</button>`).join('')}</div></div>
        ${senhaCampo('ctSenha', T('senha8'), 'new-password')}${err}
        <button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T('btnC'))}</button></form>${htmlSocial()}`;
    }
    c.innerHTML = h;
    if (!criar) { const pe = $('ctEmail'), ps = $('ctSenha'); if (pe) pe.placeholder = T('phEmail'); if (ps) ps.placeholder = T('phSenha'); }
    c.querySelectorAll('[data-ct-aba]').forEach(b => b.onclick = () => { lerForm(); S.aba = b.dataset.ctAba; S.erro = ''; desenhar(); });
    c.querySelectorAll('[data-ct-perfil]').forEach(b => b.onclick = () => { lerForm(); S.d.perfil = b.dataset.ctPerfil; desenhar(); });
    c.querySelectorAll('[data-ct-olho]').forEach(b => b.onclick = () => { const i = $(b.dataset.ctOlho); i.type = i.type === 'password' ? 'text' : 'password'; });
    c.querySelectorAll('[data-ct-a="esqueci"]').forEach(b => b.onclick = () => { const em = ($('ctEmail') || {}).value || ''; fecharModal(); RecuperarSenha.abrir('pedir', em); });
    c.querySelectorAll('[data-ct-a="apres"]').forEach(b => b.onclick = async () => { b.disabled = true; try { const r = await B().entrarApresentacao(); window.__deskToken = r.deskToken; window.__deskAte = Date.now() + 8 * 3600000 - 30000; try { sessionStorage.setItem('wg_desk', JSON.stringify({ t: window.__deskToken, ate: window.__deskAte })); } catch (_) { /* ok */ } pronto(r.usuario, false); } catch (e) { b.disabled = false; S.erro = mensagem(e); S.apres = false; desenhar(); } });
    const f = $('ctForm'); if (f) f.onsubmit = e => { e.preventDefault(); criar ? enviarCadastro() : enviarEntrar(); };
    const tel = $('ctTel'); if (tel) tel.addEventListener('input', () => { const dd = $('ctDdi').value, f2 = W() && W().formatarTel; tel.value = f2 ? f2(dd, tel.value) : tel.value.replace(/[^\d\s()-]/g, ''); });
    const dd = $('ctDdi'); if (dd) dd.addEventListener('change', () => { const p = $('ctPais'); const alvo = ddis().find(x => x[0] === dd.value); if (p && alvo && !p.value) p.value = alvo[2]; });
    ligarSocial();
  }
  function lerForm() {
    const v = id => { const e = $(id); return e ? e.value : undefined; };
    const d = S.d; if (v('ctNome') !== undefined) d.nome = v('ctNome').trim(); if (v('ctEmail') !== undefined) d.email = v('ctEmail').trim();
    if (v('ctDdi') !== undefined) d.ddi = v('ctDdi'); if (v('ctTel') !== undefined) d.num = v('ctTel'); if (v('ctPais') !== undefined) d.pais = v('ctPais');
  }
  const mensagem = e => (e && (e.mensagem || e.message)) || T('rede');
  function pronto(us, novo) {
    pintarTopo();
    if (novo && S.verificacao && us && us.emailVerificado === false) { S.passo = 'verificar'; S.aviso = ''; S.erro = ''; return desenhar(); }
    $('ctCorpo').innerHTML = `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(T('bemVindo'))}, ${esc(primeiroNome(us && us.nome))}!</span></div>`;
    setTimeout(fecharModal, 1100);
  }
  async function enviarEntrar() {
    lerForm(); const email = S.d.email, senha = ($('ctSenha') || {}).value || '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { S.erro = T('mailObr'); return desenhar(); }
    if (!senha) { S.erro = T('senhaObr'); return desenhar(); }
    S.ocupado = true; S.erro = ''; desenhar();
    try {
      const us = await B().entrar(email, senha, true); S.ocupado = false; S.verificacao = false;
      if (us && us.desafio) { S.fa2 = us; S.passo = 'fa2'; S.erro = ''; return desenhar(); }
      pronto(us, false);
    }
    catch (e) { S.ocupado = false; S.erro = mensagem(e); desenhar(); }
  }
  async function enviar2fa() {
    const cod = (($('ctCod') || {}).value || '').replace(/\D/g, '');
    if (cod.length !== 6) { S.erro = T('f2Cod') + ' (6)'; return desenhar(); }
    S.ocupado = true; S.erro = ''; desenhar();
    try { const us = await B().confirmar2fa(S.fa2.desafio, cod); S.ocupado = false; S.fa2 = null; S.passo = 'form'; pronto(us, false); }
    catch (e) { S.ocupado = false; S.erro = mensagem(e); desenhar(); }
  }
  async function enviarCadastro() {
    lerForm(); const d = S.d, senha = ($('ctSenha') || {}).value || '';
    const nomeOk = d.nome.split(/\s+/).filter(Boolean).length >= 2;
    if (!nomeOk) S.erro = T('nomeObr');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) S.erro = T('mailObr');
    else if (String(d.num).replace(/\D/g, '').length < 6) S.erro = T('telObr');
    else if (!d.pais) S.erro = T('paisObr');
    else if (!d.perfil) S.erro = T('perfObr');
    else if (senha.length < 8) S.erro = T('senhaCurta');
    else S.erro = '';
    if (S.erro) return desenhar();
    S.ocupado = true; desenhar();
    const tel = '+' + d.ddi + ' ' + String(d.num).trim();
    try {
      const us = await B().cadastrar({ nome: d.nome, email: d.email, senha, pais: d.pais, telefone: tel, tipoPessoa: d.perfil === 'incorporador' ? 'pj' : 'pf', perfis: [d.perfil], origem: 'topo', idioma: idioma() });
      S.ocupado = false; S.verificacao = !!(online() && WinAPI.ultimaVerificacao);
      pronto(us, true);
    } catch (e) { S.ocupado = false; S.erro = mensagem(e); desenhar(); }
  }
  async function confirmar() {
    const cod = (($('ctCod') || {}).value || '').replace(/\D/g, '');
    if (cod.length !== 6) { S.erro = T('vErro'); return desenhar(); }
    S.ocupado = true; S.erro = ''; desenhar();
    try { const r = await WinAPI.req('POST', '/api/auth/verificar-email', { codigo: cod }); WinAPI.atualizarUsuario(r.usuario); S.ocupado = false; pintarTopo();
      $('ctCorpo').innerHTML = `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(T('vOk'))}</span></div>`; setTimeout(fecharModal, 1100); }
    catch (e) { S.ocupado = false; S.erro = e && e.erro === 'codigo_invalido' ? T('vErro') : mensagem(e); desenhar(); }
  }
  async function reenviar() {
    try { await WinAPI.req('POST', '/api/auth/reenviar-verificacao', { idioma: idioma() }); S.aviso = T('vReOk'); S.erro = ''; } catch (e) { S.erro = mensagem(e); }
    desenhar();
  }

  // ---------- login social ----------
  // Carrega o script uma vez só e só avisa "pronto" quando ele terminou de carregar (antes, uma segunda chamada achava a tag já criada e seguia sem esperar, e o botão do Google sumia na 1ª abertura).
  const SCRIPTS = {};
  function carregarScript(src) {
    if (SCRIPTS[src]) return SCRIPTS[src];
    return (SCRIPTS[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = () => { delete SCRIPTS[src]; s.remove(); no(); }; document.head.appendChild(s); }));
  }
  async function socialEntrar(provedor, credencial, nome) {
    try {
      lerForm();
      const r = await WinAPI.req('POST', '/api/auth/social', { provedor, credencial, nome, pais: S.d.pais, perfis: S.aba === 'criar' && S.d.perfil ? [S.d.perfil] : undefined });
      WinAPI.trocarToken(r.token, r.usuario); S.verificacao = false; pronto(r.usuario, false);
    } catch (e) { S.erro = (e && e.mensagem) || T('socialErro'); desenhar(); }
  }
  async function ligarSocial() {
    if (!cfg || !online()) return;
    if (cfg.google && $('ctGoogle')) {
      try {
        await carregarScript('https://accounts.google.com/gsi/client');
        google.accounts.id.initialize({ client_id: cfg.google, callback: r => socialEntrar('google', r.credential) });
        const alvo = $('ctGoogle'); if (alvo && !alvo.dataset.gsi) { alvo.dataset.gsi = '1'; google.accounts.id.renderButton(alvo, { theme: 'filled_black', size: 'large', shape: 'rectangular', text: 'continue_with', width: Math.min(400, alvo.parentElement.clientWidth || 300) }); }
      } catch (_) { const alvo = $('ctGoogle'); if (alvo) alvo.remove(); }
    }
    if (cfg.apple && $('ctApple')) {
      $('ctApple').onclick = async () => {
        try {
          await carregarScript('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js');
          AppleID.auth.init({ clientId: cfg.apple.clientId, scope: 'name email', redirectURI: cfg.apple.redirectUri || location.origin, usePopup: true });
          const r = await AppleID.auth.signIn();
          const n = r.user && r.user.name ? [r.user.name.firstName, r.user.name.lastName].filter(Boolean).join(' ') : '';
          socialEntrar('apple', r.authorization.id_token, n);
        } catch (_) { /* usuário fechou a janela */ }
      };
    }
  }

  // ---------- link do e-mail (?verificar=TOKEN) ----------
  async function linkVerificar() {
    let tk = ''; try { tk = new URLSearchParams(location.search).get('verificar') || ''; } catch (_) {}
    if (!/^[a-f0-9]{64}$/.test(tk)) return;
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (_) {}
    garantir(); let ok = false, usuarioAtual = null;
    try { const r = await WinAPI.req('POST', '/api/auth/verificar-email', { token: tk }); ok = true; usuarioAtual = r.usuario; if (WinAPI.usuario && WinAPI.usuario.email === r.usuario.email) WinAPI.atualizarUsuario(r.usuario); } catch (_) {}
    S = { ...S, passo: 'info', erro: '', foco: null }; pintarTopo();
    $('ctArea').textContent = T('areaT'); $('ctTitulo').textContent = T('vT'); $('ctFechar').setAttribute('aria-label', T('fechar'));
    $('ctCorpo').innerHTML = ok ? `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(T('vLinkOk'))}</span></div>` : `<p class="j-erro an-erro">${esc(T('vLinkErro'))}</p>`;
    const ov = $('ctOverlay'); ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto')); document.body.style.overflow = 'hidden';
  }

  // ---------- ligação ----------
  document.addEventListener('click', e => {
    if (e.target.closest('.ao-btn')) return;   // botão dourado EXEC DESK tem ação própria
    const el = e.target.closest('[data-conta]');
    if (el) { e.preventDefault(); e.stopPropagation(); abrirMenuOuModal(el); return; }
    if (!e.target.closest('#ctMenu')) fecharMenu();
  }, true);
  document.addEventListener('keydown', e => { const el = e.target.closest && e.target.closest('[data-conta]'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirMenuOuModal(el); } });
  function abrirMenuOuModal(el) { usuario() ? abrirMenu(el) : abrirModal('entrar'); }
  window.addEventListener('resize', fecharMenu);
  new MutationObserver(() => { pintarTopo(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setInterval(pintarTopo, 1500);   // pega login/logout feitos em outras janelas do site (Anunciar, Data Room)
  window.ContaTopo = { abrir: abrirModal, fechar: fecharModal, pintar: pintarTopo };
  function iniciar() { pintarTopo(); linkVerificar(); carregarConfig(); }
  document.addEventListener('winvestor:pronto', iniciar);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(pintarTopo, 400)); else setTimeout(pintarTopo, 400);
})();

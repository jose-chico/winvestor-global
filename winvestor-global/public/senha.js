// =====================================================
// WINVESTOR.GLOBAL — ESQUECI MINHA SENHA
// 1) "Esqueci minha senha" (nas telas de entrar): pede o e-mail e o servidor manda um link de uso único, válido por 1 hora.
// 2) O link do e-mail abre o site com ?redefinir=TOKEN: esta janela abre sozinha para criar a senha nova.
// A senha nunca é "lembrada" (fica embaralhada no servidor). Só funciona com a versão online (API); na demonstração
// local as contas ficam no navegador e não há e-mail. Pesquisa de conta: a resposta é sempre a mesma (não revela quem tem conta).
// =====================================================
(function () {
  const TX = {
    pt: { t: 'Recuperar senha', area: 'Acesso', p1: 'Informe o e-mail da sua conta. Enviaremos um link para você criar uma nova senha.', email: 'E-mail', enviar: 'Enviar link', env: 'Enviando…', ok: 'Se esse e-mail estiver cadastrado, enviamos um link para criar uma nova senha. Ele vale por 1 hora e só funciona uma vez. Veja também a caixa de spam.', off: 'O envio de e-mails ainda não está ativo neste ambiente.', demo: 'Na demonstração local as contas ficam só neste navegador e não há envio de e-mail. A recuperação de senha funciona na versão online do site.',
      n1: 'Crie sua nova senha', n2: 'Use pelo menos 6 caracteres.', senha: 'Nova senha', conf: 'Repita a nova senha', salvar: 'Salvar nova senha', salvando: 'Salvando…', curta: 'A senha precisa ter pelo menos 6 caracteres.', dif: 'As senhas não são iguais.', feito: 'Senha alterada. Agora é só entrar com a nova senha.', venceu: 'Este link venceu ou já foi usado. Peça um novo.', novo: 'Pedir novo link', fechar: 'Fechar', rede: 'Não foi possível conectar. Tente de novo em instantes.', mail: 'Informe um e-mail válido.', esqueci: 'Esqueci minha senha' },
    en: { t: 'Recover password', area: 'Access', p1: 'Enter your account e-mail. We will send you a link to create a new password.', email: 'E-mail', enviar: 'Send link', env: 'Sending…', ok: 'If this e-mail is registered, we sent a link to create a new password. It is valid for 1 hour and works only once. Also check your spam folder.', off: 'E-mail sending is not active in this environment yet.', demo: 'In the local demo, accounts stay in this browser only and no e-mail is sent. Password recovery works on the online version of the site.',
      n1: 'Create your new password', n2: 'Use at least 6 characters.', senha: 'New password', conf: 'Repeat the new password', salvar: 'Save new password', salvando: 'Saving…', curta: 'The password needs at least 6 characters.', dif: 'The passwords do not match.', feito: 'Password changed. Now just sign in with the new password.', venceu: 'This link has expired or was already used. Request a new one.', novo: 'Request new link', fechar: 'Close', rede: 'Could not connect. Try again in a moment.', mail: 'Enter a valid e-mail.', esqueci: 'Forgot my password' },
    es: { t: 'Recuperar contraseña', area: 'Acceso', p1: 'Ingrese el correo de su cuenta. Le enviaremos un enlace para crear una nueva contraseña.', email: 'Correo electrónico', enviar: 'Enviar enlace', env: 'Enviando…', ok: 'Si este correo está registrado, enviamos un enlace para crear una nueva contraseña. Vale por 1 hora y solo funciona una vez. Revise también el spam.', off: 'El envío de correos aún no está activo en este entorno.', demo: 'En la demostración local las cuentas quedan solo en este navegador y no se envía correo. La recuperación de contraseña funciona en la versión en línea del sitio.',
      n1: 'Cree su nueva contraseña', n2: 'Use al menos 6 caracteres.', senha: 'Nueva contraseña', conf: 'Repita la nueva contraseña', salvar: 'Guardar nueva contraseña', salvando: 'Guardando…', curta: 'La contraseña necesita al menos 6 caracteres.', dif: 'Las contraseñas no coinciden.', feito: 'Contraseña cambiada. Ahora solo inicie sesión con la nueva contraseña.', venceu: 'Este enlace venció o ya fue usado. Pida uno nuevo.', novo: 'Pedir nuevo enlace', fechar: 'Cerrar', rede: 'No fue posible conectar. Intente de nuevo en un momento.', mail: 'Ingrese un correo válido.', esqueci: 'Olvidé mi contraseña' },
    ar: { t: 'استعادة كلمة المرور', area: 'الدخول', p1: 'أدخل البريد الإلكتروني لحسابك. سنرسل لك رابطًا لإنشاء كلمة مرور جديدة.', email: 'البريد الإلكتروني', enviar: 'إرسال الرابط', env: 'جارٍ الإرسال…', ok: 'إذا كان هذا البريد مسجلًا، أرسلنا رابطًا لإنشاء كلمة مرور جديدة. صالح لمدة ساعة ويعمل مرة واحدة فقط. تحقق أيضًا من البريد غير المرغوب فيه.', off: 'إرسال البريد الإلكتروني غير مفعّل في هذه البيئة بعد.', demo: 'في النسخة التجريبية المحلية تبقى الحسابات في هذا المتصفح فقط ولا يُرسل بريد. تعمل استعادة كلمة المرور في النسخة الإلكترونية من الموقع.',
      n1: 'أنشئ كلمة مرورك الجديدة', n2: 'استخدم 6 أحرف على الأقل.', senha: 'كلمة المرور الجديدة', conf: 'أعد كتابة كلمة المرور الجديدة', salvar: 'حفظ كلمة المرور الجديدة', salvando: 'جارٍ الحفظ…', curta: 'يجب ألا تقل كلمة المرور عن 6 أحرف.', dif: 'كلمتا المرور غير متطابقتين.', feito: 'تم تغيير كلمة المرور. سجّل الدخول الآن بكلمة المرور الجديدة.', venceu: 'انتهت صلاحية هذا الرابط أو سبق استخدامه. اطلب رابطًا جديدًا.', novo: 'طلب رابط جديد', fechar: 'إغلاق', rede: 'تعذر الاتصال. حاول مرة أخرى بعد قليل.', mail: 'أدخل بريدًا إلكترونيًا صالحًا.', esqueci: 'نسيت كلمة المرور' }
  };
  const idioma = () => (window.WinVitrine && WinVitrine.idioma) || (function () { try { return localStorage.getItem('wg-idioma') || 'pt'; } catch (_) { return 'pt'; } })();
  const T = k => (TX[idioma()] || TX.pt)[k] || TX.pt[k];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const online = () => !!(window.WinAPI && WinAPI.online);
  let S = { modo: 'pedir', email: '', token: '', msg: '', erro: '', ocupado: false, feito: false, foco: null };

  function garantir() {
    if (document.getElementById('rsOverlay')) return;
    const ov = document.createElement('div'); ov.className = 'jornada dr-ov'; ov.id = 'rsOverlay'; ov.hidden = true;
    ov.innerHTML = `<div class="jornada-caixa" role="dialog" aria-modal="true" aria-labelledby="rsTitulo">
      <header class="j-topo"><div><p class="j-imovel" id="rsArea"></p><h2 id="rsTitulo"></h2></div>
        <button type="button" class="j-fechar" id="rsFechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
      <div class="j-corpo an-corpo" id="rsCorpo"></div></div>`;
    document.body.appendChild(ov);
    document.getElementById('rsFechar').addEventListener('click', fechar);
    ov.addEventListener('click', e => { if (e.target === ov) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) { e.stopPropagation(); fechar(); } }, true);
  }
  function abrir(modo, email, token) {
    garantir();
    S = { modo: modo || 'pedir', email: email || '', token: token || '', msg: '', erro: '', ocupado: false, feito: false, foco: document.activeElement };
    if (S.modo === 'pedir' && !online()) S.erro = T('demo');
    desenhar();
    const ov = document.getElementById('rsOverlay'); ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const i = ov.querySelector('input'); if (i) i.focus(); else document.getElementById('rsFechar').focus(); }, 80);
  }
  function fechar() {
    const ov = document.getElementById('rsOverlay'); if (!ov) return;
    ov.classList.remove('aberto'); setTimeout(() => { if (!ov.classList.contains('aberto')) ov.hidden = true; }, 280);
    document.body.style.overflow = '';
    if (S.foco && S.foco.focus && document.contains(S.foco)) S.foco.focus();
  }
  function desenhar() {
    document.getElementById('rsArea').textContent = T('area');
    document.getElementById('rsFechar').setAttribute('aria-label', T('fechar'));
    const nova = S.modo === 'nova';
    document.getElementById('rsTitulo').textContent = T(nova ? 'n1' : 't');
    const erro = S.erro ? `<p class="j-erro an-erro" role="alert">${esc(S.erro)}</p>` : '';
    let h;
    if (nova) {
      h = S.feito ? `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(T('feito'))}</span></div><button type="button" class="j-acao" data-rs="fechar">${esc(T('fechar'))}</button>`
        : `<p class="j-txt">${esc(T('n2'))}</p><form class="j-form an-form" id="rsForm" novalidate>
          <label><span>${esc(T('senha'))}</span><input id="rsSenha" type="password" autocomplete="new-password" minlength="6"></label>
          <label><span>${esc(T('conf'))}</span><input id="rsConf" type="password" autocomplete="new-password" minlength="6"></label>
          ${erro}<button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(T(S.ocupado ? 'salvando' : 'salvar'))}</button></form>
          ${S.invalido ? `<button type="button" class="j-link" data-rs="pedir">${esc(T('novo'))}</button>` : ''}`;
    } else {
      h = `<p class="j-txt">${esc(T('p1'))}</p><form class="j-form an-form" id="rsForm" novalidate>
        <label><span>${esc(T('email'))}</span><input id="rsEmail" type="email" autocomplete="email" inputmode="email" value="${esc(S.email)}"></label>
        ${S.msg ? `<div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(S.msg)}</span></div>` : ''}${erro}
        <button type="submit" class="j-acao" ${S.ocupado || !online() ? 'disabled' : ''}>${esc(T(S.ocupado ? 'env' : 'enviar'))}</button></form>`;
    }
    const c = document.getElementById('rsCorpo'); c.innerHTML = h;
    const f = document.getElementById('rsForm'); if (f) f.onsubmit = e => { e.preventDefault(); nova ? salvar() : pedir(); };
    c.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => (b.dataset.rs === 'fechar' ? fechar() : abrir('pedir', S.email)));
  }
  async function pedir() {
    const email = document.getElementById('rsEmail').value.trim(); S.email = email;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { S.erro = T('mail'); S.msg = ''; return desenhar(); }
    S.ocupado = true; S.erro = ''; S.msg = ''; desenhar();
    try {
      const r = await WinAPI.req('POST', '/api/auth/esqueci', { email, idioma: idioma() });
      S.msg = T('ok') + (r && r.envio === false ? ' ' + T('off') : '');
    } catch (e) { S.erro = e && e.mensagem ? e.mensagem : T('rede'); }
    S.ocupado = false; desenhar();
  }
  async function salvar() {
    const a = document.getElementById('rsSenha').value, b = document.getElementById('rsConf').value;
    if (a.length < 6) { S.erro = T('curta'); return desenhar(); }
    if (a !== b) { S.erro = T('dif'); return desenhar(); }
    S.ocupado = true; S.erro = ''; desenhar();
    try {
      await WinAPI.req('POST', '/api/auth/redefinir', { token: S.token, senha: a });
      S.feito = true; try { history.replaceState(null, '', location.pathname + location.hash); } catch (_) {}
    } catch (e) { S.erro = e && e.erro === 'link_invalido' ? T('venceu') : (e && e.mensagem) || T('rede'); S.invalido = !!(e && e.erro === 'link_invalido'); }
    S.ocupado = false; desenhar();
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-esqueci]'); if (b) { e.preventDefault(); abrir('pedir', b.dataset.esqueci || '', ''); } });
  function iniciar() {
    let tk = ''; try { tk = new URLSearchParams(location.search).get('redefinir') || ''; } catch (_) {}
    if (/^[a-f0-9]{64}$/.test(tk)) setTimeout(() => abrir('nova', '', tk), 600);
  }
  window.RecuperarSenha = { abrir, fechar, rotulo: () => T('esqueci') };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

// Envio de e-mail (recuperação de senha). Provedor: Resend (https://resend.com), por HTTPS, sem biblioteca extra.
// Variáveis (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY  chave do Resend (sem ela, o envio fica desligado e a rota diz isso, sem expor nada)
//   MAIL_FROM       remetente, ex.: Winvestor.Global <nao-responda@winvestor.global> (o domínio precisa estar verificado no Resend)
//   SITE_URL        endereço do site para montar o link, ex.: https://winvestor.global
// Em testes (EMAIL_TESTE=1) as mensagens ficam em memória em vez de sair.
const caixaDeTeste = [];
const ativo = () => !!process.env.RESEND_API_KEY || process.env.EMAIL_TESTE === '1';
const remetente = () => process.env.MAIL_FROM || 'Winvestor.Global <onboarding@resend.dev>';
const urlSite = () => (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : 'http://localhost:' + (process.env.PORTA || 3000))).replace(/\/+$/, '');

async function enviar({ para, assunto, html, texto }) {
  if (process.env.EMAIL_TESTE === '1') { caixaDeTeste.push({ para, assunto, html, texto }); return; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: remetente(), to: [para], subject: assunto, html, text: texto })
  });
  if (!r.ok) throw new Error('Resend ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 200));
}

const TXT = {
  pt: { a: 'Redefinir sua senha · Winvestor.Global', t: 'Você pediu para criar uma nova senha na Winvestor.Global.', b: 'Criar nova senha', v: 'O link vale por 1 hora e só funciona uma vez. Se não foi você, ignore este e-mail: sua senha continua a mesma.' },
  en: { a: 'Reset your password · Winvestor.Global', t: 'You asked to create a new password on Winvestor.Global.', b: 'Create new password', v: 'The link is valid for 1 hour and works only once. If this was not you, ignore this e-mail: your password stays the same.' },
  es: { a: 'Restablecer su contraseña · Winvestor.Global', t: 'Usted pidió crear una nueva contraseña en Winvestor.Global.', b: 'Crear nueva contraseña', v: 'El enlace vale por 1 hora y solo funciona una vez. Si no fue usted, ignore este correo: su contraseña sigue igual.' },
  ar: { a: 'إعادة تعيين كلمة المرور · Winvestor.Global', t: 'لقد طلبت إنشاء كلمة مرور جديدة في Winvestor.Global.', b: 'إنشاء كلمة مرور جديدة', v: 'الرابط صالح لمدة ساعة واحدة ويعمل مرة واحدة فقط. إذا لم تكن أنت، تجاهل هذه الرسالة: كلمة مرورك لم تتغير.' }
};
function redefinicao(idioma, nome, link) {
  const T = TXT[idioma] || TXT.pt, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return {
    assunto: T.a,
    texto: `${nome ? nome + ',\n\n' : ''}${T.t}\n\n${link}\n\n${T.v}`,
    html: `<div dir="${idioma === 'ar' ? 'rtl' : 'ltr'}" style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#111"><h2 style="margin:0 0 12px">Winvestor.Global</h2><p>${nome ? esc(nome) + ',<br><br>' : ''}${esc(T.t)}</p><p style="margin:24px 0"><a href="${esc(link)}" style="background:#d9ae62;color:#111;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold">${esc(T.b)}</a></p><p style="font-size:13px;color:#555">${esc(T.v)}</p></div>`
  };
}
const TXC = {
  pt: { a: 'Seu convite de Parceiro Institucional · Winvestor.Global', t: 'Seu cadastro no programa de Parceiros Institucionais da Winvestor.Global foi aprovado. Ative seu acesso para registrar as demandas dos seus clientes com sigilo profissional.', b: 'Ativar meu acesso', v: 'O link vale por 7 dias e só funciona uma vez.' },
  en: { a: 'Your Institutional Partner invitation · Winvestor.Global', t: 'Your registration in the Winvestor.Global Institutional Partner program was approved. Activate your access to register your clients’ demands with professional confidentiality.', b: 'Activate my access', v: 'The link is valid for 7 days and works only once.' },
  es: { a: 'Su invitación de Socio Institucional · Winvestor.Global', t: 'Su registro en el programa de Socios Institucionales de Winvestor.Global fue aprobado. Active su acceso para registrar las demandas de sus clientes con secreto profesional.', b: 'Activar mi acceso', v: 'El enlace vale por 7 días y solo funciona una vez.' },
  ar: { a: 'دعوتك كشريك مؤسسي · Winvestor.Global', t: 'تمت الموافقة على تسجيلك في برنامج الشركاء المؤسسيين في Winvestor.Global. فعّل وصولك لتسجيل طلبات عملائك بسرية مهنية.', b: 'تفعيل وصولي', v: 'الرابط صالح لمدة 7 أيام ويعمل مرة واحدة فقط.' }
};
const TXD = { pt: 'Não quer mais receber mensagens nossas? Cancele aqui', en: 'Do not want to receive our messages? Unsubscribe here', es: '¿No desea recibir más mensajes? Cancele aquí', ar: 'لا ترغب في تلقي رسائلنا؟ ألغِ الاشتراك هنا' };
function convite(idioma, nome, link, descad) {
  const T = TXC[idioma] || TXC.pt, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return {
    assunto: T.a,
    texto: `${nome ? nome + ',\n\n' : ''}${T.t}\n\n${link}\n\n${T.v}${descad ? `\n\n${TXD[idioma] || TXD.pt}: ${descad}` : ''}`,
    html: `<div dir="${idioma === 'ar' ? 'rtl' : 'ltr'}" style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#111"><h2 style="margin:0 0 12px">Winvestor.Global</h2><p>${nome ? esc(nome) + ',<br><br>' : ''}${esc(T.t)}</p><p><a href="${esc(link)}" style="display:inline-block;background:#d9b45a;color:#111;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">${esc(T.b)}</a></p><p style="color:#555;font-size:13px">${esc(T.v)}</p>${descad ? `<p style="color:#777;font-size:12px"><a href="${esc(descad)}" style="color:#777">${esc(TXD[idioma] || TXD.pt)}</a></p>` : ''}</div>`
  };
}

// ---- Verificação de e-mail (cadastro rápido): código de 6 dígitos + link de uso único ----
const TXV = {
  pt: { a: 'Confirme seu e-mail · Winvestor.Global', t: 'Seu código de verificação da Winvestor.Global:', b: 'Ou confirme por este link', v: 'O código vale por 30 minutos. Se não foi você, ignore esta mensagem.' },
  en: { a: 'Confirm your email · Winvestor.Global', t: 'Your Winvestor.Global verification code:', b: 'Or confirm with this link', v: 'The code is valid for 30 minutes. If this was not you, ignore this message.' },
  es: { a: 'Confirme su correo · Winvestor.Global', t: 'Su código de verificación de Winvestor.Global:', b: 'O confirme con este enlace', v: 'El código vale por 30 minutos. Si no fue usted, ignore este mensaje.' },
  ar: { a: 'أكّد بريدك الإلكتروني · Winvestor.Global', t: 'رمز التحقق الخاص بك في Winvestor.Global:', b: 'أو أكّد عبر هذا الرابط', v: 'الرمز صالح لمدة 30 دقيقة. إذا لم تكن أنت، تجاهل هذه الرسالة.' }
};
function verificacao(idioma, nome, codigo, link) {
  const T = TXV[idioma] || TXV.pt, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return {
    assunto: T.a,
    texto: `${nome ? nome + ',\n\n' : ''}${T.t} ${codigo}\n\n${T.b}: ${link}\n\n${T.v}`,
    html: `<div dir="${idioma === 'ar' ? 'rtl' : 'ltr'}" style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#111"><h2 style="margin:0 0 12px">Winvestor.Global</h2><p>${nome ? esc(nome) + ',<br><br>' : ''}${T.t}</p><p style="font-size:30px;letter-spacing:8px;font-weight:700;margin:14px 0" dir="ltr">${esc(codigo)}</p><p><a href="${esc(link)}" style="color:#9c7637">${T.b}</a></p><p style="color:#666;font-size:13px">${T.v}</p></div>`
  };
}
module.exports = { ativo, enviar, redefinicao, convite, verificacao, urlSite, caixaDeTeste };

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
module.exports = { ativo, enviar, redefinicao, urlSite, caixaDeTeste };

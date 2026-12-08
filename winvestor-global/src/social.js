// Login social (Google e Apple): o navegador entrega um "ID token" (JWT assinado pelo provedor).
// Aqui o servidor confere a assinatura com as chaves públicas do provedor (JWKS), o emissor, o público (nosso Client ID) e a validade.
// Variáveis (Vercel): GOOGLE_CLIENT_ID · APPLE_CLIENT_ID (Services ID) · APPLE_REDIRECT_URI (opcional; padrão = SITE_URL).
// Sem a variável, o botão daquele provedor nem aparece no site. Nenhuma senha ou segredo do provedor passa por aqui.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const PROVEDORES = {
  google: { jwks: 'https://www.googleapis.com/oauth2/v3/certs', emissores: ['https://accounts.google.com', 'accounts.google.com'], id: () => process.env.GOOGLE_CLIENT_ID || '' },
  apple: { jwks: 'https://appleid.apple.com/auth/keys', emissores: ['https://appleid.apple.com'], id: () => process.env.APPLE_CLIENT_ID || '' }
};
const cache = {};   // jwks por provedor (1 h)
let buscador = async url => { const r = await fetch(url); if (!r.ok) throw new Error('jwks ' + r.status); return r.json(); };

async function chaves(prov, forcar) {
  const c = cache[prov];
  if (!forcar && c && Date.now() - c.em < 3600e3) return c.keys;
  const j = await buscador(PROVEDORES[prov].jwks);
  cache[prov] = { em: Date.now(), keys: j.keys || [] };
  return cache[prov].keys;
}

const config = () => ({
  google: PROVEDORES.google.id() || null,
  apple: PROVEDORES.apple.id() ? { clientId: PROVEDORES.apple.id(), redirectUri: process.env.APPLE_REDIRECT_URI || (process.env.SITE_URL || '').replace(/\/+$/, '') || '' } : null
});

// devolve { sub, email, nome, emailVerificado } ou lança erro
async function verificar(prov, idToken) {
  const P = PROVEDORES[prov];
  if (!P || !P.id()) throw Object.assign(new Error('provedor_desligado'), { codigo: 'provedor_desligado' });
  const dec = jwt.decode(String(idToken || ''), { complete: true });
  if (!dec || !dec.header || dec.header.alg !== 'RS256' || !dec.header.kid) throw Object.assign(new Error('token_invalido'), { codigo: 'token_invalido' });
  let jwk = (await chaves(prov)).find(k => k.kid === dec.header.kid);
  if (!jwk) jwk = (await chaves(prov, true)).find(k => k.kid === dec.header.kid);
  if (!jwk) throw Object.assign(new Error('token_invalido'), { codigo: 'token_invalido' });
  let p;
  try {
    const pem = crypto.createPublicKey({ key: jwk, format: 'jwk' }).export({ type: 'spki', format: 'pem' });
    p = jwt.verify(idToken, pem, { algorithms: ['RS256'], audience: P.id(), issuer: P.emissores });
  } catch (_) { throw Object.assign(new Error('token_invalido'), { codigo: 'token_invalido' }); }
  const email = String(p.email || '').trim().toLowerCase();
  if (!p.sub || !email) throw Object.assign(new Error('sem_email'), { codigo: 'sem_email' });
  return { sub: String(p.sub), email, nome: String(p.name || '').trim(), emailVerificado: p.email_verified === true || p.email_verified === 'true' };
}

module.exports = { verificar, config, PROVEDORES, _trocarBuscador: f => { buscador = f; Object.keys(cache).forEach(k => delete cache[k]); } };

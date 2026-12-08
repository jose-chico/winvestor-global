// 2FA por aplicativo autenticador (TOTP · RFC 6238): 6 dígitos, passo de 30 s, SHA-1 (compatível com Google Authenticator, Microsoft Authenticator e 1Password).
const crypto = require('crypto');
const ALFA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32(buf) {
  let bits = '', out = '';
  for (const b of buf) bits += b.toString(2).padStart(8, '0');
  for (let i = 0; i < bits.length; i += 5) out += ALFA[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)];
  return out;
}
function desbase32(s) {
  let bits = '';
  for (const c of String(s).toUpperCase().replace(/[\s=]/g, '')) { const i = ALFA.indexOf(c); if (i < 0) return null; bits += i.toString(2).padStart(5, '0'); }
  const bytes = []; for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}
const novoSegredo = () => base32(crypto.randomBytes(20));
function codigo(segredo, passo) {
  const chave = desbase32(segredo); if (!chave) return null;
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(passo));
  const h = crypto.createHmac('sha1', chave).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1000000).padStart(6, '0');
}
const passoAtual = (agora = Date.now()) => Math.floor(agora / 30000);
// confere o código aceitando 1 passo para trás/frente (relógio do celular); devolve o passo usado ou null. "depoisDe" impede reutilizar o mesmo código.
function conferir(segredo, texto, { depoisDe = 0, agora = Date.now() } = {}) {
  const t = String(texto || '').replace(/\s/g, ''); if (!/^\d{6}$/.test(t)) return null;
  const p0 = passoAtual(agora);
  for (const p of [p0, p0 - 1, p0 + 1]) {
    if (p <= depoisDe) continue;
    const c = codigo(segredo, p);
    if (c && crypto.timingSafeEqual(Buffer.from(c), Buffer.from(t))) return p;
  }
  return null;
}
const otpauth = (segredo, conta) => `otpauth://totp/${encodeURIComponent('Winvestor.Global:' + conta)}?secret=${segredo}&issuer=${encodeURIComponent('Winvestor.Global')}&algorithm=SHA1&digits=6&period=30`;
module.exports = { novoSegredo, codigo, conferir, passoAtual, otpauth, base32, desbase32 };

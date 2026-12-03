// Entrada de leads vindos de fora (CSV do comitê ou webhook): valida, não duplica por e-mail e grava como "novo".
const crypto = require('crypto');
const P = require('./parceiros');
const { agora } = require('./util');
const novoCodigo = () => crypto.randomBytes(5).toString('hex').toUpperCase();
async function ingerir(req, linhas, origem) {
  const L = req.store.db.parceiros || (req.store.db.parceiros = []);
  const r = { importados: 0, jaExistiam: 0, ignorados: 0 };
  for (const l of (Array.isArray(linhas) ? linhas : []).slice(0, 500)) {
    const v = P.importar(l, origem);
    if (v.erro) { r.ignorados++; continue; }
    const ja = L.find(p => p.email === v.parceiro.email);
    if (ja) { r.jaExistiam++; continue; }
    L.push({ id: req.store.proximoId('parceiros'), ...v.parceiro, status: 'novo', refCode: novoCodigo(), indicadoPor: null, usuarioId: null, criadoEm: agora() });
    r.importados++;
  }
  if (r.importados) await req.store.salvar();
  return r;
}
module.exports = { ingerir };

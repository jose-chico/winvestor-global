// Entrada automática de leads (LinkedIn Ads via conector, Apollo, qualquer sistema que envie um webhook).
// Protegida por segredo: defina LEADS_WEBHOOK_SECRET na Vercel. Sem a variável, a rota fica desligada.
// POST /api/integracoes/leads   cabeçalho x-webhook-secret   corpo: { origem?, leads: [{ nome, email, telefone?, empresa?, cargo?, pais? }] } ou um único lead
const crypto = require('crypto');
const r = require('express').Router();
const { erro, rota } = require('../util');
const { ingerir } = require('../ingestao');
const P = require('../parceiros');

const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
r.post('/leads', rota(async (req, res) => {
  const segredo = process.env.LEADS_WEBHOOK_SECRET;
  if (!segredo) return erro(res, 503, 'integracao_desligada', 'Integração desligada: defina LEADS_WEBHOOK_SECRET.');
  if (!igual(req.get('x-webhook-secret') || '', segredo)) return erro(res, 401, 'nao_autorizado', 'Segredo inválido.');
  const b = req.body || {};
  const linhas = Array.isArray(b.leads) ? b.leads : [b];
  const origem = P.ORIGENS.includes(b.origem) ? b.origem : 'outro';
  res.status(201).json(await ingerir(req, linhas, origem));
}));
module.exports = r;

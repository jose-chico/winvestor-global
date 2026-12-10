// Admin · Originação IA — só comitê/administrador. Nunca envia mensagens externas: só pesquisa e organiza.
const r = require('express').Router();
const { exigirLogin } = require('../auth');
const O = require('../originacao');

r.use(exigirLogin('auditor'));

// GET /api/originacao/status → { ligada, provedor }
r.get('/status', (_req, res) => res.json({ ligada: O.ligada(), provedor: O.provedor() }));

// POST /api/originacao/mapear { comando }
r.post('/mapear', async (req, res) => {
  try { res.json(await O.mapear(req, (req.body || {}).comando)); }
  catch (e) { res.status(e.status || 500).json({ erro: e.codigo || 'erro', mensagem: e.mensagem || 'Erro ao mapear.' }); }
});
module.exports = r;

const r = require('express').Router();
const { exigirLogin } = require('../auth');
const { erro, agora, rota } = require('../util');

r.use(exigirLogin());

// GET /api/favoritos  → lista de ids
r.get('/', (req, res) => {
  res.json({ favoritos: req.store.db.favoritos.filter(f => f.usuarioId === req.usuario.id).map(f => f.imovelId) });
});
// PUT /api/favoritos/:imovelId
r.put('/:imovelId', rota(async (req, res) => {
  const imovelId = Number(req.params.imovelId);
  if (!req.store.imoveis.some(i => i.id === imovelId)) return erro(res, 404, 'imovel_nao_encontrado', 'Imóvel não encontrado.');
  const { db } = req.store;
  if (!db.favoritos.some(f => f.usuarioId === req.usuario.id && f.imovelId === imovelId)) {
    db.favoritos.push({ usuarioId: req.usuario.id, imovelId, criadoEm: agora() }); await req.store.salvar();
  }
  res.json({ salvo: true, imovelId });
}));
// DELETE /api/favoritos/:imovelId
r.delete('/:imovelId', rota(async (req, res) => {
  const imovelId = Number(req.params.imovelId), { db } = req.store;
  db.favoritos = db.favoritos.filter(f => !(f.usuarioId === req.usuario.id && f.imovelId === imovelId)); await req.store.salvar();
  res.json({ salvo: false, imovelId });
}));

module.exports = r;

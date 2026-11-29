// Área do anunciante: cadastra imóveis que entram "em análise" (Filtro de Confiança) antes de publicar.
const r = require('express').Router();
const { exigirLogin } = require('../auth');
const { erro, agora, rota } = require('../util');

const REGIOES = ['brasil', 'eua', 'europa', 'golfo', 'japao'];

// GET /api/anuncios  → anúncios do anunciante logado
r.get('/', exigirLogin('anunciante'), (req, res) => {
  res.json({ anuncios: req.store.imoveis.filter(i => i.anuncianteId === req.usuario.id) });
});

// POST /api/anuncios
r.post('/', exigirLogin('anunciante'), rota(async (req, res) => {
  const b = req.body || {};
  const faltando = ['tipo', 'cidade', 'pais', 'regiao', 'lat', 'lng', 'precoBRL', 'titulo'].filter(k => b[k] === undefined || b[k] === '');
  if (faltando.length) return erro(res, 400, 'campos_obrigatorios', 'Faltam campos: ' + faltando.join(', '));
  if (!REGIOES.includes(b.regiao)) return erro(res, 400, 'regiao_invalida', 'Região deve ser: ' + REGIOES.join(', '));
  const titulo = typeof b.titulo === 'string' ? { pt: b.titulo } : b.titulo;
  const im = {
    id: Math.max(0, ...req.store.imoveis.map(i => i.id)) + 1,
    tipo: b.tipo, cidade: b.cidade, pais: b.pais, regiao: b.regiao, lat: Number(b.lat), lng: Number(b.lng),
    precoBRL: Number(b.precoBRL), rentabilidade: Number(b.rentabilidade || 0), match: 80,
    moedaForte: !!b.moedaForte, finalidade: b.finalidade || 'comprar', titulo, fotos: b.fotos || [],
    status: 'em_analise', anuncianteId: req.usuario.id, criadoEm: agora()
  };
  req.store.imoveis.push(im); await req.store.salvar();
  res.status(201).json({ anuncio: im });
}));

// POST /api/anuncios/:id/aprovar — atalho da apresentação: simula a aprovação do Filtro de Confiança
r.post('/:id/aprovar', exigirLogin('anunciante'), rota(async (req, res) => {
  const im = req.store.imoveis.find(i => i.id === Number(req.params.id) && i.anuncianteId === req.usuario.id);
  if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  im.status = 'publicado'; await req.store.salvar();
  res.json({ anuncio: im });
}));

module.exports = r;

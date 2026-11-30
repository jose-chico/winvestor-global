// Data Room (acesso em camadas): ficha pública para todos → documentos, endereço exato e financeiro completo
// só para quem tem KYC (Nível 2) e aceitou o NDA daquele imóvel. De lá sai a proposta (LOI).
const r = require('express').Router();
const { exigirLogin } = require('../auth');
const { erro, rota, agora, sha256 } = require('../util');
const F = require('../formularios');
const TX = require('../taxonomia');

const VERSAO_NDA = 'NDA-WG-v1';
r.use(exigirLogin());

const imovel = req => req.store.imoveis.find(i => i.id === Number(req.params.id) && i.status === 'publicado');
const usuario = req => req.store.db.usuarios.find(u => u.id === req.usuario.id) || {};
const ndaDe = req => (req.store.db.ndas || []).find(n => n.imovelId === Number(req.params.id) && n.usuarioId === req.usuario.id);

// GET /api/dataroom/minhas/lois → propostas do investidor
r.get('/minhas/lois', (req, res) => {
  res.json({ lois: (req.store.db.lois || []).filter(l => l.investidorId === req.usuario.id).reverse() });
});

// GET /api/dataroom/:id → { acesso: { nivel2, nda }, conteudo? }
r.get('/:id', (req, res) => {
  const im = imovel(req); if (!im) return erro(res, 404, 'imovel_nao_encontrado', 'Imóvel não encontrado.');
  const nivel2 = (usuario(req).nivel || 1) >= 2, nda = ndaDe(req);
  const acesso = { nivel2, nda: !!nda, ndaEm: nda ? nda.em : null, versaoNda: VERSAO_NDA };
  if (!nivel2 || !nda) return res.json({ acesso });
  const lois = (req.store.db.lois || []).filter(l => l.imovelId === im.id && l.investidorId === req.usuario.id).reverse();
  res.json({ acesso, conteudo: F.dataRoom(im), lois });
});

// POST /api/dataroom/:id/nda  { aceite: true }
r.post('/:id/nda', rota(async (req, res) => {
  const im = imovel(req); if (!im) return erro(res, 404, 'imovel_nao_encontrado', 'Imóvel não encontrado.');
  if ((usuario(req).nivel || 1) < 2) return erro(res, 403, 'qualificacao_pendente', 'Conclua a qualificação (Nível 2) para acessar o Data Room.');
  if (!(req.body || {}).aceite) return erro(res, 400, 'aceite_obrigatorio', 'É preciso aceitar o termo de confidencialidade.');
  const db = req.store.db; db.ndas = db.ndas || [];
  let nda = ndaDe(req);
  if (!nda) {
    const em = agora();
    nda = { id: req.store.proximoId('ndas'), imovelId: im.id, usuarioId: req.usuario.id, versao: VERSAO_NDA, em, hash: sha256(`${req.usuario.id}|${im.id}|${VERSAO_NDA}|${em}`) };
    db.ndas.push(nda); await req.store.salvar();
  }
  res.status(201).json({ nda });
}));

// POST /api/dataroom/:id/loi  { valor, moeda, condicao, validadeDias, mensagem }
r.post('/:id/loi', rota(async (req, res) => {
  const im = imovel(req); if (!im) return erro(res, 404, 'imovel_nao_encontrado', 'Imóvel não encontrado.');
  if (!ndaDe(req)) return erro(res, 403, 'nda_pendente', 'Aceite o NDA do Data Room antes de enviar uma proposta.');
  if (im.anuncianteId && im.anuncianteId === req.usuario.id) return erro(res, 409, 'proprio_anuncio', 'Você não pode enviar proposta para o seu próprio anúncio.');
  const b = req.body || {};
  const valor = Math.round(Number(b.valor));
  if (!(valor > 0)) return erro(res, 400, 'valor_invalido', 'Informe o valor da proposta.');
  if (!TX.MOEDAS.includes(b.moeda)) return erro(res, 400, 'moeda_invalida', 'Moeda deve ser: ' + TX.MOEDAS.join(', '));
  if (!F.CONDICOES_LOI.includes(b.condicao)) return erro(res, 400, 'condicao_invalida', 'Condição deve ser: ' + F.CONDICOES_LOI.join(', '));
  const validadeDias = Math.min(90, Math.max(1, Math.round(Number(b.validadeDias) || 15)));
  const db = req.store.db; db.lois = db.lois || [];
  const loi = { id: req.store.proximoId('lois'), imovelId: im.id, investidorId: req.usuario.id, anuncianteId: im.anuncianteId || null,
    valor, moeda: b.moeda, condicao: b.condicao, validadeDias, mensagem: String(b.mensagem || '').slice(0, 1000), status: 'enviada', em: agora() };
  loi.hash = sha256(JSON.stringify(loi));
  db.lois.push(loi); await req.store.salvar();
  res.status(201).json({ loi });
}));

module.exports = r;

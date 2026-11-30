// Painel de Governança — comitê de auditoria: fila, decisão (aprovar / pedir ajuste), propostas (LOI) e NDAs.
const r = require('express').Router();
const { exigirLogin } = require('../auth');
const { erro, rota, agora } = require('../util');
const F = require('../formularios');
const { publico } = require('./auth');
const { publicar, resumo, historico } = require('./anuncios');

r.use(exigirLogin('auditor'));

const anuncios = req => req.store.imoveis.filter(i => i.dados);
const dono = (req, im) => req.store.db.usuarios.find(u => u.id === im.anuncianteId);
const anunciante = u => (u ? { nome: u.nome, email: u.email, tipoPessoa: u.tipoPessoa || 'pf', perfis: u.perfis || [u.perfil], nivel: u.nivel || 1, pais: u.pais || '' } : null);
const achar = req => anuncios(req).find(i => i.id === Number(req.params.id));

// GET /api/governanca/resumo
r.get('/resumo', (req, res) => {
  const cont = {};
  anuncios(req).forEach(i => { cont[i.status] = (cont[i.status] || 0) + 1; });
  res.json({ anuncios: cont, lois: (req.store.db.lois || []).length, ndas: (req.store.db.ndas || []).length, demandas: (req.store.db.demandas || []).length });
});

// GET /api/governanca/anuncios?status=em_auditoria
r.get('/anuncios', (req, res) => {
  const st = req.query.status ? String(req.query.status).split(',') : null;
  const lista = anuncios(req).filter(i => !st || st.includes(i.status))
    .sort((a, b) => String(a.enviadoEm || a.atualizadoEm).localeCompare(String(b.enviadoEm || b.atualizadoEm)))
    .map(i => ({ ...resumo(i), enviadoEm: i.enviadoEm || null, anunciante: anunciante(dono(req, i)) }));
  res.json({ anuncios: lista });
});

// GET /api/governanca/anuncios/:id → dossiê completo para auditoria
r.get('/anuncios/:id', (req, res) => {
  const im = achar(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  const u = dono(req, im);
  res.json({ anuncio: { ...resumo(im), dados: im.dados, faltam: F.completude(im.dados), auditoria: im.auditoria || null,
    anunciante: u ? { ...anunciante(u), qualificacao: publico(u).qualificacao } : null, contratoAceite: im.contrato || null }, checklist: F.checklistPara(im.dados) });
});

const lerChecklist = (b, d) => { const c = {}; F.checklistPara(d).forEach(i => { c[i.id] = !!(b && b.checklist && b.checklist[i.id]); }); return c; };

// POST /api/governanca/anuncios/:id/aprovar  { checklist: {kyc,titularidade,...}, nota? }
r.post('/anuncios/:id/aprovar', rota(async (req, res) => {
  const im = achar(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  if (im.status !== 'em_auditoria') return erro(res, 409, 'fora_da_auditoria', 'O anúncio não está em auditoria.');
  const checklist = lerChecklist(req.body, im.dados);
  if (!F.checklistCompleto(checklist, im.dados)) return erro(res, 400, 'checklist_incompleto', 'Para aprovar, todos os itens do checklist do comitê precisam estar conferidos.');
  if ((anunciante(dono(req, im)) || {}).nivel < 2) return erro(res, 409, 'anunciante_sem_kyc', 'O anunciante ainda não concluiu a qualificação Nível 2.');
  await publicar(req, im, { checklist, nota: String((req.body || {}).nota || ''), por: 'Comitê de Auditoria', em: agora() });
  await req.store.salvar();
  res.json({ anuncio: resumo(im) });
}));

// POST /api/governanca/anuncios/:id/ajuste  { nota, checklist? }
r.post('/anuncios/:id/ajuste', rota(async (req, res) => {
  const im = achar(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  if (im.status !== 'em_auditoria') return erro(res, 409, 'fora_da_auditoria', 'O anúncio não está em auditoria.');
  const nota = String((req.body || {}).nota || '').trim();
  if (nota.length < 5) return erro(res, 400, 'nota_obrigatoria', 'Explique ao anunciante o que precisa ser ajustado.');
  im.status = 'ajuste_solicitado'; im.nota = nota;
  im.auditoria = { checklist: lerChecklist(req.body, im.dados), nota, por: 'Comitê de Auditoria', em: agora() };
  historico(im, 'ajuste_solicitado', nota); await req.store.salvar();
  res.json({ anuncio: resumo(im) });
}));

// GET /api/governanca/lois  → todas as propostas
r.get('/lois', (req, res) => {
  const lois = (req.store.db.lois || []).map(l => {
    const im = req.store.imoveis.find(i => i.id === l.imovelId) || {};
    const inv = req.store.db.usuarios.find(u => u.id === l.investidorId) || {};
    return { ...l, imovel: { id: im.id, titulo: im.titulo ? im.titulo.pt : '', cidade: im.cidade || '' }, investidor: { nome: inv.nome || '', email: inv.email || '', nivel: inv.nivel || 1 } };
  }).reverse();
  res.json({ lois });
});

// GET /api/governanca/ndas
// GET /api/governanca/demandas — intenções registradas (com contato) para o comitê dar retorno
r.get('/demandas', (req, res) => {
  res.json({ demandas: [...(req.store.db.demandas || [])].reverse() });
});

r.get('/ndas', (req, res) => {
  const ndas = (req.store.db.ndas || []).map(n => {
    const im = req.store.imoveis.find(i => i.id === n.imovelId) || {};
    const inv = req.store.db.usuarios.find(u => u.id === n.usuarioId) || {};
    return { ...n, imovel: { id: im.id, titulo: im.titulo ? im.titulo.pt : '', cidade: im.cidade || '' }, investidor: { nome: inv.nome || '', email: inv.email || '' } };
  }).reverse();
  res.json({ ndas });
});

module.exports = r;

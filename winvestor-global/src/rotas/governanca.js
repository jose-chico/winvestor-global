// Painel de Governança — comitê de auditoria: fila, decisão (aprovar / pedir ajuste), propostas (LOI) e NDAs.
const r = require('express').Router();
const { exigirLogin } = require('../auth');
const { erro, rota, agora } = require('../util');
const F = require('../formularios');
const { publico } = require('./auth');
const { publicar, resumo, historico } = require('./anuncios');

r.use(exigirLogin('auditor'));

const anuncios = req => req.store.imoveis.filter(i => i.dados);
const dono = (req, im) => req.store.db.usuarios.find(u => u.id === im.anuncianteId) || (im.anuncianteId === 'fundador' ? req.store.db.fundadorPerfil : undefined);
const anunciante = u => (u ? { nome: u.nome, email: u.email, tipoPessoa: u.tipoPessoa || 'pf', perfis: u.perfis || [u.perfil], nivel: u.nivel || 1, pais: u.pais || '' } : null);
const achar = req => anuncios(req).find(i => i.id === Number(req.params.id));

// GET /api/governanca/resumo
r.get('/resumo', (req, res) => {
  const cont = {};
  anuncios(req).forEach(i => { cont[i.status] = (cont[i.status] || 0) + 1; });
  res.json({ anuncios: cont, lois: (req.store.db.lois || []).length, ndas: (req.store.db.ndas || []).length, demandas: (req.store.db.demandas || []).length, parceiros: (req.store.db.parceiros || []).length, solicitacoes: (req.store.db.solicitacoes || []).filter(x => x.status === 'aberta').length });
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
  // aprovado em compliance: fica "Apto para ativação" (sem cobrança até o anunciante ativar o plano); a publicação acontece na ativação
  im.status = 'apto_ativacao'; im.nota = null; im.aprovadoEm = agora();
  im.auditoria = { checklist, nota: String((req.body || {}).nota || ''), por: 'Comitê de Auditoria', em: agora() };
  historico(im, 'apto_ativacao');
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

// GET /api/governanca/solicitacoes?status=aberta → pedidos dos anunciantes (alterar / remover), com o contato dele
r.get('/solicitacoes', (req, res) => {
  const st = req.query.status ? String(req.query.status).split(',') : null;
  const lista = (req.store.db.solicitacoes || []).filter(x => !st || st.includes(x.status)).map(x => {
    const im = req.store.imoveis.find(i => i.id === x.anuncioId) || {}; const u = req.store.db.usuarios.find(y => y.id === x.anuncianteId);
    return { ...x, anuncio: { id: im.id, status: im.status, titulo: (im.dados && im.dados.titulo) || '', cidade: im.cidade || '', valor: im.dados && im.dados.valor, moeda: im.dados && im.dados.moeda },
      anunciante: u ? { nome: u.nome, email: u.email, telefone: ((u.qualificacao || {}).telefone) || u.telefone || '' } : null };
  }).sort((a, b) => (a.status === 'aberta' ? 0 : 1) - (b.status === 'aberta' ? 0 : 1) || b.id - a.id);
  res.json({ solicitacoes: lista });
});

// POST /api/governanca/solicitacoes/:id/atender { acao: 'retirar' | 'editar' | 'atendida', nota?, edicao?: { titulo, descricao, valor, fotos } }
r.post('/solicitacoes/:id/atender', rota(async (req, res) => {
  const sol = (req.store.db.solicitacoes || []).find(x => x.id === Number(req.params.id));
  if (!sol) return erro(res, 404, 'solicitacao_nao_encontrada', 'Solicitação não encontrada.');
  if (sol.status !== 'aberta') return erro(res, 409, 'ja_atendida', 'Esta solicitação já foi atendida.');
  const im = anuncios(req).find(i => i.id === sol.anuncioId); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  const b = req.body || {}, acao = ['retirar', 'editar', 'aplicar', 'atendida'].includes(b.acao) ? b.acao : 'atendida';
  const nota = String(b.nota || '').trim().slice(0, 600);
  if (acao === 'retirar') {
    im.status = 'concluido'; historico(im, 'removido_pelo_comite', nota || sol.mensagem);
  } else if (acao === 'aplicar') {
    if (!(sol.mudancas || []).length) return erro(res, 400, 'sem_mudancas', 'Esta solicitação não tem campos para aplicar.');
    const d = { ...im.dados, esp: { ...(im.dados.esp || {}) }, fin: { ...(im.dados.fin || {}) } };
    for (const m of sol.mudancas) { const [bl, i] = m.campo.includes('.') ? m.campo.split('.') : [null, m.campo]; if (bl) d[bl][i] = m.depois; else d[i] = m.depois; }
    if (Array.isArray(d.fotos)) d.fotos = d.fotos.slice(0, 6);
    im.dados = d; im.atualizadoEm = agora();
    await publicar(req, im, im.auditoria || { checklist: {}, nota: '', por: 'Comitê de Auditoria', em: agora() });
    historico(im, 'alterado_pelo_comite', nota || sol.mensagem);
  } else if (acao === 'editar') {
    const e = b.edicao || {}, d = { ...im.dados };
    if (typeof e.titulo === 'string' && e.titulo.trim()) d.titulo = e.titulo.trim().slice(0, 140);
    if (typeof e.descricao === 'string') d.descricao = e.descricao.slice(0, 4000);
    if (e.valor !== undefined && e.valor !== '' && Number(e.valor) > 0) d.valor = Number(e.valor);
    if (Array.isArray(e.fotos)) d.fotos = e.fotos.filter(f => typeof f === 'string' && (f.startsWith('data:image/') || f.startsWith('https://'))).slice(0, 6);
    im.dados = d; im.atualizadoEm = agora();
    await publicar(req, im, im.auditoria || { checklist: {}, nota: '', por: 'Comitê de Auditoria', em: agora() });
    historico(im, 'alterado_pelo_comite', nota || sol.mensagem);
  }
  sol.status = 'atendida'; sol.acao = acao; sol.resposta = nota; sol.atendidaEm = agora();
  await req.store.salvar();
  res.json({ solicitacao: sol, anuncio: resumo(im) });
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
// GET /api/governanca/parceiros — leads B2B2C & Family Offices (com contato) para o comitê
const semSegredo = ({ senhaHash, convite, ...p }) => ({ ...p, convidadoEm: convite ? convite.criadoEm : undefined });
// POST /api/governanca/parceiros/importar { origem, linhas: [...] } — leads de planilha (CSV do LinkedIn Ads, Apollo…)
r.post('/parceiros/importar', rota(async (req, res) => {
  const b = req.body || {};
  if (!Array.isArray(b.linhas) || !b.linhas.length) return erro(res, 400, 'sem_linhas', 'Nenhuma linha para importar.');
  res.status(201).json(await require('../ingestao').ingerir(req, b.linhas, b.origem));
}));
r.get('/parceiros', (req, res) => {
  res.json({ parceiros: [...(req.store.db.parceiros || [])].reverse().map(semSegredo) });
});

// POST /api/governanca/parceiros/:id/consentimento { nota } — o comitê confirma que o contato aceitou ser contatado (ex.: aceite fora do site)
r.post('/parceiros/:id/consentimento', rota(async (req, res) => {
  const p = (req.store.db.parceiros || []).find(x => x.id === Number(req.params.id));
  if (!p) return erro(res, 404, 'nao_encontrado', 'Parceiro não encontrado.');
  const nota = String((req.body || {}).nota || '').trim().slice(0, 300);
  if (nota.length < 3) return erro(res, 400, 'nota_obrigatoria', 'Descreva como o consentimento foi obtido (ex.: e-mail de 03/12 autorizando).');
  p.consentimento = { base: 'consentimento', via: 'confirmado_comite', nota, em: agora() };
  await req.store.salvar(); res.json({ consentimento: p.consentimento });
}));
// POST /api/governanca/parceiros/:id/nao-contatar { valor } — marca/desmarca "não contatar" (descadastro)
r.post('/parceiros/:id/nao-contatar', rota(async (req, res) => {
  const p = (req.store.db.parceiros || []).find(x => x.id === Number(req.params.id));
  if (!p) return erro(res, 404, 'nao_encontrado', 'Parceiro não encontrado.');
  p.naoContatar = (req.body || {}).valor !== false;
  if (p.naoContatar) p.descadastradoEm = agora();
  await req.store.salvar(); res.json({ naoContatar: p.naoContatar });
}));

// POST /api/governanca/parceiros/:id/convite { idioma } — gera o link de ativação (válido por 7 dias) e, se o e-mail estiver ligado, envia
r.post('/parceiros/:id/convite', rota(async (req, res) => {
  const p = (req.store.db.parceiros || []).find(x => x.id === Number(req.params.id));
  if (!p) return erro(res, 404, 'nao_encontrado', 'Parceiro não encontrado.');
  if (p.naoContatar) return erro(res, 409, 'nao_contatar', 'Este contato pediu para não ser contatado.');
  if (!p.consentimento) return erro(res, 409, 'sem_consentimento', 'Sem consentimento registrado: confirme o consentimento antes de contatar.');
  const crypto = require('crypto'), EMAIL = require('../email'), { sha256 } = require('../util');
  const token = crypto.randomBytes(32).toString('hex');
  p.convite = { hash: sha256(token), criadoEm: agora(), expira: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString() };
  if (p.status !== 'ativo') p.status = 'convidado';
  await req.store.salvar();
  const link = EMAIL.urlSite() + '/?parceiro=' + token;
  let enviado = false;
  if (EMAIL.ativo()) {
    try { const idioma = ['pt', 'en', 'es', 'ar'].includes((req.body || {}).idioma) ? req.body.idioma : 'pt'; await EMAIL.enviar({ para: p.email, ...EMAIL.convite(idioma, p.nome, link, EMAIL.urlSite() + '/api/parceiros/descadastro?id=' + p.id + '&t=' + require('../auth').tokenDescadastro(p.id)) }); enviado = true; }
    catch (e) { console.error('[convite] falha ao enviar e-mail:', e.message); }
  }
  res.json({ link, enviado, status: p.status });
}));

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

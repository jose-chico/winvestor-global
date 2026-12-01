// Jornada de negociação: Identidade → Due diligence → Deal Room → Escrow → Cartório.
// Cada passo chama o provedor da sua camada (hoje simulado) e só libera o próximo quando conclui.
const r = require('express').Router();
const prov = require('../provedores');
const F = require('../financiamento');
const { exigirLogin } = require('../auth');
const { erro, rota, agora, sha256, espera } = require('../util');
const { publico } = require('./auth');

const ETAPAS = ['kyc', 'dd', 'deal', 'escrow', 'cartorio'];
const cotUSD = async () => (await prov.cambio.cotacoes()).cotacoes.USDBRL.valor;

r.use(exigirLogin());

function minhaJornada(req, res) {
  const j = req.store.db.jornadas.find(x => x.id === Number(req.params.id) && x.usuarioId === req.usuario.id);
  if (!j) { erro(res, 404, 'jornada_nao_encontrada', 'Jornada não encontrada.'); return null; }
  return j;
}
function exigirEtapa(j, res, etapa) {
  const precisa = ETAPAS.indexOf(etapa);
  const feitas = ETAPAS.filter(e => j.concluidas.includes(e));
  const anteriores = ETAPAS.slice(0, precisa);
  if (!anteriores.every(e => feitas.includes(e))) {
    erro(res, 409, 'etapa_anterior_pendente', 'Conclua a etapa anterior antes desta.'); return false;
  }
  if (j.concluidas.includes(etapa) && etapa !== 'deal') { erro(res, 409, 'etapa_ja_concluida', 'Esta etapa já foi concluída.'); return false; }
  return true;
}
const concluir = (j, etapa) => { if (!j.concluidas.includes(etapa)) j.concluidas.push(etapa); j.etapaAtual = ETAPAS.find(e => !j.concluidas.includes(e)) || 'concluida'; j.atualizadaEm = agora(); };

// POST /api/jornadas { imovelId, modo: comprar|investir }
r.post('/', rota(async (req, res) => {
  const { imovelId, modo = 'comprar' } = req.body || {};
  const im = req.store.imoveis.find(i => i.id === Number(imovelId) && i.status === 'publicado');
  if (!im) return erro(res, 404, 'imovel_nao_encontrado', 'Imóvel não encontrado.');
  const pedidoUSD = Math.round(im.precoBRL / await cotUSD());
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  const j = {
    id: req.store.proximoId('jornadas'), usuarioId: req.usuario.id, imovelId: im.id, modo, pedidoUSD,
    etapaAtual: 'kyc', concluidas: [], kyc: null, dd: null, propostas: [], acordo: null, assinatura: null, escrow: null, cartorio: null, trilha: null,
    criadaEm: agora(), atualizadaEm: agora()
  };
  // identidade já validada numa jornada anterior vale para as próximas
  if (u && u.kyc && u.kyc.aprovado) { j.kyc = u.kyc; concluir(j, 'kyc'); }
  req.store.db.jornadas.push(j); await req.store.salvar();
  res.status(201).json({ jornada: j });
}));

// GET /api/jornadas  e  GET /api/jornadas/:id
r.get('/', (req, res) => res.json({ jornadas: req.store.db.jornadas.filter(j => j.usuarioId === req.usuario.id) }));
r.get('/:id', (req, res) => { const j = minhaJornada(req, res); if (j) res.json({ jornada: j }); });

// POST /api/jornadas/:id/kyc { nome, email, pais }
r.post('/:id/kyc', rota(async (req, res) => {
  const j = minhaJornada(req, res); if (!j || !exigirEtapa(j, res, 'kyc')) return;
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  const dados = { nome: (req.body && req.body.nome) || u.nome, email: (req.body && req.body.email) || u.email, pais: (req.body && req.body.pais) || u.pais };
  const resultado = await prov.kyc.verificar(dados);
  j.kyc = { ...resultado, verificadoEm: agora() };
  if (resultado.aprovado) { concluir(j, 'kyc'); u.kyc = j.kyc; u.pais = dados.pais || u.pais; }
  await req.store.salvar();
  res.json({ jornada: j, usuario: publico(u) });
}));

// POST /api/jornadas/:id/due-diligence
r.post('/:id/due-diligence', rota(async (req, res) => {
  const j = minhaJornada(req, res); if (!j || !exigirEtapa(j, res, 'dd')) return;
  const im = req.store.imoveis.find(i => i.id === j.imovelId);
  j.dd = { ...(await prov.dueDiligence.varrer(im)), verificadoEm: agora() };
  if (j.dd.liberado) concluir(j, 'dd');
  await req.store.salvar();
  res.json({ jornada: j });
}));

// POST /api/jornadas/:id/propostas { valorUSD, condicao: vista|financiado }
// O vendedor (simulado) responde com contraproposta no meio do caminho; se a proposta cobrir o pedido, fecha.
r.post('/:id/propostas', rota(async (req, res) => {
  const j = minhaJornada(req, res); if (!j || !exigirEtapa(j, res, 'deal')) return;
  if (j.acordo) return erro(res, 409, 'acordo_fechado', 'O acordo já foi fechado.');
  const valor = Math.round(Number(req.body && req.body.valorUSD));
  const condicao = req.body && req.body.condicao === 'financiado' ? 'financiado' : 'vista';
  if (!(valor > 0)) return erro(res, 400, 'valor_invalido', 'Informe o valor da proposta em US$.');
  const ultimaMinha = [...j.propostas].reverse().find(p => p.autor === 'investidor');
  if (ultimaMinha && valor < ultimaMinha.valorUSD) return erro(res, 400, 'valor_menor', 'A nova proposta não pode ser menor que a anterior.');
  // financiado (só Brasil, por ora): guarda banco + simulação SAC/Price feita pelo provedor de bancos
  let financiamento = null;
  if (condicao === 'financiado' && req.body.financiamento) {
    const f = req.body.financiamento, cot = await cotUSD();
    const banco = F.banco(f.banco);
    if (!banco) return erro(res, 400, 'banco_invalido', 'Escolha o banco: ' + F.BANCOS.map(b => b.nome).join(', ') + '.');
    const sim = prov.bancos.simular({ valorImovel: valor * cot, entradaPct: f.entradaPct, prazoAnos: f.prazoAnos, taxaAA: f.taxaAA, sistema: f.sistema });
    financiamento = { banco: banco.id, bancoNome: banco.nome, ...sim, cotacaoUSDBRL: cot };
  }
  j.propostas.push({ versao: j.propostas.length + 1, autor: 'investidor', valorUSD: valor, condicao, ...(financiamento ? { financiamento } : {}), em: agora() });
  if (valor >= j.pedidoUSD) {
    j.acordo = { valorUSD: valor, condicao, em: agora() };
  } else {
    await espera(600); // o vendedor "pensa"
    const anterior = [...j.propostas].reverse().find(p => p.autor === 'vendedor');
    let contra = Math.round(((valor + j.pedidoUSD) / 2) / 1000) * 1000;
    if (anterior) contra = Math.min(contra, anterior.valorUSD);
    contra = Math.max(contra, valor);
    if (contra === valor) j.acordo = { valorUSD: valor, condicao, em: agora() };
    else j.propostas.push({ versao: j.propostas.length + 1, autor: 'vendedor', valorUSD: contra, condicao, em: agora() });
  }
  if (j.acordo) { j.assinatura = await prov.assinatura.assinar({ jornadaId: j.id, valor: j.acordo.valorUSD }); concluir(j, 'deal'); }
  await req.store.salvar();
  res.json({ jornada: j });
}));

// POST /api/jornadas/:id/aceitar — aceita a última contraproposta do vendedor
r.post('/:id/aceitar', rota(async (req, res) => {
  const j = minhaJornada(req, res); if (!j || !exigirEtapa(j, res, 'deal')) return;
  const ultima = j.propostas[j.propostas.length - 1];
  if (j.acordo) return erro(res, 409, 'acordo_fechado', 'O acordo já foi fechado.');
  if (!ultima || ultima.autor !== 'vendedor') return erro(res, 409, 'sem_contraproposta', 'Não há contraproposta para aceitar.');
  j.acordo = { valorUSD: ultima.valorUSD, condicao: ultima.condicao, em: agora() };
  j.assinatura = await prov.assinatura.assinar({ jornadaId: j.id, valor: j.acordo.valorUSD });
  concluir(j, 'deal'); await req.store.salvar();
  res.json({ jornada: j });
}));

// POST /api/jornadas/:id/escrow — deposita em conta garantia e libera o 1º marco (assinatura)
r.post('/:id/escrow', rota(async (req, res) => {
  const j = minhaJornada(req, res); if (!j || !exigirEtapa(j, res, 'escrow')) return;
  j.escrow = await prov.pagamentos.abrirEscrow({ valor: j.acordo.valorUSD });
  await prov.pagamentos.liberarMarco(j.escrow, 'assinatura');
  concluir(j, 'escrow'); await req.store.salvar();
  res.json({ jornada: j });
}));

// POST /api/jornadas/:id/cartorio — protocola, libera os marcos restantes e gera a trilha de auditoria
r.post('/:id/cartorio', rota(async (req, res) => {
  const j = minhaJornada(req, res); if (!j || !exigirEtapa(j, res, 'cartorio')) return;
  j.cartorio = await prov.cartorio.protocolar({ imovelId: j.imovelId });
  await prov.pagamentos.liberarMarco(j.escrow, 'registro');
  await prov.pagamentos.liberarMarco(j.escrow, 'chaves');
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  j.trilha = sha256(JSON.stringify({ imovel: j.imovelId, comprador: u.nome, acordo: j.acordo, propostas: j.propostas, assinatura: j.assinatura, protocolo: j.cartorio.protocolo }));
  concluir(j, 'cartorio'); await req.store.salvar();
  res.json({ jornada: j });
}));

module.exports = r;

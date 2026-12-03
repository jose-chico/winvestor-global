// Mapear Demanda e Corredores em Expansão (Regra de Negócios, item 4).
// Qualquer visitante registra a intenção (país, tipologia, ticket); o anunciante vê só o agregado anônimo.
// Os contatos ficam restritos ao comitê (/api/governanca/demandas).
const r = require('express').Router();
const { erro, agora, rota } = require('../util');
const D = require('../demanda');
const V = require('../validacao');

const contatoValido = c => V.email(c) || V.telefone(c);
// países com ativos publicados hoje (os demais são Corredor em Expansão)
const habilitados = store => [...new Set([...store.imoveis.filter(i => i.status === 'publicado').map(i => i.pais), 'Índia'])];   // Índia: polo do anel do globo

// POST /api/demandas { destino, tipo, faixa, moeda, objetivo, origem, nome, contato, aceite }
r.post('/', rota(async (req, res) => {
  const v = D.limpar(req.body, contatoValido);
  if (v.erro) return erro(res, 400, 'dados_invalidos', v.erro);
  const hab = habilitados(req.store);
  const d = { id: req.store.proximoId('demandas'), ...v.demanda, corredor: !D.habilitado(v.demanda.destino, hab), usuarioId: req.usuario ? req.usuario.id : null, criadoEm: agora() };
  req.store.db.demandas.push(d);
  await req.store.salvar();
  res.status(201).json({ demanda: { id: d.id, destino: d.destino, corredor: d.corredor } });
}));

// GET /api/demandas/resumo?tipo=&destino= — agregado anônimo: amostra Sandbox + demandas reais
r.get('/resumo', (req, res) => {
  const hab = habilitados(req.store);
  const reais = (req.store.db.demandas || []).map(({ nome, contato, usuarioId, parceiroId, referencia, ...resto }) => resto);
  const resumo = D.agregar([...D.amostra(), ...reais], { tipo: req.query.tipo || '', destino: req.query.destino || '' }, null, hab);
  res.json({ resumo, habilitados: hab, sandbox: true });
});

module.exports = r;
module.exports.habilitados = habilitados;

// Simulador de financiamento imobiliário (público, sem login). Tudo é SIMULAÇÃO — veja src/financiamento.js.
const r = require('express').Router();
const prov = require('../provedores');
const F = require('../financiamento');
const { erro, rota } = require('../util');

// GET /api/financiamento/bancos
r.get('/bancos', (_req, res) => res.json({ bancos: prov.bancos.bancos(), limites: F.LIMITES, paises: F.PAISES, simulacao: true }));

// POST /api/financiamento/simular { valorImovel (BRL), entradaPct, prazoAnos, taxaAA?, sistema: sac|price, banco? }
r.post('/simular', rota(async (req, res) => {
  const b = req.body || {};
  const banco = b.banco ? F.banco(b.banco) : null;
  if (b.banco && !banco) return erro(res, 400, 'banco_invalido', 'Banco desconhecido.');
  const sim = prov.bancos.simular({ ...b, taxaAA: b.taxaAA || (banco && banco.taxaRefAA) });
  if (!sim) return erro(res, 400, 'valor_invalido', 'Informe o valor do imóvel em R$.');
  res.json({ banco: banco ? banco.nome : null, simulacao: sim, aviso: 'Simulação ilustrativa. Taxa, CET, seguros e aprovação dependem do banco.' });
}));

module.exports = r;

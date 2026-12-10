// IR DESK · Fase 2 (Sandbox). Três portas separadas (PDF "Portal de Sócios Investidores"):
//  • /painel  → só INVESTOR_PARTNER (e só com a feature flag ligada)
//  • /fin/*   → FINANCEIRO (fechamento mensal, parâmetros) e o Fundador (depois do PIN)
//  • /admin/* → só o Fundador, depois do PIN (cadastro de sócios, percentuais, flag/modo)
const r = require('express').Router();
const { exigirLogin } = require('../auth');
const { erro, rota } = require('../util');
const V = require('../validacao');
const FUN = require('../fundador');
const IRD = require('../irdesk');
const REC = require('../receitas');

const por = req => (req.usuario.perfil === 'founder_admin' ? 'Fundador' : (IRD.porId(req.store.db, req.usuario.id) || {}).nome || 'Financeiro');
const comPin = (req, res, next) => {
  if (req.usuario.perfil === 'founder_admin') return FUN.deskValido(req.headers['x-desk-token']) ? next() : erro(res, 401, 'pin_necessario', 'Digite o PIN executivo para continuar.');
  const c = IRD.porId(req.store.db, req.usuario.id);   // financeiro: a conta precisa continuar ativa
  return c && c.ativo ? next() : erro(res, 403, 'sem_permissao', 'Conta inativa.');
};
const tratar = fn => rota(async (req, res) => { try { await fn(req, res); } catch (e) { if (e && e.codigo) return erro(res, 400, e.codigo, e.message); throw e; } });
const estadoFin = db => { const d = IRD.estado(db); return { modo: d.modo, flag: d.flag, cambio: d.cambio, parametros: d.parametros, pctTotal: IRD.pctTotal(db), meses: IRD.resumoMeses(db), log: d.log.slice(0, 60) }; };

// GET /api/irdesk/painel?mes=2026-12|acumulado — painel do sócio (só a própria participação)
r.get('/painel', exigirLogin('investor_partner'), rota(async (req, res) => {
  const db = req.store.db, d = IRD.estado(db), c = IRD.porId(db, req.usuario.id);
  if (!c || !c.ativo) return erro(res, 403, 'sem_permissao', 'Conta de sócio inativa.');
  if (!d.flag) return erro(res, 403, 'irdesk_desligado', 'O IR Desk ainda não foi liberado.');
  res.json(IRD.painelSocio(db, c, String(req.query.mes || 'acumulado')));
}));

// ---------- financeiro (e Fundador) ----------
r.get('/fin/estado', exigirLogin('financeiro', 'founder_admin'), comPin, rota(async (req, res) => res.json(estadoFin(req.store.db))));
r.put('/fin/parametros/:id', exigirLogin('financeiro', 'founder_admin'), comPin, tratar(async (req, res) => { IRD.editarParametro(req.store.db, req.params.id, (req.body || {}).pct, por(req)); await req.store.salvar(); res.json(estadoFin(req.store.db)); }));
r.post('/fin/parametros/:id/validar', exigirLogin('financeiro', 'founder_admin'), comPin, tratar(async (req, res) => { IRD.validarParametro(req.store.db, req.params.id, por(req)); await req.store.salvar(); res.json(estadoFin(req.store.db)); }));
r.put('/fin/fechamento/:mes', exigirLogin('financeiro', 'founder_admin'), comPin, tratar(async (req, res) => { IRD.definirDespesas(req.store.db, req.params.mes, (req.body || {}).despesasFixas, por(req)); await req.store.salvar(); res.json(estadoFin(req.store.db)); }));
r.post('/fin/fechamento/:mes/fechar', exigirLogin('financeiro', 'founder_admin'), comPin, tratar(async (req, res) => { IRD.fechar(req.store.db, req.params.mes, por(req)); await req.store.salvar(); res.json(estadoFin(req.store.db)); }));
r.post('/fin/fechamento/:mes/auditar', exigirLogin('founder_admin'), comPin, tratar(async (req, res) => { IRD.auditar(req.store.db, req.params.mes, 'Fundador'); await req.store.salvar(); res.json(estadoFin(req.store.db)); }));
r.post('/fin/fechamento/:mes/reabrir', exigirLogin('founder_admin'), comPin, tratar(async (req, res) => { IRD.reabrir(req.store.db, req.params.mes, 'Fundador'); await req.store.salvar(); res.json(estadoFin(req.store.db)); }));

// ---------- Fundador: IR Admin ----------
const estadoAdmin = db => { const d = IRD.estado(db); return { ...estadoFin(db), contas: d.contas.map(IRD.adminConta), somaPercentuais: IRD.somaPercentuais(db) }; };
r.get('/admin/estado', exigirLogin('founder_admin'), comPin, rota(async (req, res) => res.json(estadoAdmin(req.store.db))));
// POST /admin/config { flag?, modo? } — feature flag (liga o painel dos sócios) e modo (sandbox = soma simulados; real = só faturamento real)
r.post('/admin/config', exigirLogin('founder_admin'), comPin, rota(async (req, res) => {
  const d = IRD.estado(req.store.db), b = req.body || {};
  if (typeof b.flag === 'boolean') { d.flag = b.flag; IRD.log(req.store.db, 'Fundador', 'Feature flag do IR Desk: ' + (b.flag ? 'LIGADA' : 'desligada')); }
  if (['sandbox', 'real'].includes(b.modo)) { d.modo = b.modo; IRD.log(req.store.db, 'Fundador', 'Modo do IR Desk: ' + b.modo); }
  await req.store.salvar(); res.json(estadoAdmin(req.store.db));
}));
// POST /admin/contas { nome, email, papel: investor_partner|financeiro, percentual? } → cria a conta e devolve a senha temporária UMA vez
r.post('/admin/contas', exigirLogin('founder_admin'), comPin, rota(async (req, res) => {
  const b = req.body || {}, db = req.store.db, em = String(b.email || '').trim().toLowerCase();
  if (!String(b.nome || '').trim()) return erro(res, 400, 'nome_obrigatorio', 'Informe o nome.');
  if (!V.email(em)) return erro(res, 400, 'email_invalido', 'Informe um e-mail válido.');
  if (!IRD.PAPEIS.includes(b.papel)) return erro(res, 400, 'papel_invalido', 'Escolha o tipo de conta.');
  if (em === FUN.email() || IRD.achar(db, em) || db.usuarios.some(u => u.email === em)) return erro(res, 409, 'email_em_uso', 'Este e-mail já tem conta.');
  const pct = Number(b.percentual) || 0;
  if (b.papel === 'investor_partner') {
    if (!(pct > 0 && pct <= 100)) return erro(res, 400, 'pct_invalido', 'Informe a participação (entre 0,01 e 100%).');
    if (IRD.somaPercentuais(db) + pct > 100) return erro(res, 400, 'soma_invalida', 'A soma das participações não pode passar de 100%.');
  }
  const { conta, senha } = await IRD.criarConta(db, { nome: b.nome, email: em, papel: b.papel, percentual: pct });
  IRD.log(db, 'Fundador', `Conta criada: ${conta.papel} (${conta.nome})`); await req.store.salvar();
  res.status(201).json({ conta: IRD.adminConta(conta), senhaTemporaria: senha, estado: estadoAdmin(db) });
}));
// PUT /admin/contas/:id { percentual?, ativo? }
r.put('/admin/contas/:id', exigirLogin('founder_admin'), comPin, rota(async (req, res) => {
  const db = req.store.db, c = IRD.porId(db, req.params.id), b = req.body || {};
  if (!c) return erro(res, 404, 'nao_encontrado', 'Conta não encontrada.');
  if (b.percentual !== undefined && c.papel === 'investor_partner') {
    const pct = Number(b.percentual);
    if (!(pct > 0 && pct <= 100)) return erro(res, 400, 'pct_invalido', 'Informe a participação (entre 0,01 e 100%).');
    if (c.ativo && IRD.somaPercentuais(db, c.id) + pct > 100) return erro(res, 400, 'soma_invalida', 'A soma das participações não pode passar de 100%.');
    c.percentual = Math.round(pct * 100) / 100; IRD.log(db, 'Fundador', `Participação de ${c.nome}: ${c.percentual}%`);
  }
  if (typeof b.ativo === 'boolean') {
    if (b.ativo && c.papel === 'investor_partner' && IRD.somaPercentuais(db, c.id) + c.percentual > 100) return erro(res, 400, 'soma_invalida', 'A soma das participações não pode passar de 100%.');
    c.ativo = b.ativo; IRD.log(db, 'Fundador', `Conta ${c.nome}: ${b.ativo ? 'ativada' : 'desativada'}`);
  }
  await req.store.salvar(); res.json(estadoAdmin(db));
}));
// POST /admin/contas/:id/senha → nova senha temporária (mostrada UMA vez) e novo cadastro do aplicativo autenticador
r.post('/admin/contas/:id/senha', exigirLogin('founder_admin'), comPin, rota(async (req, res) => {
  const db = req.store.db, c = IRD.porId(db, req.params.id);
  if (!c) return erro(res, 404, 'nao_encontrado', 'Conta não encontrada.');
  const senha = await IRD.redefinirSenha(c); IRD.log(db, 'Fundador', `Nova senha temporária para ${c.nome}`); await req.store.salvar();
  res.json({ senhaTemporaria: senha, estado: estadoAdmin(db) });
}));

module.exports = r;

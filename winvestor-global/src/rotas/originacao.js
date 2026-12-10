// EXEC DESK · IA — só o Fundador (papel founder_admin) e só depois do PIN executivo. Nunca envia mensagens externas: só pesquisa e organiza.
// Camadas: 1) papel founder_admin no token · 2) PIN de 6 dígitos → "desk token" de 30 min (cabeçalho X-Desk-Token) · 3) tudo registrado no log de auditoria (banco).
const r = require('express').Router();
const { exigirLogin } = require('../auth');
const { erro, rota, agora } = require('../util');
const O = require('../originacao');
const FUN = require('../fundador');
const REC = require('../receitas');

const STATUS = ['Mapeado', 'Dossiê preparado', 'Em contato', 'Parceiro ativo'];
const dados = req => (req.store.db.originacao = req.store.db.originacao || { crm: [], log: [] });
const txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n || 200);
const registrar = (req, acao, comando, fontes) => { const d = dados(req); d.log.unshift({ em: agora(), acao: txt(acao, 200), comando: txt(comando, 600), fontes: txt(fontes, 400) }); d.log = d.log.slice(0, 1000); };

r.use(exigirLogin('founder_admin'));

// GET /api/originacao/status → { ligada, provedor, pinConfigurado }
r.get('/status', (_req, res) => res.json({ ligada: O.ligada(), provedor: O.provedor(), pinConfigurado: FUN.pinLigado() }));

// POST /api/originacao/pin { pin } → { deskToken } (vale 8 h: o PIN é pedido uma vez por sessão). 5 erros bloqueiam por 15 min.
r.post('/pin', rota(async (req, res) => {
  if (!FUN.pinLigado()) return erro(res, 503, 'pin_desligado', 'O PIN executivo ainda não foi configurado na Vercel (FUNDADOR_PIN).');
  const st = FUN.estado(req.store.db);
  if (FUN.bloqueado(st, 'pinBloqueioAte')) return erro(res, 429, 'bloqueado', `Muitas tentativas. Tente de novo em ${FUN.restaMin(st, 'pinBloqueioAte')} min.`);
  if (!FUN.pinOk(String((req.body || {}).pin || ''))) {
    FUN.falha(st, 'pinFalhas', 'pinBloqueioAte'); registrar(req, 'PIN executivo incorreto'); await req.store.salvar();
    return erro(res, 401, 'pin_invalido', 'PIN incorreto.');
  }
  st.pinFalhas = 0; st.pinBloqueioAte = 0; registrar(req, 'EXEC DESK desbloqueado (PIN)'); await req.store.salvar();
  res.json({ deskToken: FUN.novoDesk(), minutos: 480 });
}));

// a partir daqui: só com o PIN já digitado
r.use((req, res, next) => (FUN.deskValido(req.headers['x-desk-token']) ? next() : erro(res, 401, 'pin_necessario', 'Digite o PIN executivo para continuar.')));

// POST /api/originacao/mapear { comando }
r.post('/mapear', async (req, res) => {
  try {
    const out = await O.mapear(req, (req.body || {}).comando);
    registrar(req, 'Mapeamento por IA (' + out.provedor + ')', (req.body || {}).comando, 'Fontes: ' + (out.fontes.length ? out.fontes.slice(0, 5).join(', ') : 'base interna'));
    await req.store.salvar();
    res.json(out);
  } catch (e) { res.status(e.status || 500).json({ erro: e.codigo || 'erro', mensagem: e.mensagem || 'Erro ao mapear.' }); }
});

// GET /api/originacao/dados → { crm, log }
r.get('/dados', (req, res) => { const d = dados(req); res.json({ crm: d.crm, log: d.log.slice(0, 200), status: STATUS }); });

// POST /api/originacao/crm { itens: [{ nome, local, esp, canal, polo, resp, exemplo }] } → salva no CRM (status inicial "Mapeado")
r.post('/crm', rota(async (req, res) => {
  const itens = Array.isArray((req.body || {}).itens) ? req.body.itens.slice(0, 50) : [];
  if (!itens.length) return erro(res, 400, 'sem_itens', 'Nada para salvar.');
  const d = dados(req); let n = 0;
  itens.forEach(x => {
    const nome = txt(x.nome, 160); if (!nome) return;
    d.crm.unshift({ id: Date.now() * 1000 + Math.floor(Math.random() * 1000) + n, nome, local: txt(x.local, 160), esp: txt(x.esp, 160), canal: txt(x.canal, 200), resp: txt(x.resp, 300), polo: txt(x.polo, 80) || '—', status: STATUS[0], exemplo: !!x.exemplo, em: agora() });
    n++;
  });
  d.crm = d.crm.slice(0, 2000);
  registrar(req, `Salvou ${n} no CRM de Originação Global`);
  await req.store.salvar();
  res.status(201).json({ crm: d.crm, log: d.log.slice(0, 200) });
}));

// PUT /api/originacao/crm/:id { status }
r.put('/crm/:id', rota(async (req, res) => {
  const d = dados(req), it = d.crm.find(x => String(x.id) === String(req.params.id));
  if (!it) return erro(res, 404, 'nao_encontrado', 'Instituição não encontrada no CRM.');
  const status = (req.body || {}).status;
  if (!STATUS.includes(status)) return erro(res, 400, 'status_invalido', 'Status inválido.');
  const antes = it.status; it.status = status;
  registrar(req, `CRM: ${it.nome} · ${antes} → ${status}`);
  await req.store.salvar();
  res.json({ crm: d.crm, log: d.log.slice(0, 200) });
}));

// POST /api/originacao/log { acao, comando, fontes } — ações feitas na tela (rascunho, cópia para envio manual, Pitch Safe)
r.post('/log', rota(async (req, res) => {
  const b = req.body || {}; if (!txt(b.acao)) return erro(res, 400, 'acao_obrigatoria', 'Informe a ação.');
  registrar(req, b.acao, b.comando, b.fontes); await req.store.salvar();
  res.json({ ok: true });
}));

// ---------- IR Admin (Fase 1): leitura do livro de receitas. Só o Fundador, depois do PIN. Valores simulados enquanto o pagamento for simulado. ----------
// GET /api/originacao/receitas → { registros (últimos 100), resumoTudo (inclui simulados e testes), resumoReal (só reais) }
r.get('/receitas', (req, res) => {
  const lista = req.store.db.receitas || [];
  res.json({ registros: lista.slice(-100).reverse(), total: lista.length, resumoTudo: REC.resumo(req.store.db, { incluirSimulados: true }), resumoReal: REC.resumo(req.store.db) });
});
// POST /api/originacao/receitas/teste → cria um registro de TESTE (simulado) para conferir a tela; fica marcado e pode ser removido
r.post('/receitas/teste', rota(async (req, res) => {
  const P = [['Brasil', 'proprietario', 'ANUNCIO', 129], ['EUA', 'corretor', 'ANUNCIO', 99], ['EAU', 'imobiliaria', 'COMISSAO', 840], ['Portugal', 'incorporador', 'ANUNCIO', 250], ['Japão', 'empreendedor', 'ANUNCIO', 420], ['Espanha', 'corretor', 'COMISSAO', 610]];
  const x = P[Math.floor(Math.random() * P.length)];
  REC.registrar(req.store.db, { ref: 'teste:' + Date.now() + Math.floor(Math.random() * 1000), paisOrigem: x[0], perfilCliente: x[1], linhaReceita: x[2], valorBrutoUSD: x[3], descricao: 'REGISTRO DE TESTE (simulado)', usuarioId: req.usuario.id, simulado: true, teste: true });
  registrar(req, 'IR Admin: registro de teste criado'); await req.store.salvar();
  res.status(201).json({ ok: true });
}));
// DELETE /api/originacao/receitas/teste → remove SÓ os registros marcados como teste (os demais nunca são apagados por aqui)
r.delete('/receitas/teste', rota(async (req, res) => {
  const antes = (req.store.db.receitas || []).length;
  req.store.db.receitas = (req.store.db.receitas || []).filter(x => !x.teste);
  registrar(req, `IR Admin: ${antes - req.store.db.receitas.length} registro(s) de teste removido(s)`); await req.store.salvar();
  res.json({ removidos: antes - req.store.db.receitas.length });
}));

module.exports = r;

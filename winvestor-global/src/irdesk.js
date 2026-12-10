// IR DESK · FASE 2 (Sandbox, feature flag DESLIGADA, dados simulados) — PDFs "Portal de Sócios Investidores" e "Definições para a Fase 2".
// Perfis: INVESTOR_PARTNER (sócio: vê só a própria participação) e FINANCEIRO (fecha o mês). O Fundador cadastra contas/percentuais, liga a flag e audita.
// Regras da diretoria:
//  • Resultado distribuível = Receita Bruta − impostos − taxas de meio de pagamento − custos/despesas operacionais − reservas de governança (CACC).
//  • Cálculo automático por parâmetros configuráveis (TODOS provisórios, marcados "a validar"); o financeiro fecha o mês; o Fundador audita.
//  • Cada sócio enxerga apenas a própria participação (nunca o cap table).
// Estado no banco: db.irdesk = { flag, modo, cambio, contas, parametros, fechamentos, log }.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { hashSenha, conferirSenha } = require('./auth');
const TOTP = require('./totp');

const SEGREDO = process.env.JWT_SEGREDO || 'troque-este-segredo-em-producao';
const PAPEIS = ['investor_partner', 'financeiro'];
const MAX_FALHAS = 5, BLOQUEIO_MS = 15 * 60 * 1000;
const arred = v => Math.round(v * 100) / 100;

// Parâmetros provisórios (valores de EXEMPLO, "a validar" pelo departamento financeiro/contábil e pela governança)
const PARAMETROS_PADRAO = [
  { id: 'impostos', nome: 'Impostos', tipo: 'imposto', pct: 6 },
  { id: 'pagamento', nome: 'Taxas de meio de pagamento', tipo: 'pagamento', pct: 3 },
  { id: 'operacional', nome: 'Custos e despesas operacionais', tipo: 'operacional', pct: 15 },
  { id: 'governanca', nome: 'Reservas de governança (CACC)', tipo: 'governanca', pct: 5 }
];

function estado(db) {
  const d = (db.irdesk = db.irdesk || {});
  if (typeof d.flag !== 'boolean') d.flag = false;                       // feature flag: desligada até o faturamento real
  if (!['sandbox', 'real'].includes(d.modo)) d.modo = 'sandbox';         // sandbox = soma simulados e testes; real = só faturamento real
  if (!d.cambio) d.cambio = 5.3;                                         // câmbio de REFERÊNCIA USD→BRL (Sandbox)
  d.contas = d.contas || []; d.fechamentos = d.fechamentos || []; d.log = d.log || [];
  if (!d.parametros || !d.parametros.length) d.parametros = PARAMETROS_PADRAO.map(p => ({ ...p, status: 'a_validar', por: '', em: '' }));
  return d;
}
const log = (db, por, acao) => { const d = estado(db); d.log.unshift({ em: new Date().toISOString(), por: String(por || ''), acao: String(acao).slice(0, 200) }); d.log = d.log.slice(0, 300); };
const pctTotal = db => arred(estado(db).parametros.reduce((s, p) => s + p.pct, 0));

// ---------- contas ----------
const achar = (db, email) => estado(db).contas.find(c => c.email === String(email || '').trim().toLowerCase());
const porId = (db, id) => estado(db).contas.find(c => c.id === id);
const publicoConta = c => ({ id: c.id, nome: c.nome, email: c.email, perfil: c.papel, perfis: [c.papel], tipoPessoa: 'pf', nivel: 2, pais: '', emailVerificado: true });
const adminConta = c => ({ id: c.id, nome: c.nome, email: c.email, papel: c.papel, percentual: c.percentual, ativo: c.ativo, totpAtivo: !!(c.totp && c.totp.ativo), criadoEm: c.criadoEm });
const senhaTemporaria = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from(crypto.randomBytes(12), b => A[b % A.length]).join(''); };
const somaPercentuais = (db, exceto) => arred(estado(db).contas.filter(c => c.papel === 'investor_partner' && c.ativo && c.id !== exceto).reduce((s, c) => s + c.percentual, 0));

async function criarConta(db, { nome, email, papel, percentual }) {
  const senha = senhaTemporaria();
  const c = { id: 'ird_' + crypto.randomBytes(5).toString('hex'), nome: String(nome).trim().slice(0, 80), email: String(email).trim().toLowerCase(), papel, percentual: papel === 'investor_partner' ? arred(Number(percentual) || 0) : 0, ativo: true, senhaHash: await hashSenha(senha), totp: null, falhas: 0, bloqueioAte: 0, criadoEm: new Date().toISOString() };
  estado(db).contas.push(c);
  return { conta: c, senha };
}
async function redefinirSenha(c) { const senha = senhaTemporaria(); c.senhaHash = await hashSenha(senha); c.totp = null; c.falhas = 0; c.bloqueioAte = 0; return senha; }   // nova senha também zera o 2FA (novo cadastro do aplicativo)
const senhaOk = (c, senha) => conferirSenha(String(senha || ''), c.senhaHash);
const bloqueada = c => (c.bloqueioAte || 0) > Date.now();
const restaMin = c => Math.max(1, Math.ceil((c.bloqueioAte - Date.now()) / 60000));
function falha(c) { c.falhas = (c.falhas || 0) + 1; if (c.falhas >= MAX_FALHAS) { c.bloqueioAte = Date.now() + BLOQUEIO_MS; c.falhas = 0; } }
const novoDesafio = c => jwt.sign({ tipo: 'desafio2fa', sub: c.id }, SEGREDO, { expiresIn: '5m' });

// ---------- cálculo ----------
const SEGMENTOS = { proprietario: 'proprietarios', corretor: 'corretores', imobiliaria: 'imobiliarias', incorporador: 'incorporadoras', empreendedor: 'incorporadoras' };
const mesRe = /^\d{4}-(0[1-9]|1[0-2])$/;
const mesAtual = () => new Date().toISOString().slice(0, 7);
const mesDe = r => String(r.em || '').slice(0, 7);

function registros(db) {
  const real = estado(db).modo === 'real';
  return (db.receitas || []).filter(r => !r.incompleto && (!real || (!r.simulado && !r.teste)));
}
const fechamentoDe = (db, mes) => estado(db).fechamentos.find(f => f.mes === mes);

// apuração de um mês: usa o retrato (snapshot) dos parâmetros se o mês já foi fechado
function calcularMes(db, mes) {
  const f = fechamentoDe(db, mes);
  if (f && f.snapshot) return { ...f.snapshot.calculo, status: f.status, despesasFixas: f.despesasFixas, fechadoEm: f.fechadoEm || '', auditadoEm: f.auditadoEm || '' };
  const d = estado(db), rs = registros(db).filter(r => mesDe(r) === mes);
  return apurar(rs, d.parametros, f ? f.despesasFixas : 0, mes, 'em_apuracao', f);
}
function apurar(rs, parametros, despesasFixas, mes, status, f) {
  const bruto = arred(rs.reduce((s, r) => s + r.valor_bruto_usd, 0));
  const ded = {}; let liquidoAntesGov = bruto;
  parametros.forEach(p => { ded[p.id] = arred(bruto * p.pct / 100); });
  const gov = parametros.filter(p => p.tipo === 'governanca').reduce((s, p) => s + ded[p.id], 0);
  const outras = parametros.filter(p => p.tipo !== 'governanca').reduce((s, p) => s + ded[p.id], 0);
  const fixas = arred(Number(despesasFixas) || 0);
  liquidoAntesGov = arred(bruto - outras - fixas);                       // Resultado líquido / EBITDA (a validar)
  const distribuivel = Math.max(0, arred(liquidoAntesGov - gov));
  const somaLinha = l => arred(rs.filter(r => r.linha_receita === l).reduce((s, r) => s + r.valor_bruto_usd, 0));
  return { mes, bruto, deducoes: ded, despesasFixas: fixas, resultadoLiquido: liquidoAntesGov, reservasGovernanca: arred(gov), distribuivel, anuncios: somaLinha('ANUNCIO'), comissoes: somaLinha('COMISSAO'), registros: rs.length, status: status || 'em_apuracao', despesasFixasValor: fixas, fechadoEm: (f && f.fechadoEm) || '', auditadoEm: (f && f.auditadoEm) || '' };
}
function meses(db) {
  const s = new Set([mesAtual()]);
  registros(db).forEach(r => { const m = mesDe(r); if (mesRe.test(m)) s.add(m); });
  estado(db).fechamentos.forEach(f => s.add(f.mes));
  return [...s].sort().reverse();
}
const resumoMeses = db => meses(db).map(m => calcularMes(db, m));

function definirDespesas(db, mes, valor, por) {
  if (!mesRe.test(mes)) throw Object.assign(new Error('Mês inválido.'), { codigo: 'mes_invalido' });
  const v = Number(valor); if (!Number.isFinite(v) || v < 0 || v > 1e9) throw Object.assign(new Error('Informe um valor de despesas entre 0 e 1.000.000.000.'), { codigo: 'valor_invalido' });
  let f = fechamentoDe(db, mes); if (!f) { f = { mes, status: 'em_apuracao', despesasFixas: 0 }; estado(db).fechamentos.push(f); }
  if (f.status !== 'em_apuracao') throw Object.assign(new Error('Este mês já foi fechado. Peça ao Fundador para reabrir.'), { codigo: 'mes_fechado' });
  f.despesasFixas = arred(v); log(db, por, `Despesas fixas de ${mes}: US$ ${f.despesasFixas}`); return f;
}
function fechar(db, mes, por) {
  if (!mesRe.test(mes)) throw Object.assign(new Error('Mês inválido.'), { codigo: 'mes_invalido' });
  let f = fechamentoDe(db, mes); if (!f) { f = { mes, status: 'em_apuracao', despesasFixas: 0 }; estado(db).fechamentos.push(f); }
  if (f.status !== 'em_apuracao') throw Object.assign(new Error('Este mês já está fechado.'), { codigo: 'mes_fechado' });
  const d = estado(db), rs = registros(db).filter(r => mesDe(r) === mes);
  f.snapshot = { parametros: d.parametros.map(p => ({ ...p })), modo: d.modo, calculo: apurar(rs, d.parametros, f.despesasFixas, mes, 'fechado', f) };
  f.status = 'fechado'; f.fechadoPor = por; f.fechadoEm = new Date().toISOString(); f.snapshot.calculo.status = 'fechado'; f.snapshot.calculo.fechadoEm = f.fechadoEm;
  log(db, por, `Fechou o mês ${mes}`); return f;
}
function auditar(db, mes, por) {
  const f = fechamentoDe(db, mes);
  if (!f || f.status !== 'fechado') throw Object.assign(new Error('Só um mês fechado pelo financeiro pode ser auditado.'), { codigo: 'mes_nao_fechado' });
  f.status = 'auditado'; f.auditadoPor = por; f.auditadoEm = new Date().toISOString();
  f.snapshot.calculo.status = 'auditado'; f.snapshot.calculo.auditadoEm = f.auditadoEm;
  log(db, por, `Fundador auditou o mês ${mes}`); return f;
}
function reabrir(db, mes, por) {
  const f = fechamentoDe(db, mes);
  if (!f || f.status === 'em_apuracao') throw Object.assign(new Error('Este mês já está em apuração.'), { codigo: 'mes_aberto' });
  f.status = 'em_apuracao'; delete f.snapshot; f.fechadoEm = ''; f.auditadoEm = '';
  log(db, por, `Fundador reabriu o mês ${mes}`); return f;
}
function editarParametro(db, id, pct, por) {
  const d = estado(db), p = d.parametros.find(x => x.id === id);
  if (!p) throw Object.assign(new Error('Parâmetro não encontrado.'), { codigo: 'nao_encontrado' });
  const v = Number(pct); if (!Number.isFinite(v) || v < 0 || v > 100) throw Object.assign(new Error('O percentual deve estar entre 0 e 100.'), { codigo: 'pct_invalido' });
  const antes = p.pct; p.pct = arred(v);
  if (pctTotal(db) > 100) { p.pct = antes; throw Object.assign(new Error('A soma dos percentuais não pode passar de 100%.'), { codigo: 'soma_invalida' }); }
  p.status = 'a_validar'; p.por = ''; p.em = '';
  log(db, por, `Parâmetro "${p.nome}": ${antes}% → ${p.pct}% (a validar)`); return p;
}
function validarParametro(db, id, por) {
  const p = estado(db).parametros.find(x => x.id === id);
  if (!p) throw Object.assign(new Error('Parâmetro não encontrado.'), { codigo: 'nao_encontrado' });
  p.status = 'validado'; p.por = String(por || ''); p.em = new Date().toISOString();
  log(db, por, `Parâmetro "${p.nome}" validado (${p.pct}%)`); return p;
}

// ---------- painel do sócio (só a PRÓPRIA participação) ----------
function painelSocio(db, conta, mes) {
  const d = estado(db), todos = resumoMeses(db);
  const acumulado = mes === 'acumulado' || !mesRe.test(mes || '');
  const sel = acumulado ? null : calcularMes(db, mes);
  const soma = k => arred(todos.reduce((s, m) => s + (m[k] || 0), 0));
  const base = acumulado ? { bruto: soma('bruto'), resultadoLiquido: soma('resultadoLiquido'), distribuivel: soma('distribuivel'), anuncios: soma('anuncios'), comissoes: soma('comissoes'), reservasGovernanca: soma('reservasGovernanca') } : sel;
  const status = acumulado ? (todos.length && todos.every(m => m.status === 'auditado') ? 'auditado' : (todos.some(m => m.status === 'em_apuracao') ? 'em_apuracao' : 'fechado')) : sel.status;
  const rs = registros(db).filter(r => acumulado || mesDe(r) === mes);
  const seg = {}; rs.forEach(r => { const k = SEGMENTOS[r.perfil_cliente] || 'outros'; (seg[k] = seg[k] || { valor: 0, n: 0 }); seg[k].valor += r.valor_bruto_usd; seg[k].n++; });
  const totSeg = Object.values(seg).reduce((s, x) => s + x.valor, 0) || 1;
  const segmentos = ['proprietarios', 'corretores', 'imobiliarias', 'incorporadoras'].map(k => { const x = seg[k] || { valor: 0, n: 0 }; return { seg: k, valor: arred(x.valor), pct: Math.round(x.valor / totSeg * 1000) / 10, ticketMedio: x.n ? arred(x.valor / x.n) : 0, n: x.n }; });
  const pa = {}; rs.forEach(r => { const k = r.pais_codigo || r.pais_origem; const x = (pa[k] = pa[k] || { codigo: r.pais_codigo || '', pais: r.pais_origem, anunciosPagos: 0, receitaAnuncios: 0, receitaComissoes: 0 }); if (r.linha_receita === 'ANUNCIO') { x.anunciosPagos++; x.receitaAnuncios += r.valor_bruto_usd; } else x.receitaComissoes += r.valor_bruto_usd; });
  const paises = Object.values(pa).map(x => ({ ...x, receitaAnuncios: arred(x.receitaAnuncios), receitaComissoes: arred(x.receitaComissoes), total: arred(x.receitaAnuncios + x.receitaComissoes) })).sort((a, b) => b.total - a.total).slice(0, 10);
  const evolucao = todos.slice(0, 6).reverse().map(m => ({ mes: m.mes, anuncios: m.anuncios, comissoes: m.comissoes }));
  const pct = conta.percentual || 0;
  const mesCorrente = calcularMes(db, mesAtual());
  return {
    sandbox: d.modo === 'sandbox', mes: acumulado ? 'acumulado' : mes, meses: todos.map(m => m.mes), status, cambio: d.cambio,
    minhaParticipacao: { percentual: pct },                                           // NUNCA o cap table
    cartoes: { receitaTotalMes: mesCorrente.bruto, receitaTotalAcumulada: soma('bruto'), anuncios: base.anuncios, comissoes: base.comissoes, provento: arred(base.distribuivel * pct / 100) },
    bloco: { bruta: base.bruto, resultadoLiquido: base.resultadoLiquido, distribuivel: base.distribuivel, proventoEstimado: arred(base.distribuivel * pct / 100) },
    evolucao, segmentos, paises
  };
}

module.exports = { PAPEIS, PARAMETROS_PADRAO, estado, log, pctTotal, achar, porId, publicoConta, adminConta, criarConta, redefinirSenha, senhaOk, bloqueada, restaMin, falha, novoDesafio, somaPercentuais, calcularMes, resumoMeses, definirDespesas, fechar, auditar, reabrir, editarParametro, validarParametro, painelSocio, TOTP, mesRe, mesAtual };

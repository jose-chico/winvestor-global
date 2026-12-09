// REGISTRO DE RECEITAS · Fase 1 do IR Desk (PDF "Portal de Sócios Investidores").
// Regra da diretoria: TODA cobrança/receita gravada no banco já leva 4 metadados obrigatórios desde o dia 1:
//   pais_origem · perfil_cliente · linha_receita (ANUNCIO | COMISSAO) · valor_liquido_usd
// Ainda não há tela: o painel dos sócios (Fase 2) lê estes registros depois, por feature flag.
// Registros são só de acréscimo (livro-razão): nunca editados nem apagados por aqui.
// "simulado: true" enquanto o pagamento for simulado: o painel futuro NÃO soma registros simulados como faturamento real.
const DEMANDA = require('./demanda');

const LINHAS = ['ANUNCIO', 'COMISSAO'];
const PERFIS = ['proprietario', 'corretor', 'imobiliaria', 'incorporador', 'empreendedor'];
// código do país (BR, US, AE, PT, ES, JP, CH…) a partir do nome usado nos anúncios
const CODIGOS = { Brasil: 'BR', EUA: 'US', Portugal: 'PT', Espanha: 'ES', EAU: 'AE', 'Arábia Saudita': 'SA', 'Japão': 'JP', 'Índia': 'IN', Argentina: 'AR', Uruguai: 'UY', Chile: 'CL', Paraguai: 'PY', 'Colômbia': 'CO', 'México': 'MX', 'Canadá': 'CA', 'Reino Unido': 'GB', 'França': 'FR', 'Itália': 'IT', Alemanha: 'DE', 'Suíça': 'CH', Irlanda: 'IE', Catar: 'QA', Singapura: 'SG', 'Austrália': 'AU', Angola: 'AO', 'África do Sul': 'ZA' };

// aceita "Brasil", "Brazil", "EUA", "Estados Unidos", "USA"… e devolve { pais (nome padrão), codigo }
function normalizarPais(txt) {
  const t = String(txt || '').trim(); if (!t) return { pais: '', codigo: '' };
  const id = DEMANDA.paisNoTexto ? DEMANDA.paisNoTexto(t) : null;
  const achado = id || (DEMANDA.PAISES.find(p => p.id.toLowerCase() === t.toLowerCase()) || {}).id;
  return achado ? { pais: achado, codigo: CODIGOS[achado] || '' } : { pais: t.slice(0, 80), codigo: '' };
}

const TAXA_PCT = () => Math.min(100, Math.max(0, Number(process.env.RECEITA_TAXA_PCT) || 0));   // tributos/tarifas a descontar do bruto (ainda a definir pela diretoria: padrão 0)
const arred = v => Math.round(v * 100) / 100;

// Grava uma receita. Lança erro se faltar algum dos 4 metadados (uso direto); use registrarSeguro nas rotas.
function registrar(db, d) {
  const { pais, codigo } = normalizarPais(d.paisOrigem);
  const linha = String(d.linhaReceita || '').toUpperCase();
  const perfil = String(d.perfilCliente || '').toLowerCase();
  const pctDeducoes = db.irdesk && db.irdesk.parametros && db.irdesk.parametros.length ? db.irdesk.parametros.reduce((s, p) => s + p.pct, 0) : TAXA_PCT();   // Fase 2: deduções = parâmetros configuráveis "a validar" (impostos, pagamento, custos, governança/CACC)
  const bruto = Number(d.valorBrutoUSD), taxas = d.taxasUSD != null ? Number(d.taxasUSD) : arred(bruto * pctDeducoes / 100);
  const liquido = d.valorLiquidoUSD != null ? Number(d.valorLiquidoUSD) : arred(bruto - taxas);
  const faltas = [];
  if (!pais) faltas.push('pais_origem');
  if (!PERFIS.includes(perfil)) faltas.push('perfil_cliente');
  if (!LINHAS.includes(linha)) faltas.push('linha_receita');
  if (!Number.isFinite(liquido) || liquido < 0) faltas.push('valor_liquido_usd');
  if (faltas.length) throw Object.assign(new Error('metadados_obrigatorios: ' + faltas.join(',')), { faltas });
  db.receitas = db.receitas || [];
  const ref = String(d.ref || '').slice(0, 80);
  if (ref && db.receitas.some(r => r.ref === ref && r.linha_receita === linha)) return db.receitas.find(r => r.ref === ref && r.linha_receita === linha);   // idempotente por referência
  const reg = {
    id: db.receitas.length + 1, em: new Date().toISOString(), ref,
    pais_origem: pais, pais_codigo: codigo, perfil_cliente: perfil, linha_receita: linha,
    valor_bruto_usd: arred(bruto), taxas_usd: arred(taxas), valor_liquido_usd: arred(liquido),
    moeda_original: String(d.moedaOriginal || 'USD').slice(0, 3), valor_original: Number.isFinite(Number(d.valorOriginal)) ? Number(d.valorOriginal) : null, cambio_usdbrl: d.cambio ? Number(d.cambio) : null,
    descricao: String(d.descricao || '').slice(0, 160), usuario_id: d.usuarioId || null, imovel_id: d.imovelId || null,
    simulado: d.simulado !== false, teste: !!d.teste, incompleto: false
  };
  db.receitas.push(reg);
  return reg;
}

// Nas rotas: NUNCA perder uma cobrança por falta de metadado. Se faltar, grava marcada como incompleta e avisa no log do servidor.
function registrarSeguro(db, d) {
  try { return registrar(db, d); }
  catch (e) {
    console.error('[receitas]', e.message);
    db.receitas = db.receitas || [];
    const bruto = Number(d.valorBrutoUSD) || 0;
    const reg = { id: db.receitas.length + 1, em: new Date().toISOString(), ref: String(d.ref || '').slice(0, 80), pais_origem: String(d.paisOrigem || ''), pais_codigo: '', perfil_cliente: String(d.perfilCliente || ''), linha_receita: String(d.linhaReceita || '').toUpperCase(), valor_bruto_usd: arred(bruto), taxas_usd: 0, valor_liquido_usd: arred(bruto), moeda_original: 'USD', valor_original: null, cambio_usdbrl: null, descricao: String(d.descricao || '').slice(0, 160), usuario_id: d.usuarioId || null, imovel_id: d.imovelId || null, simulado: d.simulado !== false, teste: !!d.teste, incompleto: true, faltas: e.faltas || [] };
    db.receitas.push(reg); return reg;
  }
}

// totais para o painel futuro (Fase 2): ignora simulados e incompletos, a menos que se peça
function resumo(db, { incluirSimulados = false } = {}) {
  const lista = (db.receitas || []).filter(r => !r.incompleto && (incluirSimulados || !r.simulado));
  const linhas = lista.reduce((m, r) => { m[r.linha_receita] = (m[r.linha_receita] || 0) + 1; return m; }, {});
  const soma = (chave, f) => lista.reduce((m, r) => { const k = f(r); m[k] = arred((m[k] || 0) + r.valor_liquido_usd); return m; }, {});
  return { total_liquido_usd: arred(lista.reduce((s, r) => s + r.valor_liquido_usd, 0)), por_linha: soma('l', r => r.linha_receita), por_perfil: soma('p', r => r.perfil_cliente), por_pais: soma('c', r => r.pais_origem), qtd_por_pais: lista.reduce((m, r) => { m[r.pais_origem] = (m[r.pais_origem] || 0) + 1; return m; }, {}), codigo_pais: lista.reduce((m, r) => { m[r.pais_origem] = r.pais_codigo; return m; }, {}), registros: lista.length, qtd_por_linha: linhas };
}

module.exports = { registrar, registrarSeguro, resumo, normalizarPais, LINHAS, PERFIS };

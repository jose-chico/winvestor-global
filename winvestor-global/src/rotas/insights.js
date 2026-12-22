// INSIGHTS (Research & Insights) — briefing da diretoria, 22/12.
//  • Público: lista só o que está "publicado", no idioma pedido (PT, EN, ES ou AR), sem misturar idiomas.
//  • Webhook (Make / Zapier): recebe rascunhos já filtrados pela IA (nota ≥ 8). Exige a chave INSIGHTS_WEBHOOK_CHAVE
//    (variável da Vercel) no cabeçalho "x-insights-chave". Sem a variável, o webhook fica desligado.
//  • Moderação (Founder ou Comitê): lista os rascunhos, publica em lote, descarta ou escreve um brief à mão.
//  • Direitos autorais: só guarda síntese própria (resumo curto) com a fonte e o link; texto longo é recusado.
const crypto = require('crypto');
const r = require('express').Router();
const { exigirLogin } = require('../auth');
const { erro, rota, agora } = require('../util');

const IDIOMAS = ['pt', 'en', 'es', 'ar'];
const CATEGORIAS = ['investimento_estrangeiro', 'rwa', 'agro', 'logistica', 'loteamentos', 'juros_cambio', 'regulacao', 'fluxos_globais', 'outros'];
const NOTA_MINIMA = 8;
const MAX_TITULO = 180, MAX_RESUMO = 1200;

const lista = req => (req.store.db.insights = req.store.db.insights || []);
const limpar = (v, max) => String(v == null ? '' : v).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const urlOk = v => { try { const u = new URL(String(v)); return /^https?:$/.test(u.protocol) ? u.toString().slice(0, 500) : ''; } catch (_) { return ''; } };
const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const publico = i => ({ id: i.id, titulo: i.titulo, resumo: i.resumo, fonte: i.fonte, fonteUrl: i.fonteUrl, idioma: i.idioma, categoria: i.categoria, publicadoEm: i.publicadoEm });

// valida e monta um item (usado pelo webhook e pelo cadastro manual)
function montar(b, origem) {
  b = b || {};
  const idioma = String(b.idioma || '').toLowerCase().slice(0, 2);
  const titulo = limpar(b.titulo, MAX_TITULO), resumo = limpar(b.resumo, MAX_RESUMO + 1), fonte = limpar(b.fonte, 120);
  if (!IDIOMAS.includes(idioma)) return { erro: ['idioma_invalido', 'Idioma deve ser pt, en, es ou ar.'] };
  if (titulo.length < 8) return { erro: ['titulo_curto', 'Informe um título objetivo.'] };
  if (resumo.length < 40) return { erro: ['resumo_curto', 'O resumo precisa ter pelo menos 40 caracteres.'] };
  if (resumo.length > MAX_RESUMO) return { erro: ['resumo_longo', `Publique só a síntese própria (até ${MAX_RESUMO} caracteres), com link para a fonte original.`] };
  if (!fonte) return { erro: ['fonte_obrigatoria', 'A fonte original é obrigatória.'] };
  const categoria = CATEGORIAS.includes(b.categoria) ? b.categoria : 'outros';
  return { item: { titulo, resumo, fonte, fonteUrl: urlOk(b.fonteUrl), idioma, categoria, nota: Math.max(0, Math.min(10, Number(b.nota) || 0)), origem, status: 'rascunho', criadoEm: agora() } };
}

// GET /api/insights?idioma=pt → publicados no idioma (mais recentes primeiro)
r.get('/', (req, res) => {
  const idioma = IDIOMAS.includes(String(req.query.idioma)) ? String(req.query.idioma) : 'pt';
  const itens = lista(req).filter(i => i.status === 'publicado' && i.idioma === idioma)
    .sort((a, b) => String(b.publicadoEm).localeCompare(String(a.publicadoEm))).slice(0, 30).map(publico);
  res.json({ itens });
});


// GET /api/insights/macro → Macro Snapshot (Banco Central, séries públicas SGS). Guarda 1 h na memória; se o Banco Central
// não responder, devolve o último valor conhecido ou campos vazios — a tela mostra "—" e nunca inventa número.
const SERIES = [['selic', 432, 'Meta Selic', '% a.a.'], ['cdi', 4389, 'CDI', '% a.a.'], ['ipca12', 13522, 'IPCA 12 meses', '%']];
let cacheMacro = { em: 0, itens: null };
async function lerSerie(codigo) {
  const r = await fetch(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${codigo}/dados/ultimos/1?formato=json`, { signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error('bcb ' + r.status);
  const d = (await r.json())[0]; const v = Number(String(d.valor).replace(',', '.'));
  if (!Number.isFinite(v)) throw new Error('valor');
  return { valor: v, data: d.data };
}
r.get('/macro', rota(async (_req, res) => {
  if (process.env.INSIGHTS_MACRO === 'off') return res.json({ itens: [], fonte: 'Banco Central do Brasil (SGS)' });
  if (cacheMacro.itens && Date.now() - cacheMacro.em < 3600e3) return res.json({ itens: cacheMacro.itens, fonte: 'Banco Central do Brasil (SGS)' });
  const itens = await Promise.all(SERIES.map(async ([id, cod, nome, unidade]) => {
    try { return { id, nome, unidade, ...(await lerSerie(cod)) }; }
    catch (_) { const antigo = (cacheMacro.itens || []).find(x => x.id === id); return antigo || { id, nome, unidade, valor: null, data: null }; }
  }));
  if (itens.some(i => i.valor != null)) cacheMacro = { em: Date.now(), itens };
  res.json({ itens, fonte: 'Banco Central do Brasil (SGS)' });
}));

// POST /api/insights/webhook  (Make / Zapier)  cabeçalho x-insights-chave
r.post('/webhook', rota(async (req, res) => {
  const chave = process.env.INSIGHTS_WEBHOOK_CHAVE || '';
  if (chave.length < 16) return erro(res, 503, 'webhook_desligado', 'Webhook não configurado (defina INSIGHTS_WEBHOOK_CHAVE com pelo menos 16 caracteres).');
  if (!igual(req.get('x-insights-chave') || '', chave)) return erro(res, 401, 'chave_invalida', 'Chave inválida.');
  const nota = Number((req.body || {}).nota);
  if (!(nota >= NOTA_MINIMA)) return res.json({ ignorado: true, motivo: `Nota abaixo de ${NOTA_MINIMA}: o conteúdo não vira rascunho.` });
  const m = montar(req.body, 'webhook'); if (m.erro) return erro(res, 400, ...m.erro);
  const pendentes = lista(req).filter(i => i.status === 'rascunho').length;
  if (pendentes >= 60) return erro(res, 429, 'fila_cheia', 'Há rascunhos demais aguardando aprovação. Aprove ou descarte antes de enviar novos.');
  const dup = lista(req).find(i => i.idioma === m.item.idioma && i.titulo.toLowerCase() === m.item.titulo.toLowerCase());
  if (dup) return res.json({ duplicado: true, id: dup.id });
  m.item.id = req.store.proximoId('insights'); lista(req).push(m.item);
  await req.store.salvar();
  res.status(201).json({ id: m.item.id, status: 'rascunho' });
}));

// ----- moderação: Founder ou Comitê -----
const mod = exigirLogin('founder_admin', 'auditor');
r.get('/moderacao', mod, (req, res) => {
  const itens = lista(req).slice().sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm))).slice(0, 200);
  res.json({ itens, webhookAtivo: (process.env.INSIGHTS_WEBHOOK_CHAVE || '').length >= 16 });
});
r.post('/', mod, rota(async (req, res) => {
  const m = montar(req.body, 'manual'); if (m.erro) return erro(res, 400, ...m.erro);
  m.item.id = req.store.proximoId('insights'); lista(req).push(m.item);
  await req.store.salvar(); res.status(201).json({ item: m.item });
}));
// POST /api/insights/decidir { ids:[...], acao:'publicar'|'descartar'|'rascunho' }  — em lote
r.post('/decidir', mod, rota(async (req, res) => {
  const { ids, acao } = req.body || {};
  if (!Array.isArray(ids) || !ids.length || !['publicar', 'descartar', 'rascunho'].includes(acao)) return erro(res, 400, 'pedido_invalido', 'Informe os itens e a ação.');
  let n = 0;
  lista(req).forEach(i => {
    if (!ids.includes(i.id)) return;
    if (acao === 'publicar') { i.status = 'publicado'; i.publicadoEm = agora(); } else if (acao === 'descartar') i.status = 'descartado'; else { i.status = 'rascunho'; i.publicadoEm = null; }
    i.decididoPor = req.usuario.id; i.decididoEm = agora(); n++;
  });
  await req.store.salvar(); res.json({ alterados: n });
}));

module.exports = r;
module.exports.CATEGORIAS = CATEGORIAS;

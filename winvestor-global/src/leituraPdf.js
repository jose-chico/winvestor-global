// Leitura de PDF para pré-preencher o Anunciar.
//  1) certidão SIMULADA (marca WINV-SIM) → devolve os dados da marca, sem chave e sem custo (Sandbox/apresentação);
//  2) PDF real → API da Anthropic, só se ANTHROPIC_API_KEY existir. Limite por anunciante/dia e cache por arquivo (mesmo PDF não cobra duas vezes).
const crypto = require('crypto');
const L = require('./leitura-pdf');

const MODELO = () => process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
const LIMITE_DIA = () => Math.max(1, Number(process.env.LEITURA_PDF_LIMITE_DIA) || 5);
const hoje = () => new Date().toISOString().slice(0, 10);
const ligada = () => !!process.env.ANTHROPIC_API_KEY;

async function chamarIA(buf, a) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 45000);
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODELO(), max_tokens: 1500, messages: [{ role: 'user', content: [
        { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: buf.toString('base64') } },
        { type: 'text', text: L.instrucao(a) }] }] })
    });
    if (!r.ok) throw Object.assign(new Error('ia_http_' + r.status), { status: r.status });
    const j = await r.json();
    const txt = ((j.content || []).find(b => b.type === 'text') || {}).text || '';
    const m = /\{[\s\S]*\}/.exec(txt); if (!m) throw new Error('ia_sem_json');
    return JSON.parse(m[0]);
  } finally { clearTimeout(t); }
}

// devolve { modo, campos } ou lança { codigo, mensagem, status }
async function ler(req, buf, a) {
  const falha = (status, codigo, mensagem) => Object.assign(new Error(codigo), { status, codigo, mensagem });
  if (!buf || buf.length < 100 || !L.ehPdf(buf.subarray(0, 8).toString('latin1'))) throw falha(400, 'pdf_invalido', 'O arquivo não parece ser um PDF.');
  if (buf.length > L.TAMANHO_MAX) throw falha(413, 'pdf_grande', 'PDF grande demais (máximo 2,5 MB).');
  // 1) certidão simulada
  const marca = L.extrairMarca(buf.toString('latin1'));
  if (marca) return { modo: 'demonstracao', campos: L.limpar(marca, { subcategoria: a.subcategoria || (marca.tipo && marca.tipo.subcategoria) || '' }), extras: L.extras(marca) };
  // 2) PDF real
  if (!ligada()) throw falha(503, 'leitura_desligada', 'A leitura automática de PDF ainda não está ativa.');
  const db = req.store.db, hash = crypto.createHash('sha256').update(buf).digest('hex') + ':' + (a.subcategoria || '');
  db.leituraPdf = db.leituraPdf || {}; db.leituraPdfUso = db.leituraPdfUso || {};
  if (db.leituraPdf[hash]) return { modo: 'cache', campos: db.leituraPdf[hash].campos };
  const uso = db.leituraPdfUso[req.usuario.id] = db.leituraPdfUso[req.usuario.id] && db.leituraPdfUso[req.usuario.id].dia === hoje() ? db.leituraPdfUso[req.usuario.id] : { dia: hoje(), n: 0 };
  if (uso.n >= LIMITE_DIA()) throw falha(429, 'limite_diario', `Limite de ${LIMITE_DIA()} leituras por dia atingido. Preencha manualmente ou tente amanhã.`);
  uso.n++;
  let bruto;
  try { bruto = await chamarIA(buf, a); }
  catch (e) { await req.store.salvar(); console.error('[leitura-pdf]', e.message); throw falha(502, 'leitura_falhou', 'Não consegui ler este PDF. Preencha manualmente.'); }
  const campos = L.limpar(bruto, a);
  db.leituraPdf[hash] = { campos, em: new Date().toISOString() };
  const chaves = Object.keys(db.leituraPdf); if (chaves.length > 300) delete db.leituraPdf[chaves[0]];
  await req.store.salvar();
  return { modo: 'ia', campos };
}
module.exports = { ler, ligada };

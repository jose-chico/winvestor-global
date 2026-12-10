// ADMIN · ORIGINAÇÃO IA — mapeamento de family offices, escritórios jurídicos e contadores por comando (texto/voz transcrita).
// Provedor (ordem): 1) Vertex AI (Gemini + Google Search Grounding), 2) Gemini API (chave do AI Studio), 3) desligado → a tela fica em demonstração.
// Variáveis de ambiente (só na Vercel, nunca no código/chat):
//   Vertex:  GOOGLE_CLOUD_PROJECT, GOOGLE_SERVICE_ACCOUNT_JSON (JSON inteiro da conta de serviço), [GOOGLE_CLOUD_LOCATION=global], [VERTEX_MODEL]
//   AI Studio (alternativa simples): GEMINI_API_KEY, [VERTEX_MODEL]
//   Limite: ORIGINACAO_LIMITE_DIA (padrão 30 comandos por usuário/dia)
const jwt = require('jsonwebtoken');

const MODELO = () => process.env.VERTEX_MODEL || 'gemini-2.5-flash';
const LOCAL = () => process.env.GOOGLE_CLOUD_LOCATION || 'global';
const LIMITE_DIA = () => Math.max(1, Number(process.env.ORIGINACAO_LIMITE_DIA) || 30);
const hoje = () => new Date().toISOString().slice(0, 10);

function conta() {
  const bruto = process.env.GOOGLE_SERVICE_ACCOUNT_JSON; if (!bruto) return null;
  try { const c = JSON.parse(bruto); return c.client_email && c.private_key ? c : null; } catch (_) { return null; }
}
const provedor = () => (process.env.GOOGLE_CLOUD_PROJECT && conta() ? 'vertex' : process.env.GEMINI_API_KEY ? 'gemini' : null);
const ligada = () => !!provedor();

let cacheToken = { v: null, ate: 0 };
async function tokenVertex() {
  if (cacheToken.v && Date.now() < cacheToken.ate - 60000) return cacheToken.v;
  const c = conta(), agora = Math.floor(Date.now() / 1000);
  const assertion = jwt.sign({ iss: c.client_email, scope: 'https://www.googleapis.com/auth/cloud-platform', aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3000 }, c.private_key, { algorithm: 'RS256' });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) });
  if (!r.ok) throw Object.assign(new Error('vertex_token_' + r.status), { status: r.status });
  const j = await r.json(); cacheToken = { v: j.access_token, ate: Date.now() + (j.expires_in || 3000) * 1000 };
  return cacheToken.v;
}

const INSTRUCAO = `Você é o assistente de originação internacional da Winvestor.Global (plataforma de negócios imobiliários internacionais com chancela documental).
O Administrador pede o mapeamento de multi-family offices, escritórios de advocacia e firmas de contabilidade/tributação internacional num país ou corredor, com foco em investimentos no Brasil.
Regras obrigatórias:
- Use a busca na web para encontrar instituições REAIS. Nunca invente nome, sócio, e-mail ou telefone. Se não achar, deixe o campo vazio.
- Colete apenas dados empresariais e contatos institucionais PÚBLICOS (site oficial, e-mail/telefone corporativo publicado, câmaras de comércio, diretórios jurídicos e de gestoras). Nada de dados pessoais privados.
- Responda SOMENTE com JSON válido, sem texto fora dele, no formato:
{"parametros":{"pais_origem":"","pais_destino":"","perfis":[""],"tese":""},"instituicoes":[{"nome":"","cidade_pais":"","especialidade":"","responsaveis_publicos":"","canal_oficial":"","fonte_url":""}]}
- No máximo 10 instituições, as mais relevantes para a tese.`;

async function chamarGemini(comando) {
  const corpo = {
    systemInstruction: { parts: [{ text: INSTRUCAO }] },
    contents: [{ role: 'user', parts: [{ text: 'Comando do Administrador: ' + comando }] }],
    tools: [{ googleSearch: {} }],
    generationConfig: { temperature: 0.2, maxOutputTokens: 4096 }
  };
  let url, headers = { 'content-type': 'application/json' };
  if (provedor() === 'vertex') {
    const loc = LOCAL(), host = loc === 'global' ? 'aiplatform.googleapis.com' : `${loc}-aiplatform.googleapis.com`;
    url = `https://${host}/v1/projects/${encodeURIComponent(process.env.GOOGLE_CLOUD_PROJECT)}/locations/${loc}/publishers/google/models/${MODELO()}:generateContent`;
    headers.authorization = 'Bearer ' + await tokenVertex();
  } else {
    url = `https://generativelanguage.googleapis.com/v1beta/models/${MODELO()}:generateContent`;
    headers['x-goog-api-key'] = process.env.GEMINI_API_KEY;
  }
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 55000);
  try {
    const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(corpo), signal: ctl.signal });
    if (!r.ok) {
      let det = ''; try { const j = await r.json(); det = String((j.error && j.error.message) || '').replace(/key=[^\s&]+/gi, 'key=***').slice(0, 160); } catch (_) { /* sem corpo */ }
      throw Object.assign(new Error('gemini_http_' + r.status + (det ? ': ' + det : '')), { status: r.status });
    }
    return await r.json();
  } finally { clearTimeout(t); }
}

// transforma a resposta do Gemini em { parametros, instituicoes, fontes } já saneados
function interpretar(resp) {
  const cand = (resp.candidates || [])[0] || {};
  const txt = ((cand.content && cand.content.parts) || []).map(p => p.text || '').join('');
  const m = /\{[\s\S]*\}/.exec(txt); if (!m) throw new Error('ia_sem_json');
  const j = JSON.parse(m[0]);
  const s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n || 200);
  const url = v => { const x = s(v, 300); return /^https?:\/\//i.test(x) ? x : ''; };
  const p = j.parametros || {};
  const instituicoes = (Array.isArray(j.instituicoes) ? j.instituicoes : []).slice(0, 10).map(x => ({
    nome: s(x.nome), local: s(x.cidade_pais), esp: s(x.especialidade), resp: s(x.responsaveis_publicos, 300), canal: s(x.canal_oficial, 200), fonteUrl: url(x.fonte_url)
  })).filter(x => x.nome);
  const fontes = [...new Set(((cand.groundingMetadata && cand.groundingMetadata.groundingChunks) || []).map(c => c.web && c.web.uri).filter(Boolean))].slice(0, 20);
  return { parametros: { paisOrigem: s(p.pais_origem), paisDestino: s(p.pais_destino), perfis: (Array.isArray(p.perfis) ? p.perfis : []).map(x => s(x, 80)).slice(0, 5), tese: s(p.tese, 120) }, instituicoes, fontes };
}

async function mapear(req, comando) {
  const falha = (status, codigo, mensagem) => Object.assign(new Error(codigo), { status, codigo, mensagem });
  comando = String(comando || '').trim().slice(0, 600);
  if (comando.length < 8) throw falha(400, 'comando_curto', 'Descreva o que deseja mapear (país, perfil e tese).');
  if (!ligada()) throw falha(503, 'ia_desligada', 'A IA de originação ainda não está conectada (faltam as variáveis do Vertex AI na Vercel).');
  const db = req.store.db; db.originacaoUso = db.originacaoUso || {}; db.originacaoLog = db.originacaoLog || [];
  const uso = db.originacaoUso[req.usuario.id] = db.originacaoUso[req.usuario.id] && db.originacaoUso[req.usuario.id].dia === hoje() ? db.originacaoUso[req.usuario.id] : { dia: hoje(), n: 0 };
  if (uso.n >= LIMITE_DIA()) throw falha(429, 'limite_diario', `Limite de ${LIMITE_DIA()} comandos por dia atingido.`);
  uso.n++;
  let r;
  try { r = interpretar(await chamarGemini(comando)); }
  catch (e) { await req.store.salvar(); console.error('[originacao]', e.message); throw falha(502, 'ia_falhou', 'Não consegui concluir o mapeamento agora. Tente novamente. [Detalhe técnico: ' + String(e.name === 'AbortError' ? 'tempo esgotado' : e.message).slice(0, 220) + ']'); }
  db.originacaoLog.unshift({ em: new Date().toISOString(), usuarioId: req.usuario.id, comando, provedor: provedor(), instituicoes: r.instituicoes.length, fontes: r.fontes });
  db.originacaoLog = db.originacaoLog.slice(0, 500);
  await req.store.salvar();
  return { ...r, provedor: provedor(), restante: Math.max(0, LIMITE_DIA() - uso.n) };
}
module.exports = { ligada, provedor, mapear, interpretar, INSTRUCAO };

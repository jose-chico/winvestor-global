// Camada 4 · IA preditiva — simulado. Real: Vertex AI / OpenAI / Anthropic + Pinecone.
// Match Score pela regra da diretoria (src/match.js, o mesmo arquivo do site): ticket e moeda, tipologia e
// localização, completude do anúncio e risco-retorno frente à microrregião. Na Fase 2 os pesos são recalibrados pela IA.
const MATCH = require('../match');
module.exports = {
  nome: 'mock', simulado: true,
  // ctx: { cot: { USDBRL, EURBRL }, universo: [imóveis publicados] }
  matchScore(imovel, perfil = {}, ctx = {}) { return MATCH.calcular(imovel, MATCH.limparPerfil(perfil), ctx).total; },
  matchDetalhado(imovel, perfil = {}, ctx = {}) { return MATCH.calcular(imovel, MATCH.limparPerfil(perfil), ctx); }
};

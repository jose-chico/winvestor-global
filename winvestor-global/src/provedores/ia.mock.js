// Camada 4 · IA preditiva — simulado. Real: Vertex AI / OpenAI / Anthropic + Pinecone.
// Ajusta o Match Score do imóvel conforme o perfil declarado do investidor.
module.exports = {
  nome: 'mock', simulado: true,
  matchScore(imovel, perfil = {}) {
    let m = imovel.match;
    if (perfil.moedaForte && imovel.moedaForte) m += 2;
    if (perfil.finalidade && (imovel.finalidade === perfil.finalidade || imovel.finalidade === 'ambos')) m += 1;
    if (perfil.rentabilidadeMin && imovel.rentabilidade < perfil.rentabilidadeMin) m -= 6;
    return Math.max(50, Math.min(99, m));
  }
};

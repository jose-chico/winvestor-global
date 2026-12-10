// =====================================================
// WINVESTOR.GLOBAL — REGRA DO MATCH SCORE (front-end e back-end usam este mesmo arquivo)
// Documento "Regra de Negócios", item 4: pontuação ponderada de 0% a 100%.
//   (a) Ticket e moeda do investidor (BRL, USD ou EUR) ...... 30 pontos
//   (b) Tipologia, região e objetivo ........................ 30 pontos (10 + 10 + 10)
//   (c) Conformidade documental e completude do ativo ....... 20 pontos
//   (d) Risco-retorno, liquidez e microrregião .............. 20 pontos (12 + 8)
// PDF "Match Score, Contexto Geográfico e Análise Comportamental": objetivo passa a pontuar em (b); horizonte e liquidez em (d).
// Coerência origem + horizonte + moeda entra só no bloco de liquidez/horizonte (8 pts), sem mudar os pesos aprovados.
// País onde reside e país de origem são só contexto (sugestão de moeda; o de origem alimenta o objetivo "Retorno para o país de origem").
// Sem perfil declarado, (a) e (b) ficam em 75% (neutro). Ao declarar o perfil, o Match passa a ser pessoal.
// Fase 2: os pesos são recalibrados pela IA preditiva (Vertex AI) com o histórico de negócios.
// =====================================================
(function (raiz) {
  const PESOS = { ticket: 20, moeda: 10, tipo: 10, local: 10, objetivo: 10, completude: 20, risco: 12, liquidez: 8 };
  const NEUTRO = 0.75;
  const MOEDAS = ['BRL', 'USD', 'EUR'];
  const REGIOES = ['brasil', 'eua', 'europa', 'golfo', 'japao'];
  const TIPOS = ['Casa', 'Apartamento', 'Comercial', 'Terreno', 'Resort'];
  const OBJETIVOS = ['renda', 'valorizacao', 'moradia', 'cambial', 'retorno'];
  const HORIZONTES = ['curto', 'medio', 'longo'];
  const LIQUIDEZ = ['rapida', 'estruturacao'];
  // países do seletor (contexto) → região do Match e moeda sugerida
  const PAISES = { BR: ['brasil', 'BRL'], US: ['eua', 'USD'], CA: [null, 'USD'], MX: [null, 'USD'], AR: [null, 'USD'], PT: ['europa', 'EUR'], ES: ['europa', 'EUR'], IT: ['europa', 'EUR'], FR: ['europa', 'EUR'], DE: ['europa', 'EUR'], GB: ['europa', 'USD'], CH: ['europa', 'USD'], AE: ['golfo', 'USD'], SA: ['golfo', 'USD'], QA: ['golfo', 'USD'], JP: ['japao', 'USD'], CN: [null, 'USD'], AU: [null, 'USD'] };
  // faixas de ticket, na moeda do investidor
  const FAIXAS = [
    { id: 'ate1', min: 0, max: 1e6 },
    { id: '1a5', min: 1e6, max: 5e6 },
    { id: '5a20', min: 5e6, max: 20e6 },
    { id: '20mais', min: 20e6, max: Infinity }
  ];
  const n = v => { const x = Number(v); return isFinite(x) ? x : 0; };
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  // moeda em que o ativo é negociado
  function moedaDoAtivo(im) {
    if (im.moeda && MOEDAS.includes(im.moeda)) return im.moeda;
    if (im.pais === 'Brasil' || im.regiao === 'brasil') return 'BRL';
    if (im.regiao === 'europa') return 'EUR';
    return 'USD';
  }
  // preço convertido para a moeda pedida. cot: { USDBRL, EURBRL }
  function precoEm(im, moeda, cot) {
    const brl = n(im.precoBRL);
    if (moeda === 'USD') return brl / (n(cot && cot.USDBRL) || 5.3);
    if (moeda === 'EUR') return brl / (n(cot && cot.EURBRL) || 6.15);
    return brl;
  }
  // completude 0–100: anúncio do ANUNCIAR traz a sua; ativos de exemplo seguem o nível de auditoria
  function completudeDe(im) {
    if (im.completude !== undefined && im.completude !== null) return limitar(n(im.completude), 0, 100);
    const F = raiz.FORMULARIOS || (typeof require === 'function' ? (() => { try { return require('./formularios'); } catch (_) { return null; } })() : null);
    if (im.dados && F) return F.completude(im.dados).pct;
    return im.selo === 'ouro' ? 100 : im.selo === 'auditado' ? 85 : 70;
  }
  // média de rentabilidade da microrregião (mesmo polo e tipologia; sem amostra suficiente, só o polo)
  function mediaRegiao(im, universo) {
    const comRent = (universo || []).filter(o => n(o.rentabilidade) > 0);
    const classe = o => (o.finalidade === 'investir' ? 'i' : 'c');
    const daRegiao = comRent.filter(o => o.regiao === im.regiao);
    const mesmoTipo = daRegiao.filter(o => o.tipo === im.tipo);
    const mesmaClasse = daRegiao.filter(o => classe(o) === classe(im));
    const amostra = mesmoTipo.length >= 3 ? mesmoTipo : mesmaClasse.length >= 2 ? mesmaClasse : daRegiao.length >= 2 ? daRegiao : comRent;
    return amostra.length ? amostra.reduce((s, o) => s + n(o.rentabilidade), 0) / amostra.length : 0;
  }
  const emObra = im => ['na_planta', 'em_construcao'].includes(im.situacao);
  const prontoIm = im => im.situacao === 'pronto' || (!emObra(im) && im.finalidade === 'comprar');
  // aderência (0–1) ao objetivo principal; sem objetivo declarado, neutro
  function aderenciaObjetivo(im, perfil, ctx) {
    const o = perfil.objetivo; if (!o) return NEUTRO;
    if (o === 'renda') return im.finalidade === 'investir' || im.finalidade === 'ambos' ? (n(im.rentabilidade) > 0 ? 1 : 0.6) : 0.3;
    if (o === 'valorizacao') { const m = mediaRegiao(im, ctx.universo), r = n(im.rentabilidade); return r && m ? (r >= m ? 1 : 0.7) : 0.6; }
    if (o === 'moradia') return im.finalidade === 'investir' ? 0.4 : 1;
    if (o === 'cambial') { const mm = moedaDoAtivo(im); return perfil.moeda ? (mm !== perfil.moeda ? 1 : 0.35) : (mm !== 'BRL' ? 0.8 : 0.35); }
    if (o === 'retorno') { const reg = (PAISES[perfil.paisOrigem] || [])[0]; return reg ? (im.regiao === reg ? 1 : 0.3) : 0.5; }
    return NEUTRO;
  }
  // aderência (0–1) a horizonte e liquidez; média dos critérios declarados
  function aderenciaLiquidez(im, perfil) {
    const v = [];
    if (perfil.liquidez === 'rapida') v.push(prontoIm(im) ? 1 : emObra(im) ? 0.35 : 0.6);
    if (perfil.liquidez === 'estruturacao') v.push(emObra(im) ? 1 : 0.55);
    if (perfil.horizonte === 'curto') v.push(prontoIm(im) ? 1 : emObra(im) ? 0.3 : 0.6);
    if (perfil.horizonte === 'medio') v.push(0.8);
    if (perfil.horizonte === 'longo') v.push(emObra(im) ? 1 : 0.7);
    // coerência do país de origem com horizonte e moeda (PROPOSTA a validar com o Sérgio; fica dentro dos 8 pts de liquidez/horizonte)
    const org = PAISES[perfil.paisOrigem];
    if (org && perfil.horizonte) {
      if (perfil.objetivo === 'retorno' && perfil.horizonte === 'longo') v.push(im.regiao === org[0] ? 1 : 0.4);
      if (perfil.moeda && perfil.moeda === org[1]) v.push(perfil.horizonte === 'curto' ? (moedaDoAtivo(im) === perfil.moeda ? 1 : 0.5) : 0.8);
    }
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NEUTRO;
  }
  const temLista = v => Array.isArray(v) && v.length > 0;
  const perfilVazio = p => !p || (!p.moeda && !p.faixa && !temLista(p.tipos) && !temLista(p.regioes) && !p.objetivo && !p.horizonte && !p.liquidez);

  // perfil: { moeda, faixa, tipos[], regioes[], objetivo } · ctx: { cot, universo }
  function calcular(im, perfil, ctx) {
    perfil = perfil || {}; ctx = ctx || {};
    const P = PESOS, partes = {};
    // (a) ticket
    const faixa = FAIXAS.find(f => f.id === perfil.faixa);
    if (!faixa) partes.ticket = P.ticket * NEUTRO;
    else {
      const v = precoEm(im, perfil.moeda || 'BRL', ctx.cot);
      if (v >= faixa.min && v <= faixa.max) partes.ticket = P.ticket;
      else if (v > faixa.max) partes.ticket = P.ticket * limitar(1 - (v / faixa.max - 1) * 1.2, 0, 1);
      else partes.ticket = P.ticket * limitar(0.5 + 0.5 * v / faixa.min, 0.5, 1);
    }
    // (a) moeda
    if (!perfil.moeda) partes.moeda = P.moeda * NEUTRO;
    else partes.moeda = moedaDoAtivo(im) === perfil.moeda ? P.moeda : P.moeda * 0.6;
    // (b) tipologia e localização
    partes.tipo = !temLista(perfil.tipos) ? P.tipo * NEUTRO : perfil.tipos.includes(im.tipo) ? P.tipo : P.tipo * 0.25;
    partes.local = !temLista(perfil.regioes) ? P.local * NEUTRO : perfil.regioes.includes(im.regiao) ? P.local : P.local * 0.25;
    // (b) objetivo principal
    partes.objetivo = P.objetivo * aderenciaObjetivo(im, perfil, ctx);
    // (c) completude
    const comp = completudeDe(im);
    partes.completude = P.completude * comp / 100;
    // (d) risco-retorno: rentabilidade contra a média da microrregião
    const media = mediaRegiao(im, ctx.universo), r = n(im.rentabilidade);
    let risco;
    if (!r || !media) risco = 0.6;
    else {
      const ganho = perfil.objetivo === 'renda' ? 4 : perfil.objetivo === 'moradia' ? 1.5 : 2.5;
      risco = limitar(0.7 + ((r - media) / media) * ganho, 0.2, 1);
    }
    if (perfil.objetivo === 'moradia' && im.finalidade !== 'investir') risco = Math.max(risco, 0.85);
    if (perfil.objetivo === 'renda' && im.finalidade === 'comprar' && !r) risco = 0.3;
    partes.risco = P.risco * risco;
    // (d) liquidez e horizonte (pronto para uso = liquidez rápida; na planta/em obras = estruturação de maior retorno)
    partes.liquidez = P.liquidez * aderenciaLiquidez(im, perfil);

    const total = Math.round(limitar(Object.values(partes).reduce((s, v) => s + v, 0), 0, 100));
    const grupos = {
      a: { pts: Math.round(partes.ticket + partes.moeda), max: P.ticket + P.moeda },
      b: { pts: Math.round(partes.tipo + partes.local + partes.objetivo), max: P.tipo + P.local + P.objetivo },
      c: { pts: Math.round(partes.completude), max: P.completude, completude: Math.round(comp) },
      d: { pts: Math.round(partes.risco + partes.liquidez), max: P.risco + P.liquidez, media: Math.round(media * 10) / 10 }
    };
    return { total, grupos, personalizado: !perfilVazio(perfil) };
  }
  // faixa de cor do selo: alto ≥ 85 · médio ≥ 70 · base
  const nivel = m => (m >= 85 ? 'alto' : m >= 70 ? 'medio' : 'base');

  // valida o perfil vindo de formulário/API (descarta o que não conhece)
  function limparPerfil(p) {
    p = p || {};
    const lista = (v, ok) => (Array.isArray(v) ? [...new Set(v.filter(x => ok.includes(x)))] : []);
    return {
      moeda: MOEDAS.includes(p.moeda) ? p.moeda : '',
      faixa: FAIXAS.some(f => f.id === p.faixa) ? p.faixa : '',
      tipos: lista(p.tipos, TIPOS), regioes: lista(p.regioes, REGIOES),
      objetivo: OBJETIVOS.includes(p.objetivo) ? p.objetivo : '',
      horizonte: HORIZONTES.includes(p.horizonte) ? p.horizonte : '',
      liquidez: LIQUIDEZ.includes(p.liquidez) ? p.liquidez : '',
      paisResid: PAISES[p.paisResid] ? p.paisResid : '',
      paisOrigem: PAISES[p.paisOrigem] ? p.paisOrigem : ''
    };
  }

  const MATCH = { PESOS, MOEDAS, REGIOES, TIPOS, OBJETIVOS, HORIZONTES, LIQUIDEZ, PAISES, FAIXAS, calcular, nivel, limparPerfil, perfilVazio, moedaDoAtivo, precoEm, completudeDe };
  if (typeof module !== 'undefined' && module.exports) module.exports = MATCH;
  else raiz.MATCH = MATCH;
})(typeof window !== 'undefined' ? window : globalThis);

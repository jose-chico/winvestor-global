// =====================================================
// WINVESTOR.GLOBAL — PREENCHIMENTO A PARTIR DE PDF (front-end e back-end usam este arquivo)
// O anunciante anexa um PDF (folder, ficha, certidão) e o formulário do Anunciar vem preenchido para CONFERÊNCIA.
//  • Certidão SIMULADA (Sandbox): o PDF de exemplo carrega os dados na marca "WINV-SIM:" — funciona sem chave e sem custo.
//  • PDF real: o servidor pede a leitura à API da Anthropic (só liga quando a variável ANTHROPIC_API_KEY existir na Vercel).
// O VALOR do imóvel nunca é preenchido por aqui: continua manual. Só preenche campos vazios; nada é enviado sozinho.
// =====================================================
(function (raiz) {
  const F = raiz.FORMULARIOS || (typeof require === 'function' ? require('./formularios') : null);
  const MARCA = 'WINV-SIM:';
  const TAMANHO_MAX = 2.5 * 1024 * 1024;   // o corpo da API aceita 4 MB; em base64 o PDF cresce ~33%
  // campos do bloco base que a leitura pode preencher (valor, moeda, mapa e condições comerciais ficam de fora)
  const BASE_OK = ['titulo', 'descricao', 'pais', 'cep', 'uf', 'cidade', 'bairro', 'endereco', 'iptu', 'condominio'];

  // procura a marca da certidão simulada nos bytes do PDF (a marca fica no campo Keywords, sem compressão)
  function extrairMarca(latin1) {
    const i = String(latin1 || '').indexOf(MARCA); if (i < 0) return null;
    const m = /^[A-Za-z0-9+/=_-]+/.exec(latin1.slice(i + MARCA.length)); if (!m) return null;
    try {
      const b64 = m[0].replace(/-/g, '+').replace(/_/g, '/');
      const txt = typeof atob === 'function' ? decodeURIComponent(escape(atob(b64))) : Buffer.from(b64, 'base64').toString('utf8');
      const o = JSON.parse(txt); return o && typeof o === 'object' ? o : null;
    } catch (_) { return null; }
  }
  const ehPdf = latin1 => String(latin1 || '').slice(0, 8).startsWith('%PDF-');

  // campos que valem para este anúncio (conforme a subcategoria já escolhida)
  function camposDe(a) {
    a = a || {};
    const g = F.grupoDe(a.subcategoria);
    const base = BASE_OK.map(id => F.BASE.find(c => c.id === id)).filter(Boolean).map(c => ({ ...c, bloco: 'base' }));
    const esp = g ? F.GRUPOS[g].map(c => ({ ...c, bloco: 'esp' })) : [];
    return [...base, ...esp];
  }
  const num = v => { const x = typeof v === 'string' ? Number(v.replace(/\./g, '').replace(',', '.')) : Number(v); return isFinite(x) && x >= 0 ? x : null; };
  // aceita só o que o formulário conhece, com o tipo certo. Devolve { base: {}, esp: {} }
  function limpar(raw, a) {
    raw = raw || {}; const out = { base: {}, esp: {} };
    const fonte = { base: raw.base || {}, esp: raw.esp || {} };
    camposDe(a).forEach(c => {
      let v = fonte[c.bloco][c.id]; if (v === undefined || v === null || v === '') return;
      if (c.tipo === 'numero' || c.tipo === 'pct' || c.tipo === 'moeda') { v = num(v); if (v === null) return; }
      else if (c.tipo === 'sim_nao') { v = /^(sim|yes|true|s)$/i.test(String(v)) ? 'Sim' : /^(n[aã]o|no|false|n)$/i.test(String(v)) ? 'Não' : null; if (!v) return; }
      else if (c.tipo === 'opcoes') { v = (c.opcoes || []).find(o => String(o).toLowerCase() === String(v).toLowerCase()); if (!v) return; }
      else if (c.tipo === 'multi') { v = (Array.isArray(v) ? v : []).map(x => (c.opcoes || []).find(o => String(o).toLowerCase() === String(x).toLowerCase())).filter(Boolean); if (!v.length) return; }
      else if (c.tipo === 'texto' || c.tipo === 'area_texto') { v = String(v).replace(/\s+/g, ' ').trim().slice(0, c.tipo === 'area_texto' ? 2000 : 160); if (!v) return; }
      else return;
      out[c.bloco][c.id] = v;
    });
    return out;
  }
  // grava no anúncio só o que está vazio. Devolve { preenchidos: [{bloco,id,rotulo}], mantidos: n }
  function aplicar(d, campos, a) {
    d.esp = d.esp || {}; const res = { preenchidos: [], mantidos: 0 };
    const vazio = v => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
    camposDe(a || d).forEach(c => {
      const novo = (campos[c.bloco] || {})[c.id]; if (novo === undefined) return;
      const alvo = c.bloco === 'esp' ? d.esp : d;
      if (vazio(alvo[c.id])) { alvo[c.id] = novo; res.preenchidos.push({ bloco: c.bloco, id: c.id, rotulo: c.rotulo }); } else res.mantidos++;
    });
    return res;
  }
  // instrução enviada à IA (PDF real): devolve SÓ um JSON com os campos que estiverem escritos no documento
  function instrucao(a) {
    const lista = camposDe(a).map(c => `- ${c.bloco}.${c.id}: ${c.rotulo}${c.unidade ? ' (' + c.unidade + ')' : ''}${c.opcoes ? ' — opções: ' + c.opcoes.join(' | ') : ''}${c.tipo === 'numero' || c.tipo === 'pct' || c.tipo === 'moeda' ? ' — número' : ''}`).join('\n');
    return 'Você extrai dados de um documento de imóvel (folder, ficha, matrícula ou certidão) para pré-preencher um formulário. ' +
      'Responda SOMENTE com um objeto JSON no formato {"base":{...},"esp":{...}}, usando apenas os campos listados abaixo. ' +
      'Inclua um campo só se a informação estiver escrita no documento; não invente, não estime e não calcule. Não inclua preço nem valor de venda. ' +
      'Números sem unidade nem separador de milhar (ponto decimal). Para campos com opções, use exatamente uma das opções.\n\nCampos:\n' + lista;
  }
  const LEITURA = { MARCA, TAMANHO_MAX, BASE_OK, extrairMarca, ehPdf, camposDe, limpar, aplicar, instrucao };
  if (typeof module !== 'undefined' && module.exports) module.exports = LEITURA; else raiz.LEITURA_PDF = LEITURA;
})(typeof window !== 'undefined' ? window : globalThis);

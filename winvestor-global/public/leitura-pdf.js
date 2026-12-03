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
  const BASE_OK = ['titulo', 'descricao', 'pais', 'cep', 'uf', 'cidade', 'bairro', 'endereco', 'iptu', 'condominio', 'posse'];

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

  // dados EXTRAS que só a certidão SIMULADA (demonstração) carrega: pacote, tipo do imóvel, documentos marcados e posição no mapa.
  // PDF real lido pela IA nunca decide pacote nem contrato. Devolve valores já limpos; o Anunciar ainda valida com as listas oficiais.
  function extras(marca) {
    marca = marca || {}; const t = (v, n) => String(v == null ? '' : v).slice(0, n || 60);
    const o = {};
    if (marca.plano && typeof marca.plano === 'object') o.plano = { grupo: t(marca.plano.grupo), perfil: t(marca.plano.perfil), pacote: t(marca.plano.pacote), prazo: Number(marca.plano.prazo) || 0, acel: t(marca.plano.acel) };
    if (marca.tipo && typeof marca.tipo === 'object') o.tipo = { frente: t(marca.tipo.frente), categoria: t(marca.tipo.categoria), subcategoria: t(marca.tipo.subcategoria), situacao: t(marca.tipo.situacao), mobiliario: t(marca.tipo.mobiliario) };
    if (Array.isArray(marca.lastro)) o.lastro = marca.lastro.map(x => t(x)).slice(0, 20);
    if (marca.dono && typeof marca.dono === 'object') o.dono = { matricula: t(marca.dono.matricula, 120), mandato: t(marca.dono.mandato, 120) };
    const m = marca.mapa; if (m && isFinite(Number(m.lat)) && isFinite(Number(m.lng)) && Math.abs(m.lat) <= 90 && Math.abs(m.lng) <= 180) o.mapa = { lat: Number(m.lat), lng: Number(m.lng), pino: m.pino === 'Aproximado' ? 'Aproximado' : 'Exato' };
    return o;
  }

  // ---------- fotos dentro do PDF (JPEG embutido) ----------
  const ASC = t => Array.from(t, c => c.charCodeAt(0));
  function achar(b, pad, de) { outer: for (let i = de || 0; i <= b.length - pad.length; i++) { for (let j = 0; j < pad.length; j++) if (b[i + j] !== pad[j]) continue outer; return i; } return -1; }
  function dimensoesJpeg(b) {   // lê largura e altura no marcador SOF
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xFF) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8] };
      i += 2 + ((b[i + 2] << 8) | b[i + 3]);
    }
    return null;
  }
  // devolve até `max` fotos: [{ bytes, w, h }] (só JPEGs com pelo menos `minLado` px, para ignorar logos e ícones)
  function extrairFotos(bytes, opc) {
    opc = opc || {}; const max = opc.max || 6, minLado = opc.minLado || 300, out = [];
    const S = ASC('stream'), E = ASC('endstream'); let pos = 0;
    while (out.length < max) {
      const i = achar(bytes, S, pos); if (i < 0) break;
      let ini = i + S.length; if (bytes[ini] === 0x0D) ini++; if (bytes[ini] === 0x0A) ini++;
      const fim = achar(bytes, E, ini); if (fim < 0) break;
      pos = fim + E.length;
      if (bytes[ini] === 0xFF && bytes[ini + 1] === 0xD8 && bytes[ini + 2] === 0xFF) {
        let f = fim; while (f > ini && (bytes[f - 1] === 0x0A || bytes[f - 1] === 0x0D || bytes[f - 1] === 0x20)) f--;
        const jpg = bytes.slice(ini, f), d = dimensoesJpeg(jpg);
        if (d && d.w >= minLado && d.h >= minLado * 0.6) out.push({ bytes: jpg, w: d.w, h: d.h });
      }
    }
    return out;
  }
  const LEITURA = { extras, extrairFotos, dimensoesJpeg, MARCA, TAMANHO_MAX, BASE_OK, extrairMarca, ehPdf, camposDe, limpar, aplicar, instrucao };
  if (typeof module !== 'undefined' && module.exports) module.exports = LEITURA; else raiz.LEITURA_PDF = LEITURA;
})(typeof window !== 'undefined' ? window : globalThis);

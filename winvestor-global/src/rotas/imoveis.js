const r = require('express').Router();
const ia = require('../provedores').ia;
const { erro } = require('../util');
const F = require('../formularios');

const num = v => (v === undefined || v === '' ? undefined : Number(v));
const sim = v => v === 'true' || v === '1';
// visão pública: anúncios vindos do ANUNCIAR mostram só a ficha (sem lastro, histórico nem dados internos)
function publico(im) {
  if (!im.dados) return im;
  const { dados, historico, nota, enviadoEm, contrato, ...resto } = im;
  const fin = dados.fin || {};
  return { ...resto, completude: F.completude(dados).pct, ficha: { descricao: dados.descricao || '', bairro: dados.bairro || '', esp: dados.esp || {}, video: dados.video || '',
    fin: dados.frente === 'investimento' ? { modalidade: fin.modalidade, estagio: fin.estagio, aporteMinimo: fin.aporteMinimo, tir: fin.tir, yield: fin.yield, prazo: fin.prazo } : null } };
}

// GET /api/imoveis?regiao=&tipo=&finalidade=&moedaForte=&matchMin=&rentMin=&q=&precoMaxUSD=
//                &frente=&categoria=&subcategoria=&situacao=&mobiliario=&selo=&uf=&pais=   (aceita vários valores separados por vírgula)
r.get('/', (req, res) => {
  const q = req.query;
  let lista = req.store.imoveis.filter(im => im.status === 'publicado');
  if (q.regiao) lista = lista.filter(im => im.regiao === q.regiao);
  // taxonomia: frente → categoria → subcategoria, situação, selo e localização
  ['frente', 'categoria', 'subcategoria', 'situacao', 'mobiliario', 'selo', 'uf'].forEach(k => {
    if (q[k]) { const v = String(q[k]).split(','); lista = lista.filter(im => v.includes(im[k])); }
  });
  if (q.pais) lista = lista.filter(im => String(im.pais).toLowerCase() === String(q.pais).toLowerCase());
  if (q.tipo) lista = lista.filter(im => im.tipo.toLowerCase() === String(q.tipo).toLowerCase());
  if (q.finalidade) lista = lista.filter(im => im.finalidade === q.finalidade || im.finalidade === 'ambos');
  if (q.moedaForte !== undefined) lista = lista.filter(im => im.moedaForte === sim(q.moedaForte));
  if (num(q.rentMin) !== undefined) lista = lista.filter(im => im.rentabilidade >= num(q.rentMin));
  if (q.q) {
    const t = String(q.q).toLowerCase();
    lista = lista.filter(im => [im.cidade, im.pais, im.tipo, ...Object.values(im.titulo || {})].some(s => String(s).toLowerCase().includes(t)));
  }
  // Match Score personalizado pela IA (Camada 4) quando o investidor está logado
  const u = req.usuario && req.store.db.usuarios.find(x => x.id === req.usuario.id);
  const universo = req.store.imoveis.filter(im => im.status === 'publicado');
  let resultado = lista.map(im => ({ ...publico(im), ...(im.dados ? { fotos: (im.fotos || []).slice(0, 1) } : {}), match: ia.matchScore(im, (u && u.preferencias) || {}, { universo }) }));
  if (num(q.matchMin) !== undefined) resultado = resultado.filter(im => im.match >= num(q.matchMin));
  res.json({ total: resultado.length, imoveis: resultado });
});

// GET /api/imoveis/:id
r.get('/:id', (req, res) => {
  const im = req.store.imoveis.find(x => x.id === Number(req.params.id) && x.status === 'publicado');
  if (!im) return erro(res, 404, 'imovel_nao_encontrado', 'Imóvel não encontrado.');
  res.json({ imovel: publico(im) });
});

module.exports = r;

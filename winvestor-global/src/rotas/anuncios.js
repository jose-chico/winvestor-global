// Área do anunciante — esteira de governança:
// Rascunho → Em Auditoria → (Ajuste documental necessário ↺) → Apto para ativação → [Ativar Plano de Anúncio] → Publicado (Validado) → Concluído
// Cobrança do plano (etapas 01–04): só depois da aprovação documental (entre as etapas 02 e 03). A etapa 05 fica fora do checkout (Honorários de Intermediação / Success Fee, por contrato).
const r = require('express').Router();
const { exigirLogin } = require('../auth');
const { erro, agora, rota } = require('../util');
const prov = require('../provedores');
const TX = require('../taxonomia');
const PL = require('../planos');
const REC = require('../receitas');
const F = require('../formularios');
const CT = require('../contratos');
const crypto = require('crypto');

const EDITAVEIS = ['rascunho', 'ajuste_solicitado'];
// campos do anúncio que o anunciante pode gravar
const CAMPOS = ['frente', 'categoria', 'subcategoria', ...F.BASE.map(c => c.id), 'lng', 'esp', 'fin', 'lastro', 'fotos', 'video', 'planta', 'perfilAnuncio', 'modalidade', 'donoMatricula', 'donoMandato', 'plano'];
const MAX_FOTOS = 6;

const meu = req => req.store.imoveis.find(i => i.id === Number(req.params.id) && i.anuncianteId === req.usuario.id && i.dados);
const usuarioDe = req => require('../auth').usuarioDoReq(req) || {};
const historico = (im, status, nota) => { im.historico = [...(im.historico || []), { status, em: agora(), ...(nota ? { nota } : {}) }]; };

function limpar(b) {
  const d = {};
  CAMPOS.forEach(k => { if (b[k] !== undefined) d[k] = b[k]; });
  if (Array.isArray(d.fotos)) d.fotos = d.fotos.filter(f => typeof f === 'string' && (f.startsWith('data:image/') || f.startsWith('https://'))).slice(0, MAX_FOTOS);
  if (d.situacao === 'em_desenvolvimento') d.situacao = 'em_construcao';
  if (d.situacao && !TX.STATUS.some(s => s.id === d.situacao)) delete d.situacao;
  if (d.mobiliario !== undefined && !TX.mobiliario(d.mobiliario)) delete d.mobiliario;
  if (d.estrategia !== undefined && !F.ESTRATEGIAS.includes(d.estrategia)) delete d.estrategia;   // filtros de Investir: só valores conhecidos
  if (d.condicoes !== undefined) d.condicoes = Array.isArray(d.condicoes) ? d.condicoes.filter(c => F.CONDICOES.includes(c)) : [];   // filtros de Comprar
  if (d.moeda && !TX.MOEDAS_ANUNCIO.includes(d.moeda)) delete d.moeda;
  // Etapa 1 do Anunciar: pacote, prazo e Aceleração (validados pela tabela da diretoria)
  if (d.plano !== undefined) { d.plano = PL.limpar(d.plano); if (!d.plano) delete d.plano; }
  if (d.perfilAnuncio !== undefined && !F.PERFIS_ANUNCIO.includes(d.perfilAnuncio)) delete d.perfilAnuncio;
  if (d.modalidade !== undefined && !F.MODALIDADES.some(m => m.id === d.modalidade)) delete d.modalidade;
  ['donoMatricula', 'donoMandato'].forEach(k => { if (d[k] !== undefined) d[k] = String(d[k]).trim().slice(0, 160); });
  return d;
}
// resumo leve para listas (sem as fotos em base64)
const resumo = im => ({ id: im.id, codigo: im.codigo, status: im.status, titulo: im.dados.titulo || '', frente: im.dados.frente, categoria: im.dados.categoria,
  subcategoria: im.dados.subcategoria, cidade: im.dados.cidade || '', pais: im.dados.pais || '', moeda: im.dados.moeda, valor: im.dados.valor,
  completude: F.completude(im.dados).pct, nota: im.nota || null, cobranca: im.cobranca || { estado: im.status === 'publicado' || im.status === 'concluido' ? 'pago' : 'nao_cobrado' }, pendencias: im.status === 'ajuste_solicitado' ? pendencias(im) : [], contrato: im.contrato ? { tipo: im.contrato.tipo, versao: im.contrato.versao, perfil: im.contrato.perfil, modalidade: im.contrato.modalidade || null, em: im.contrato.em, hash: im.contrato.hash } : null, fotos: (im.dados.fotos || []).length, criadoEm: im.criadoEm, atualizadoEm: im.atualizadoEm, historico: im.historico || [] });

// itens do checklist do comitê que ainda não foram conferidos ("Ajuste documental necessário": o anunciante vê o que corrigir antes da nova auditoria)
const pendencias = im => F.checklistPara(im.dados).filter(i => !(im.auditoria && im.auditoria.checklist && im.auditoria.checklist[i.id] === true)).map(i => i.rotulo);

// o aceite vale enquanto a versão do contrato, o perfil e a modalidade forem os mesmos
const contratoValido = im => { const c = im.contrato, d = im.dados || {}; return !!c && c.versao === CT.VERSOES[CT.tipoDoPerfil(d.perfilAnuncio)] && c.perfil === d.perfilAnuncio && (d.perfilAnuncio !== 'empreendedor' || c.modalidade === d.modalidade); };
const ipDe = req => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '';

// GET /api/anuncios → anúncios do anunciante logado
r.get('/', exigirLogin('anunciante'), (req, res) => {
  const lois = req.store.db.lois || [];
  res.json({ anuncios: req.store.imoveis.filter(i => i.anuncianteId === req.usuario.id && i.dados).map(im => ({ ...resumo(im), lois: lois.filter(l => l.imovelId === im.id).length, loisNovas: lois.filter(l => l.imovelId === im.id && l.status === 'enviada').length })).reverse() });
});

// GET /api/anuncios/:id → anúncio completo para continuar editando
// GET /api/anuncios/solicitacoes → pedidos do anunciante logado
r.get('/solicitacoes', exigirLogin('anunciante'), (req, res) => {
  const meus = new Set(req.store.imoveis.filter(i => i.anuncianteId === req.usuario.id).map(i => i.id));
  res.json({ solicitacoes: (req.store.db.solicitacoes || []).filter(x => meus.has(x.anuncioId)).reverse() });
});
r.get('/:id', exigirLogin('anunciante'), (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  res.json({ anuncio: { ...resumo(im), dados: im.dados, faltam: F.completude(im.dados) } });
});

// POST /api/anuncios → cria um rascunho (precisa só do tipo: frente → categoria → subcategoria)
// POST /api/anuncios/leitura-pdf { pdf (base64), subcategoria } — lê o PDF e devolve campos para PRÉ-PREENCHER o formulário (nada é gravado no anúncio)
r.post('/leitura-pdf', exigirLogin('anunciante'), rota(async (req, res) => {
  const b = req.body || {};
  const buf = Buffer.from(String(b.pdf || '').replace(/^data:[^,]*,/, ''), 'base64');
  try { res.json(await require('../leituraPdf').ler(req, buf, { subcategoria: String(b.subcategoria || '') })); }
  catch (e) { if (e.codigo) return erro(res, e.status, e.codigo, e.mensagem); throw e; }
}));

r.post('/', exigirLogin('anunciante'), rota(async (req, res) => {
  const d = limpar(req.body || {});
  // navegador com versão antiga pode mandar a categoria anterior do subtipo: ajusta antes de validar
  TX.corrigirCategoria(d);
  if (!TX.valida(d.frente, d.categoria, d.subcategoria))
    return erro(res, 400, 'taxonomia_invalida', 'Frente / Categoria / Subcategoria não combinam. Consulte GET /api/taxonomia.');
  const id = Math.max(0, ...req.store.imoveis.map(i => i.id)) + 1;
  const im = { id, codigo: 'WG-' + new Date().getFullYear() + '-' + String(id).padStart(5, '0'), status: 'rascunho', selo: null,
    anuncianteId: req.usuario.id, dados: d, criadoEm: agora(), atualizadoEm: agora() };
  historico(im, 'rascunho');
  req.store.imoveis.push(im); await req.store.salvar();
  res.status(201).json({ anuncio: { ...resumo(im), dados: im.dados } });
}));

// PUT /api/anuncios/:id → salva o rascunho (só em Rascunho ou Ajuste Solicitado)
r.put('/:id', exigirLogin('anunciante'), rota(async (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  if (!EDITAVEIS.includes(im.status)) return erro(res, 409, 'nao_editavel', 'Este anúncio está em auditoria ou publicado e não pode ser editado agora.');
  const d = { ...im.dados, ...limpar(req.body || {}) };
  TX.corrigirCategoria(d);
  if (!TX.valida(d.frente, d.categoria, d.subcategoria)) return erro(res, 400, 'taxonomia_invalida', 'Frente / Categoria / Subcategoria não combinam.');
  im.dados = d; im.atualizadoEm = agora(); await req.store.salvar();
  res.json({ anuncio: { ...resumo(im), dados: im.dados } });
}));

// DELETE /api/anuncios/:id → descarta um rascunho
r.delete('/:id', exigirLogin('anunciante'), rota(async (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  if (!['rascunho', 'ajuste_solicitado', 'em_auditoria', 'apto_ativacao'].includes(im.status)) return erro(res, 409, 'nao_removivel', 'Anúncios publicados saem pela solicitação de remoção; só rascunhos, anúncios em auditoria ou com ajuste pedido podem ser excluídos.');
  req.store.imoveis.splice(req.store.imoveis.indexOf(im), 1); await req.store.salvar();
  res.json({ ok: true });
}));

// Fase 1 do IR Desk: a cobrança do pacote (Etapa 3 · pagamento) é gravada com os 4 metadados obrigatórios (país, perfil, linha de receita, valor líquido em USD).
// Nunca bloqueia o envio: se algo falhar, o anúncio segue e o erro vai para o log do servidor.
async function registrarReceitaAnuncio(req, im) {
  try {
    const c = PL.calcular(im.dados.plano); const valor = Number(c.agora) || 0; if (valor <= 0) return;
    let usd = valor, cambio = c.cambio || null;
    if (c.moeda !== 'USD') { cambio = (await prov.cambio.cotacoes()).cotacoes.USDBRL.valor; usd = valor / cambio; }
    const u = usuarioDe(req);
    REC.registrarSeguro(req.store.db, { ref: 'anuncio:' + im.id, linhaReceita: 'ANUNCIO', paisOrigem: im.dados.pais || u.pais, perfilCliente: im.dados.perfilAnuncio,
      valorBrutoUSD: usd, moedaOriginal: c.moeda, valorOriginal: valor, cambio, descricao: 'Pacote de anúncio ' + (im.codigo || im.id), usuarioId: req.usuario.id, imovelId: im.id, simulado: !!(prov.pagamentos && prov.pagamentos.simulado !== false) });
  } catch (e) { console.error('[receitas] falha ao registrar', e.message); }
}

// POST /api/anuncios/:id/enviar → Em Auditoria (exige Nível 2 e todos os campos obrigatórios)
r.post('/:id/enviar', exigirLogin('anunciante'), rota(async (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  if (!EDITAVEIS.includes(im.status)) return erro(res, 409, 'ja_enviado', 'Este anúncio já foi enviado.');
  if ((usuarioDe(req).nivel || 1) < 2) return erro(res, 403, 'qualificacao_pendente', 'Complete a qualificação (Nível 2) antes de enviar para auditoria.');
  const perfisUs = usuarioDe(req).perfis || [];
  if (im.dados.perfilAnuncio && !perfisUs.includes(im.dados.perfilAnuncio)) return erro(res, 400, 'perfil_anuncio', 'Este anúncio está em um perfil que a sua conta não tem. Escolha em "Anunciar como".');
  const c = F.completude(im.dados);
  if (c.faltamObrig.length) return res.status(400).json({ erro: 'campos_obrigatorios', mensagem: 'Faltam campos obrigatórios: ' + c.faltamObrig.map(f => f.rotulo).join(', '), faltam: c.faltamObrig });
  if (!PL.completo(im.dados.plano)) return erro(res, 400, 'plano_pendente', 'Escolha e confirme o pacote (Etapa 1) antes de enviar o anúncio.');
  if (!contratoValido(im)) return erro(res, 400, 'contrato_pendente', 'Leia e aceite o contrato do seu perfil antes de enviar para a chancela.');
  im.status = 'em_auditoria'; im.nota = null; im.enviadoEm = agora(); historico(im, 'em_auditoria');
  im.cobranca = { estado: 'nao_cobrado' };   // etapas 01–02: sem cobrança do plano; o checkout só abre depois da aprovação documental
  await req.store.salvar();
  res.json({ anuncio: resumo(im) });
}));

// POST /api/anuncios/:id/ativar-plano → só com status "Apto para ativação" (aprovado em compliance): registra a cobrança do plano (etapas 01–04) e publica
r.post('/:id/ativar-plano', exigirLogin('anunciante'), rota(async (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  if (im.status !== 'apto_ativacao') return erro(res, 409, 'nao_apto', 'O plano só pode ser ativado depois da aprovação documental (status "Apto para ativação").');
  if (!contratoValido(im)) return erro(res, 400, 'contrato_pendente', 'Leia e aceite o contrato do seu perfil antes de ativar o plano.');
  await registrarReceitaAnuncio(req, im);
  im.cobranca = { estado: 'pago', em: agora(), simulado: true };
  historico(im, 'plano_ativado');
  await publicar(req, im, im.auditoria || { checklist: {}, nota: '', por: 'Comitê de Auditoria', em: agora() });
  await req.store.salvar();
  res.json({ anuncio: resumo(im) });
}));

// POST /api/anuncios/:id/contrato  { aceite: true, versao } → aceite eletrônico com IP, data/hora, ID do usuário e hash do texto
r.post('/:id/contrato', exigirLogin('anunciante'), rota(async (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  if (!EDITAVEIS.includes(im.status)) return erro(res, 409, 'nao_editavel', 'Este anúncio já foi enviado.');
  const u = usuarioDe(req), d = im.dados || {};
  if ((u.nivel || 1) < 2) return erro(res, 403, 'qualificacao_pendente', 'O contrato é apresentado depois da qualificação (KYC).');
  if (!d.perfilAnuncio || !(u.perfis || []).includes(d.perfilAnuncio)) return erro(res, 400, 'perfil_anuncio', 'Escolha em "Anunciar como" um perfil da sua conta.');
  if (d.perfilAnuncio === 'empreendedor' && !F.MODALIDADES.some(m => m.id === d.modalidade)) return erro(res, 400, 'modalidade', 'Escolha a modalidade do projeto antes do contrato.');
  const tipo = CT.tipoDoPerfil(d.perfilAnuncio), versao = CT.VERSOES[tipo];
  const b = req.body || {};
  if (b.aceite !== true) return erro(res, 400, 'aceite_obrigatorio', 'Marque o aceite do contrato.');
  if (b.versao && b.versao !== versao) return erro(res, 409, 'versao_desatualizada', 'O contrato foi atualizado. Recarregue a página e leia a nova versão.');
  const quadro = CT.quadro({ nome: u.nome, tipoPessoa: u.tipoPessoa, qualificacao: u.qualificacao }, im);
  const hash = crypto.createHash('sha256').update(CT.canonico(tipo, quadro)).digest('hex');
  im.contrato = { tipo, versao, perfil: d.perfilAnuncio, modalidade: d.modalidade || null, quadro, hash, em: agora(), ip: ipDe(req), usuarioId: u.id, usuarioEmail: u.email, agente: String(req.headers['user-agent'] || '').slice(0, 200) };
  await req.store.salvar();
  res.json({ anuncio: resumo(im) });
}));

// Publicação (chamada pelo Painel de Governança): entra na vitrine, no mapa e no globo como "Validado"
async function publicar(req, im, auditoria) {
  let cot = {};
  try { const c = (await prov.cambio.cotacoes()).cotacoes; const ref = prov.cambio.referenciaAnuncio || {}; cot = { USDBRL: c.USDBRL && c.USDBRL.valor, EURBRL: c.EURBRL && c.EURBRL.valor, GBPBRL: ref.GBPBRL, JPYBRL: ref.JPYBRL, INRBRL: ref.INRBRL, SARBRL: c.USDBRL && c.USDBRL.valor / 3.75 }; } catch (_) { /* usa a taxa padrão */ }
  const d = im.dados;
  const dono = req.store.db.usuarios.find(u => u.id === im.anuncianteId) || {};
  im.selos = F.selosDe(d, auditoria && auditoria.checklist);
  { const q = dono.qualificacao || {}, nome = q.brokerageNome || q.razaoSocial || dono.nome;   // EUA: Brokerage + licença estadual obrigatórias na vitrine
    im.brokerage = F.ehUS(d) && ['corretor', 'imobiliaria', 'incorporadora'].includes(d.perfilAnuncio) && nome ? { nome, licenca: q.licencaEUA || q.registroIncorporacao || '', estado: q.licencaUF || '' } : null; }
  im.creci = F.intermediado(d) && auditoria && auditoria.checklist && (auditoria.checklist.creci || auditoria.checklist.licencaUS || auditoria.checklist.licencaLocal) ? (((dono.qualificacao || {}).creci) || ((dono.qualificacao || {}).licencaEUA ? dono.qualificacao.licencaEUA + ' / ' + (dono.qualificacao.licencaUF || '') : null)) : null;
  Object.assign(im, F.paraVitrine(d, cot), { frente: d.frente, categoria: d.categoria, subcategoria: d.subcategoria, situacao: d.situacao || 'pronto',
    mobiliario: d.mobiliario || null, cidade: d.cidade, pais: d.pais, uf: d.uf || null, status: 'publicado', selo: 'auditado', dd: true, publicadoEm: agora(), nota: null, auditoria });   // dd: só publica depois do checklist completo do comitê
  historico(im, 'publicado');
}

// GET /api/anuncios/:id/lois → propostas (LOI) recebidas por este anúncio
r.get('/:id/lois', exigirLogin('anunciante'), (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  const lois = (req.store.db.lois || []).filter(l => l.imovelId === im.id).map(l => {
    const inv = req.store.db.usuarios.find(u => u.id === l.investidorId) || {};
    return { ...l, investidor: { nome: String(inv.nome || '').split(' ')[0], pais: inv.pais || '', nivel: inv.nivel || 1 } };
  }).reverse();
  res.json({ lois });
});

// POST /api/anuncios/:id/lois/:loiId/responder  { decisao: aceita | recusada }
r.post('/:id/lois/:loiId/responder', exigirLogin('anunciante'), rota(async (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  const l = (req.store.db.lois || []).find(x => x.id === Number(req.params.loiId) && x.imovelId === im.id);
  if (!l) return erro(res, 404, 'loi_nao_encontrada', 'Proposta não encontrada.');
  const dec = (req.body || {}).decisao;
  if (!['aceita', 'recusada'].includes(dec)) return erro(res, 400, 'decisao_invalida', 'Decisão deve ser aceita ou recusada.');
  if (l.status !== 'enviada') return erro(res, 409, 'loi_respondida', 'Esta proposta já foi respondida.');
  l.status = dec; l.respondidaEm = agora(); await req.store.salvar();
  res.json({ loi: l });
}));

// POST /api/anuncios/:id/concluir → negócio fechado: sai da vitrine
r.post('/:id/concluir', exigirLogin('anunciante'), rota(async (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  if (im.status !== 'publicado') return erro(res, 409, 'nao_publicado', 'Só anúncios publicados podem ser concluídos.');
  im.status = 'concluido'; historico(im, 'concluido'); await req.store.salvar();
  res.json({ anuncio: resumo(im) });
}));

// ---- Solicitações do anunciante ao comitê (alterar dados/fotos/preço ou remover o anúncio) ----
// O anunciante NÃO altera nem remove sozinho um anúncio publicado: ele avisa o comitê, que atende (edita, tira do ar ou arquiva).
// POST /api/anuncios/:id/solicitacoes { tipo: 'alterar' | 'remover', mensagem }
r.post('/:id/solicitacoes', exigirLogin('anunciante'), rota(async (req, res) => {
  const im = meu(req); if (!im) return erro(res, 404, 'anuncio_nao_encontrado', 'Anúncio não encontrado.');
  if (im.status !== 'publicado') return erro(res, 409, 'nao_publicado', 'Só anúncios publicados recebem solicitações ao comitê.');
  const tipo = (req.body || {}).tipo === 'remover' ? 'remover' : 'alterar';
  // alteração pelo formulário: lista de campos { campo, rotulo, depois }; o "antes" vem do anúncio (não do cliente)
  const BLOQ = ['lastro', 'donoMatricula', 'donoMandato', 'plano', 'perfilAnuncio', 'modalidade', 'frente', 'categoria', 'subcategoria', 'situacao', 'mobiliario', 'id', 'status', 'codigo'];
  const plano = d => { const o = {}; Object.keys(d || {}).forEach(k => { const v = d[k]; if ((k === 'esp' || k === 'fin') && v && typeof v === 'object') Object.keys(v).forEach(x => { o[k + '.' + x] = v[x]; }); else o[k] = v; }); return o; };
  const atual = plano(im.dados), mudancas = [];
  if (tipo === 'alterar' && Array.isArray((req.body || {}).mudancas)) {
    for (const m of req.body.mudancas.slice(0, 80)) {
      const campo = m && typeof m.campo === 'string' ? m.campo : ''; const raiz = campo.split('.')[0];
      if (!/^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)?$/.test(campo) || BLOQ.includes(raiz) || (campo.includes('.') && !['esp', 'fin'].includes(raiz))) return erro(res, 400, 'campo_invalido', 'Campo não pode ser alterado por aqui: ' + campo.slice(0, 40));
      let d = m.depois;
      if (campo === 'fotos') { if (!Array.isArray(d)) return erro(res, 400, 'campo_invalido', 'Fotos inválidas.'); d = d.filter(f => typeof f === 'string' && (f.startsWith('data:image/') || f.startsWith('https://'))).slice(0, 6); }
      else if (typeof d === 'string') d = d.slice(0, 4000); else if (!(typeof d === 'number' || typeof d === 'boolean')) d = '';
      mudancas.push({ campo, rotulo: String(m.rotulo || campo).slice(0, 80), antes: atual[campo] === undefined ? '' : atual[campo], depois: d });
    }
  }
  const mensagem = (String((req.body || {}).mensagem || '').trim() || (mudancas.length ? 'Alteração pelo formulário' : '')).slice(0, 1500);
  if (mensagem.length < 5) return erro(res, 400, 'mensagem_obrigatoria', 'Descreva o que você quer alterar ou o motivo da remoção.');
  const db = req.store.db; db.solicitacoes = db.solicitacoes || [];
  if (db.solicitacoes.some(x => x.anuncioId === im.id && x.status === 'aberta')) return erro(res, 409, 'ja_aberta', 'Já existe uma solicitação aberta para este anúncio. Aguarde o comitê.');
  const sol = { id: (db.solicitacoes.reduce((m, x) => Math.max(m, x.id), 0)) + 1, anuncioId: im.id, codigo: im.codigo, anuncianteId: req.usuario.id, tipo, mensagem, status: 'aberta', criadaEm: agora() };
  if (mudancas.length) sol.mudancas = mudancas;
  db.solicitacoes.push(sol); historico(im, 'solicitacao_' + tipo, mensagem); await req.store.salvar();
  res.status(201).json({ solicitacao: sol });
}));

module.exports = r;
module.exports.publicar = publicar;
module.exports.contratoValido = contratoValido;
module.exports.resumo = resumo;
module.exports.historico = historico;

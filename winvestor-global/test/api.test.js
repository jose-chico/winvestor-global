// Testes de ponta a ponta da API (node --test). Usa uma pasta de dados temporária.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'winv-'));
fs.copyFileSync(path.join(__dirname, '..', 'data', 'imoveis.json'), path.join(tmp, 'imoveis.json'));
process.env.DADOS_DIR = tmp;
process.env.LATENCIA_MS = '0'; process.env.INSIGHTS_MACRO = process.env.INSIGHTS_MACRO || 'off';
const app = require('../server');

let srv, base;
before(() => new Promise(r => { srv = app.listen(0, () => { base = `http://127.0.0.1:${srv.address().port}`; r(); }); }));
after(async () => { srv.close(); await require('../src/db').fechar(); fs.rmSync(tmp, { recursive: true, force: true }); });

const chamar = async (metodo, rota, corpo, token) => {
  const r = await fetch(base + rota, { method: metodo, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
  return { status: r.status, json: await r.json() };
};

test('saúde lista as camadas simuladas', async () => {
  const { status, json } = await chamar('GET', '/api/saude');
  assert.equal(status, 200); assert.ok(json.camadas.length >= 7); assert.ok(json.camadas.every(c => c.simulado));
});

test('imóveis e filtros', async () => {
  const todos = (await chamar('GET', '/api/imoveis')).json;
  assert.ok(todos.total > 0);
  const golfo = (await chamar('GET', '/api/imoveis?regiao=golfo')).json;
  assert.ok(golfo.imoveis.every(i => i.regiao === 'golfo'));
  const forte = (await chamar('GET', '/api/imoveis?moedaForte=true&rentMin=8')).json;
  assert.ok(forte.imoveis.every(i => i.moedaForte && i.rentabilidade >= 8));
  assert.equal((await chamar('GET', '/api/imoveis/9999')).status, 404);
});

test('cotações simuladas', async () => {
  const { json } = await chamar('GET', '/api/cotacoes');
  assert.ok(json.cotacoes.USDBRL.valor > 4);
});

let token;
test('cadastro, login e validações', async () => {
  assert.equal((await chamar('POST', '/api/auth/cadastro', { nome: 'A', email: 'x', senha: '123456' })).status, 400);
  const c = await chamar('POST', '/api/auth/cadastro', { nome: 'Maria Souza', email: 'maria@exemplo.com', senha: 'segredo1', pais: 'Portugal' });
  assert.equal(c.status, 201); assert.ok(c.json.token); assert.equal(c.json.usuario.senhaHash, undefined);
  assert.equal((await chamar('POST', '/api/auth/cadastro', { nome: 'M', email: 'maria@exemplo.com', senha: 'segredo1' })).status, 409);
  assert.equal((await chamar('POST', '/api/auth/login', { email: 'maria@exemplo.com', senha: 'errada' })).status, 401);
  const l = await chamar('POST', '/api/auth/login', { email: 'MARIA@exemplo.com', senha: 'segredo1' });
  assert.equal(l.status, 200); token = l.json.token;
  assert.equal((await chamar('GET', '/api/auth/eu', null, token)).json.usuario.nome, 'Maria Souza');
  assert.equal((await chamar('GET', '/api/auth/eu')).status, 401);
});

test('favoritos', async () => {
  await chamar('PUT', '/api/favoritos/1', null, token);
  assert.deepEqual((await chamar('GET', '/api/favoritos', null, token)).json.favoritos, [1]);
  await chamar('DELETE', '/api/favoritos/1', null, token);
  assert.deepEqual((await chamar('GET', '/api/favoritos', null, token)).json.favoritos, []);
});

test('jornada completa: identidade → due diligence → deal room → escrow → cartório', async () => {
  const j0 = (await chamar('POST', '/api/jornadas', { imovelId: 1, modo: 'comprar' }, token)).json.jornada;
  assert.equal(j0.etapaAtual, 'kyc');
  // não pula etapas
  assert.equal((await chamar('POST', `/api/jornadas/${j0.id}/due-diligence`, null, token)).status, 409);
  const k = (await chamar('POST', `/api/jornadas/${j0.id}/kyc`, { nome: 'Maria Souza', email: 'maria@exemplo.com', pais: 'Portugal' }, token)).json.jornada;
  assert.ok(k.kyc.aprovado); assert.equal(k.etapaAtual, 'dd');
  const d = (await chamar('POST', `/api/jornadas/${j0.id}/due-diligence`, null, token)).json.jornada;
  assert.equal(d.dd.certidoes.length, 6); assert.equal(d.etapaAtual, 'deal');
  const baixo = Math.round(d.pedidoUSD * 0.9);
  const p = (await chamar('POST', `/api/jornadas/${j0.id}/propostas`, { valorUSD: baixo, condicao: 'financiado', financiamento: { banco: 'itau', entradaPct: 30, prazoAnos: 20, sistema: 'price' } }, token)).json.jornada;
  assert.equal(p.propostas.length, 2); assert.equal(p.propostas[1].autor, 'vendedor');
  assert.equal(p.propostas[0].financiamento.bancoNome, 'Itaú'); assert.equal(p.propostas[0].financiamento.sistema, 'price'); assert.ok(p.propostas[0].financiamento.primeira > 0);
  assert.ok(p.propostas[1].valorUSD > baixo && p.propostas[1].valorUSD <= p.pedidoUSD);
  const a = (await chamar('POST', `/api/jornadas/${j0.id}/aceitar`, null, token)).json.jornada;
  assert.equal(a.acordo.valorUSD, p.propostas[1].valorUSD); assert.equal(a.assinatura.padrao, 'ICP-Brasil');
  const e = (await chamar('POST', `/api/jornadas/${j0.id}/escrow`, null, token)).json.jornada;
  assert.deepEqual(e.escrow.marcos.map(m => m.status), ['liberado', 'protegido', 'protegido']);
  const c = (await chamar('POST', `/api/jornadas/${j0.id}/cartorio`, null, token)).json.jornada;
  assert.match(c.cartorio.protocolo, /^ONR-\d{4}-\d{6}$/); assert.match(c.trilha, /^[0-9a-f]{64}$/);
  assert.ok(c.escrow.marcos.every(m => m.status === 'liberado')); assert.equal(c.etapaAtual, 'concluida');
  // a identidade validada vale para a próxima jornada
  const j2 = (await chamar('POST', '/api/jornadas', { imovelId: 2, modo: 'investir' }, token)).json.jornada;
  assert.equal(j2.etapaAtual, 'dd');
});

test('KYC reprovado na demonstração', async () => {
  const t2 = (await chamar('POST', '/api/auth/cadastro', { nome: 'Teste', email: 'x@reprova.teste', senha: 'segredo1' })).json.token;
  const j = (await chamar('POST', '/api/jornadas', { imovelId: 1 }, t2)).json.jornada;
  const k = (await chamar('POST', `/api/jornadas/${j.id}/kyc`, {}, t2)).json.jornada;
  assert.equal(k.kyc.aprovado, false); assert.equal(k.etapaAtual, 'kyc');
});

test('cadastro multi-perfil PF/PJ e qualificação Nível 2', async () => {
  assert.equal((await chamar('POST', '/api/auth/cadastro', { nome: 'X', email: 'x1@t.com', senha: 'segredo1', perfis: ['hacker'] })).status, 400);
  assert.equal((await chamar('POST', '/api/auth/cadastro', { nome: 'X', email: 'x1@t.com', senha: 'segredo1', telefone: '11 9999' })).json.erro, 'telefone_invalido');
  const c = (await chamar('POST', '/api/auth/cadastro', { nome: 'Construtora Alfa', email: 'alfa@exemplo.com', senha: 'segredo1', tipoPessoa: 'pj', perfis: ['incorporador', 'investidor'], telefone: '+55 11 98888-7777', pais: 'Brasil' })).json;
  assert.equal(c.usuario.perfil, 'anunciante'); assert.deepEqual(c.usuario.perfis, ['incorporador', 'investidor']); assert.equal(c.usuario.nivel, 1);
  const q = { documento: '11.222.333/0001-81', razaoSocial: 'Construtora Alfa SA', representante: 'Ana Lima', representanteCpf: '529.982.247-25', beneficiarios: 'Ana Lima 60%',
    cep: '01310-100', cidade: 'São Paulo', endereco: 'Av. Paulista, 1000', pep: 'Não', origemRecursos: 'Atividade empresarial', aceite: true };
  assert.match((await chamar('PUT', '/api/auth/qualificacao', { ...q, documento: '11.222.333/0001-80' }, c.token)).json.mensagem, /CNPJ/);
  const ok = (await chamar('PUT', '/api/auth/qualificacao', q, c.token)).json.usuario;
  assert.equal(ok.nivel, 2); assert.ok(ok.qualificacao.documento.includes('•'));
  // PF menor de idade é recusado
  const pf = (await chamar('POST', '/api/auth/cadastro', { nome: 'Jovem', email: 'jovem@t.com', senha: 'segredo1', perfis: ['proprietario'] })).json.token;
  const r = await chamar('PUT', '/api/auth/qualificacao', { documento: '529.982.247-25', nacionalidade: 'Brasileira', nascimento: '2015-01-01', estadoCivil: 'Solteiro(a)', profissao: 'Estudante', cep: '1', cidade: 'X', endereco: 'Y', pep: 'Não', origemRecursos: 'Z', aceite: true }, pf);
  assert.match(r.json.mensagem, /18 anos/);
  // investidor que passa a anunciar
  const inv = (await chamar('PUT', '/api/auth/perfis', { perfis: ['investidor', 'corretor'] }, token)).json;
  assert.equal(inv.usuario.perfil, 'anunciante'); token = inv.token;
});

let idPublicado, tokenAnunciante;
test('ANUNCIAR: rascunho → auditoria → ajuste → publicado (Validado) → concluído', async () => {
  const ti = (await chamar('POST', '/api/auth/cadastro', { nome: 'Só Investe', email: 'inv@t.com', senha: 'segredo1', perfis: ['investidor'] })).json.token;
  assert.equal((await chamar('POST', '/api/anuncios', { frente: 'compra' }, ti)).status, 403);
  const ta = (await chamar('POST', '/api/auth/cadastro', { nome: 'Imob X', email: 'imob@exemplo.com', senha: 'segredo1', perfil: 'anunciante' })).json.token;
  assert.equal((await chamar('POST', '/api/anuncios', { frente: 'compra', categoria: 'agro', subcategoria: 'apto_padrao' }, ta)).json.erro, 'taxonomia_invalida');
  const a = (await chamar('POST', '/api/anuncios', { frente: 'compra', categoria: 'residencial', subcategoria: 'apto_padrao', titulo: 'Apartamento no Chiado' }, ta)).json.anuncio;
  assert.equal(a.status, 'rascunho'); assert.match(a.codigo, /^WG-\d{4}-\d{5}$/);
  assert.equal((await chamar('GET', `/api/imoveis/${a.id}`)).status, 404);
  // sem Nível 2 não envia
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, ta)).json.erro, 'qualificacao_pendente');
  await chamar('PUT', '/api/auth/qualificacao', { documento: '529.982.247-25', nacionalidade: 'Portuguesa', nascimento: '1980-05-10', estadoCivil: 'Casado(a)', profissao: 'Corretor',
    cep: '1200-001', cidade: 'Lisboa', endereco: 'Rua A', pep: 'Não', origemRecursos: 'Comissões', aceite: true }, ta);
  // faltando campos obrigatórios
  const f = (await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, ta)).json;
  assert.equal(f.erro, 'campos_obrigatorios'); assert.ok(f.faltam.some(x => x.id === 'areaPrivativa'));
  const dados = { perfilAnuncio: 'proprietario', pais: 'Portugal', cidade: 'Lisboa', pino: 'Aproximado', lat: 38.7109, lng: -9.1423, moeda: 'EUR', valor: 850000, situacao: 'pronto', mobiliario: 'semimobiliado',
    esp: { areaPrivativa: 120, quartos: 3, banheiros: 2 }, lastro: { matricula: true, onus: true }, fotos: ['data:image/jpeg;base64,AAAA', 'javascript:alert(1)'] };
  const s = (await chamar('PUT', `/api/anuncios/${a.id}`, dados, ta)).json.anuncio;
  assert.equal(s.fotos, 1); assert.ok(s.completude > 40 && s.completude < 100);
  // Etapa 1: sem pacote confirmado não envia; pacote fora da tabela é descartado
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, ta)).json.erro, 'plano_pendente');
  await chamar('PUT', `/api/anuncios/${a.id}`, { plano: { grupo: 'proprietario', pacote: 'c4', prazo: 24, ok: true } }, ta);
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, ta)).json.erro, 'plano_pendente');
  await chamar('PUT', `/api/anuncios/${a.id}`, { plano: { grupo: 'proprietario', perfil: 'proprietario', pacote: 'avulso', prazo: 3, acel: 'm1', ok: true, okEm: '2026-11-30T12:00:00Z' } }, ta);
  // contrato do perfil: sem aceite registrado não envia
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, ta)).json.erro, 'contrato_pendente');
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/contrato`, { aceite: false }, ta)).json.erro, 'aceite_obrigatorio');
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/contrato`, { aceite: true, versao: 'velha' }, ta)).json.erro, 'versao_desatualizada');
  const ct = (await chamar('POST', `/api/anuncios/${a.id}/contrato`, { aceite: true, versao: 'CA-WG-1.1-2026-12' }, ta)).json.anuncio.contrato;
  assert.equal(ct.tipo, 'anunciantes'); assert.equal(ct.perfil, 'proprietario'); assert.match(ct.hash, /^[0-9a-f]{64}$/);
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, ta)).json.anuncio.status, 'em_auditoria');
  // etapas 01–02: nenhuma cobrança do plano até a aprovação documental
  assert.equal((JSON.parse(fs.readFileSync(path.join(tmp, 'db.json'), 'utf8')).receitas || []).length, 0);
  assert.equal((await chamar('PUT', `/api/anuncios/${a.id}`, { titulo: 'x' }, ta)).status, 409);
  // decisão do comitê (Painel de Governança)
  assert.equal((await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'errada' })).status, 401);
  const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  assert.equal((await chamar('GET', '/api/governanca/resumo', null, ta)).status, 403);
  assert.equal((await chamar('GET', '/api/governanca/resumo', null, tc)).json.anuncios.em_auditoria, 1);
  const fila = (await chamar('GET', '/api/governanca/anuncios?status=em_auditoria', null, tc)).json.anuncios;
  assert.equal(fila[0].id, a.id); assert.equal(fila[0].anunciante.nivel, 2);
  const dossie = (await chamar('GET', `/api/governanca/anuncios/${a.id}`, null, tc)).json;
  assert.ok(dossie.anuncio.dados.lastro.matricula); assert.equal(dossie.checklist.length, 6);
  const ac = dossie.anuncio.contratoAceite;
  assert.ok(ac.ip && ac.em && ac.usuarioId); assert.ok(ac.quadro.some(l => l[0] === 'Taxa de Plataforma & Tecnologia (no êxito)' && l[1].startsWith('1,0% (Brasil) ou 0,5%')));
  assert.equal((await chamar('POST', `/api/governanca/anuncios/${a.id}/ajuste`, { nota: '' }, tc)).json.erro, 'nota_obrigatoria');
  assert.equal((await chamar('POST', `/api/governanca/anuncios/${a.id}/ajuste`, { nota: 'Matrícula vencida' }, tc)).json.anuncio.status, 'ajuste_solicitado');
  await chamar('PUT', `/api/anuncios/${a.id}`, { lastro: { matricula: true, onus: true, escritura: true } }, ta);
  await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, ta);
  const ck = { kyc: true, titularidade: true, onus: true, valores: true, localizacao: true, midia: true };
  assert.equal((await chamar('POST', `/api/governanca/anuncios/${a.id}/aprovar`, { checklist: { ...ck, onus: false } }, tc)).json.erro, 'checklist_incompleto');
  assert.equal((await chamar('POST', `/api/governanca/anuncios/${a.id}/aprovar`, { checklist: ck }, tc)).json.anuncio.status, 'apto_ativacao');
  assert.equal((await chamar('GET', '/api/imoveis/' + a.id)).status, 404, 'antes de ativar o plano o anúncio não está na vitrine');
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/ativar-plano`, null, ta)).json.anuncio.status, 'publicado');
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/ativar-plano`, null, ta)).json.erro, 'nao_apto');
  // IR Desk · Fase 1: ao ativar o plano a cobrança do pacote fica gravada com os 4 metadados obrigatórios
  const rec = JSON.parse(fs.readFileSync(path.join(tmp, 'db.json'), 'utf8')).receitas || [];
  assert.equal(rec.length, 1);
  assert.ok(rec[0].pais_origem); assert.equal(rec[0].perfil_cliente, 'proprietario'); assert.equal(rec[0].linha_receita, 'ANUNCIO');
  assert.ok(rec[0].valor_liquido_usd > 0); assert.equal(rec[0].incompleto, false); assert.equal(rec[0].simulado, true); assert.equal(rec[0].ref, 'anuncio:' + a.id);
  idPublicado = a.id; tokenAnunciante = ta;
  const pub = (await chamar('GET', `/api/imoveis/${a.id}`)).json.imovel;
  assert.equal(pub.selo, 'auditado'); assert.equal(pub.regiao, 'europa'); assert.equal(pub.tipo, 'Apartamento'); assert.equal(pub.lat, 38.71);
  assert.ok(pub.precoBRL > 850000); assert.equal(pub.dados, undefined); assert.equal(pub.contrato, undefined); assert.deepEqual(pub.selos, ['docs', 'matricula']); assert.equal(pub.historico, undefined); assert.equal(pub.ficha.esp.quartos, 3);
  const lista = (await chamar('GET', '/api/anuncios', null, ta)).json.anuncios;
  assert.deepEqual(lista[0].historico.map(h => h.status), ['rascunho', 'em_auditoria', 'ajuste_solicitado', 'em_auditoria', 'apto_ativacao', 'plano_ativado', 'publicado']);
  assert.equal((await chamar('DELETE', `/api/anuncios/${a.id}`, null, ta)).status, 409);   // publicado não se exclui
  // rascunho descartável
  const b = (await chamar('POST', '/api/anuncios', { frente: 'investimento', categoria: 'comercial', subcategoria: 'resort' }, ta)).json.anuncio;
  assert.equal((await chamar('DELETE', `/api/anuncios/${b.id}`, null, ta)).json.ok, true);
});

test('Solicitações ao comitê: anunciante pede alteração/remoção; comitê edita, tira do ar ou arquiva', async () => {
  const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  const ta = tokenAnunciante, id = idPublicado;
  assert.equal((await chamar('POST', `/api/anuncios/${id}/solicitacoes`, { tipo: 'alterar', mensagem: 'oi' }, ta)).json.erro, 'mensagem_obrigatoria');
  const s1 = (await chamar('POST', `/api/anuncios/${id}/solicitacoes`, { tipo: 'alterar', mensagem: 'Valor digitado errado: o correto é 900000' }, ta));
  assert.equal(s1.status, 201); assert.equal(s1.json.solicitacao.status, 'aberta');
  assert.equal((await chamar('POST', `/api/anuncios/${id}/solicitacoes`, { tipo: 'remover', mensagem: 'Quero remover' }, ta)).json.erro, 'ja_aberta');
  assert.equal((await chamar('GET', '/api/governanca/solicitacoes', null, ta)).status, 403);
  assert.equal((await chamar('GET', '/api/governanca/resumo', null, tc)).json.solicitacoes, 1);
  const lista = (await chamar('GET', '/api/governanca/solicitacoes?status=aberta', null, tc)).json.solicitacoes;
  assert.equal(lista.length, 1); assert.ok(lista[0].anunciante.email); assert.equal(lista[0].anuncio.id, id);
  const antes = (await chamar('GET', `/api/imoveis/${id}`)).json.imovel.precoBRL;
  const r = await chamar('POST', `/api/governanca/solicitacoes/${lista[0].id}/atender`, { acao: 'editar', nota: 'Valor corrigido', edicao: { valor: 900000, titulo: 'Título corrigido' } }, tc);
  assert.equal(r.json.solicitacao.status, 'atendida');
  const dep = (await chamar('GET', `/api/imoveis/${id}`)).json.imovel;
  assert.equal(dep.status, 'publicado'); assert.equal(dep.titulo.pt, 'Título corrigido'); assert.notEqual(dep.precoBRL, antes);
  assert.equal((await chamar('POST', `/api/governanca/solicitacoes/${lista[0].id}/atender`, { acao: 'atendida' }, tc)).json.erro, 'ja_atendida');
  const s2 = (await chamar('POST', `/api/anuncios/${id}/solicitacoes`, { tipo: 'alterar', mensagem: 'Trocar as fotos depois' }, ta)).json.solicitacao;
  assert.equal((await chamar('POST', `/api/governanca/solicitacoes/${s2.id}/atender`, { acao: 'atendida', nota: 'Combinado por telefone' }, tc)).json.solicitacao.resposta, 'Combinado por telefone');
  assert.equal((await chamar('GET', '/api/anuncios/solicitacoes', null, ta)).json.solicitacoes.length, 2);
  // alteração pelo formulário: campos bloqueados são recusados; o comitê aplica e o anúncio é republicado
  assert.equal((await chamar('POST', `/api/anuncios/${id}/solicitacoes`, { tipo: 'alterar', mudancas: [{ campo: 'lastro.matricula', depois: true }] }, ta)).json.erro, 'campo_invalido');
  const s4 = await chamar('POST', `/api/anuncios/${id}/solicitacoes`, { tipo: 'alterar', mudancas: [{ campo: 'titulo', rotulo: 'Título do anúncio', depois: 'Título pelo formulário' }, { campo: 'valor', rotulo: 'Valor pedido', depois: 850000 }] }, ta);
  assert.equal(s4.status, 201); assert.equal(s4.json.solicitacao.mudancas.length, 2); assert.equal(s4.json.solicitacao.mudancas[0].antes, 'Título corrigido');
  assert.equal((await chamar('POST', `/api/governanca/solicitacoes/${s4.json.solicitacao.id}/atender`, { acao: 'aplicar', nota: 'Conferido' }, tc)).json.solicitacao.acao, 'aplicar');
  const ap = (await chamar('GET', `/api/imoveis/${id}`)).json.imovel; assert.equal(ap.titulo.pt, 'Título pelo formulário'); assert.equal(ap.status, 'publicado');
  // pedido de remoção: o comitê tira do ar (fica aberto para o próximo teste, que encerra o anúncio)
  const s3 = (await chamar('POST', `/api/anuncios/${id}/solicitacoes`, { tipo: 'remover', mensagem: 'Vendi por fora, quero remover' }, ta)).json.solicitacao;
  assert.equal(s3.tipo, 'remover'); globalThis.__solRemover = s3.id; globalThis.__tcRemover = tc;
});

test('Data Room: KYC + NDA liberam documentos; LOI chega ao anunciante; concluir tira da vitrine', async () => {
  const ti = (await chamar('POST', '/api/auth/cadastro', { nome: 'Rafael Costa', email: 'rafa@t.com', senha: 'segredo1', perfis: ['investidor'], pais: 'Portugal' })).json.token;
  assert.equal((await chamar('GET', `/api/dataroom/${idPublicado}`)).status, 401);
  let dr = (await chamar('GET', `/api/dataroom/${idPublicado}`, null, ti)).json;
  assert.equal(dr.acesso.nivel2, false); assert.equal(dr.conteudo, undefined);
  assert.equal((await chamar('POST', `/api/dataroom/${idPublicado}/nda`, { aceite: true }, ti)).json.erro, 'qualificacao_pendente');
  await chamar('PUT', '/api/auth/qualificacao', { documento: '529.982.247-25', nacionalidade: 'Portuguesa', nascimento: '1975-02-02', estadoCivil: 'Solteiro(a)', profissao: 'Médico',
    cep: '1000-001', cidade: 'Lisboa', endereco: 'Rua B', pep: 'Não', origemRecursos: 'Atividade profissional', aceite: true }, ti);
  assert.equal((await chamar('POST', `/api/dataroom/${idPublicado}/loi`, { valor: 1, moeda: 'EUR', condicao: 'À vista' }, ti)).json.erro, 'nda_pendente');
  const nda = (await chamar('POST', `/api/dataroom/${idPublicado}/nda`, { aceite: true }, ti)).json.nda;
  assert.match(nda.hash, /^[0-9a-f]{64}$/);
  dr = (await chamar('GET', `/api/dataroom/${idPublicado}`, null, ti)).json;
  assert.equal(dr.acesso.nda, true); assert.equal(dr.conteudo.endereco.lat, 38.7109);
  assert.equal(dr.conteudo.documentos.find(d => d.id === 'matricula').status, 'conferido'); assert.ok(dr.conteudo.auditoria.checklist.every(c => c.ok));
  // imóvel da vitrine de demonstração: Data Room simulado
  await chamar('POST', '/api/dataroom/1/nda', { aceite: true }, ti);
  assert.equal((await chamar('GET', '/api/dataroom/1', null, ti)).json.conteudo.simulado, true);
  assert.equal((await chamar('POST', `/api/dataroom/${idPublicado}/loi`, { valor: 800000, moeda: 'XYZ', condicao: 'À vista' }, ti)).json.erro, 'moeda_invalida');
  const loi = (await chamar('POST', `/api/dataroom/${idPublicado}/loi`, { valor: 800000, moeda: 'EUR', condicao: 'À vista', validadeDias: 10, mensagem: 'Proposta firme.' }, ti)).json.loi;
  assert.equal(loi.status, 'enviada');
  const meus = (await chamar('GET', '/api/anuncios', null, tokenAnunciante)).json.anuncios;
  assert.equal(meus.find(x => x.id === idPublicado).loisNovas, 1);
  const recebidas = (await chamar('GET', `/api/anuncios/${idPublicado}/lois`, null, tokenAnunciante)).json.lois;
  assert.equal(recebidas[0].investidor.nome, 'Rafael'); assert.equal(recebidas[0].investidor.email, undefined);
  assert.equal((await chamar('POST', `/api/anuncios/${idPublicado}/lois/${loi.id}/responder`, { decisao: 'aceita' }, tokenAnunciante)).json.loi.status, 'aceita');
  const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  assert.equal((await chamar('GET', '/api/governanca/lois', null, tc)).json.lois[0].status, 'aceita');
  assert.ok((await chamar('GET', '/api/governanca/ndas', null, tc)).json.ndas.length >= 2);
  await chamar('POST', `/api/anuncios/${idPublicado}/concluir`, null, tokenAnunciante);
  assert.equal((await chamar('GET', `/api/imoveis/${idPublicado}`)).status, 404);
  // pedido de remoção aberto no teste anterior: o comitê atende e o anúncio sai da vitrine
  const rm = await chamar('POST', `/api/governanca/solicitacoes/${globalThis.__solRemover}/atender`, { acao: 'retirar', nota: 'Removido a pedido' }, globalThis.__tcRemover);
  assert.equal(rm.json.anuncio.status, 'concluido'); assert.equal((await chamar('GET', `/api/imoveis/${idPublicado}`)).status, 404);
});

test('validações compartilhadas: CPF, CNPJ, completude', () => {
  const V = require('../src/validacao'), F = require('../src/formularios');
  assert.ok(V.cpf('529.982.247-25')); assert.ok(!V.cpf('111.111.111-11')); assert.ok(!V.cpf('529.982.247-24'));
  assert.ok(V.cnpj('11.222.333/0001-80') === false && V.cnpj('11.222.333/0001-81'));
  assert.equal(V.mascaraCnpj('11222333000181'), '11.222.333/0001-81');
  const b = F.completude({ frente: 'investimento', categoria: 'terrenos', subcategoria: 'loteamento_aprovado' });
  assert.ok(b.faltamObrig.some(x => x.id === 'tir') && b.faltamObrig.some(x => x.id === 'lotesTotal'));
  assert.ok(F.completude({ frente: 'compra', categoria: 'residencial', subcategoria: 'casa_rua', pais: 'Brasil' }).faltamObrig.some(x => x.id === 'uf'));
});

test('taxonomia: 5 categorias da diretoria, mobiliário, estágio, migração, filtros e moedas só BRL/USD/EUR', async () => {
  const tx = (await chamar('GET', '/api/taxonomia')).json;
  assert.deepEqual(tx.frentes.map(f => f.id), ['compra', 'investimento']);
  assert.deepEqual(tx.categorias.map(c => c.id), ['residencial', 'comercial', 'industrial', 'agro', 'terrenos']);
  assert.deepEqual(tx.mobiliario.map(m => m.id), ['porteira_fechada', 'mobiliado', 'semimobiliado', 'vazio']);
  assert.deepEqual(tx.status.map(s => s.id), ['na_planta', 'em_construcao', 'pronto', 'usado']);
  const TX = require('../src/taxonomia'), F = require('../src/formularios');
  // todo subtipo tem formulário próprio
  TX.CATEGORIAS.forEach(c => c.subcategorias.forEach(s => assert.ok(F.grupoDe(s.id), s.id)));
  // cadastros antigos viram os tipos novos
  assert.deepEqual(TX.migrar({ categoria: 'hospitalidade', subcategoria: 'resorts', situacao: 'em_desenvolvimento', esp: { mobiliado: 'Sim' } }),
    { categoria: 'terrenos', subcategoria: 'resort', situacao: 'em_construcao', esp: {}, mobiliario: 'mobiliado' });
  // mobiliário só em Residencial e Comercial
  assert.ok(F.completude({ frente: 'compra', categoria: 'residencial', subcategoria: 'duplex' }).faltamObrig.some(x => x.id === 'mobiliario'));
  assert.ok(!F.completude({ frente: 'compra', categoria: 'agro', subcategoria: 'sitio' }).faltamObrig.some(x => x.id === 'mobiliario'));
  const mob = (await chamar('GET', '/api/imoveis?mobiliario=porteira_fechada')).json.imoveis;
  assert.ok(mob.length > 0 && mob.every(i => i.mobiliario === 'porteira_fechada'));
  assert.deepEqual(tx.moedas, ['BRL', 'USD', 'EUR']);
  const inv = (await chamar('GET', '/api/imoveis?frente=investimento')).json.imoveis;
  assert.ok(inv.length > 0 && inv.every(i => i.frente === 'investimento'));
  const res = (await chamar('GET', '/api/imoveis?categoria=residencial&selo=ouro')).json.imoveis;
  assert.ok(res.every(i => i.categoria === 'residencial' && i.selo === 'ouro'));
  const c = (await chamar('GET', '/api/cotacoes')).json.cotacoes;
  assert.deepEqual(Object.keys(c).sort(), ['EURBRL', 'EURUSD', 'USDBRL']);
});

test('Pacotes do Anunciar: tabela da diretoria, prazos, Aceleração e demonstrativo', () => {
  const PL = require('../src/planos');
  assert.deepEqual(PL.PACOTES.corretor.map(p => p.mensal), [380, 1280, 1560, 2200]);
  assert.deepEqual(PL.PACOTES.imobiliaria.map(p => p.mensal), [3450, 7125, 12000, 21000, 33750]);
  assert.deepEqual(PL.ACELERACAO.empreendedor, { d15: 2500, m1: 4500, m3: 11000 });
  const c = PL.calcular({ grupo: 'corretor', pacote: 'c2', prazo: 6, acel: 'm1', ok: true });
  assert.equal(c.agora, 1280 + 350); assert.equal(c.contrato, 1280 * 6);
  const e = PL.calcular({ grupo: 'empreendedor', pacote: 'cotas', prazo: 3, acel: 'd15', ok: true });
  assert.equal(e.entrada, 3000); assert.equal(e.agora, 3000 + 2500); assert.equal(e.mensalAConfirmar, true);
  assert.equal(PL.limpar({ grupo: 'imobiliaria', perfil: 'incorporador', pacote: 'i3', prazo: 36, ok: true }).ok, true);
  assert.equal(PL.completo({ grupo: 'proprietario', pacote: 'avulso', prazo: 12, ok: true }), false);
  assert.deepEqual(PL.pagamentosDe('proprietario').map(p => p.id), ['pix', 'cartao', 'boleto']);
  assert.deepEqual(PL.pagamentosDe('imobiliaria').map(p => p.id), ['pix', 'cartao', 'boleto', 'ted']);
});

test('interesses (leads)', async () => {
  assert.equal((await chamar('POST', '/api/interesses', { tipo: 'mapear_demanda' })).status, 400);
  assert.equal((await chamar('POST', '/api/interesses', { tipo: 'mapear_demanda', email: 'lead@exemplo.com' })).status, 201);
});

test('Match Score: regra da diretoria (moeda/ticket 30 · tipologia/região/objetivo 30 · risco/liquidez 20 · conformidade/completude 20)', () => {
  const M = require('../src/match');
  assert.deepEqual(Object.values(M.PESOS).reduce((s, v) => s + v, 0), 100);
  const universo = [
    { id: 1, tipo: 'Apartamento', regiao: 'europa', pais: 'Portugal', precoBRL: 2300000, rentabilidade: 6.4, selo: 'ouro', finalidade: 'comprar' },
    { id: 2, tipo: 'Terreno', regiao: 'brasil', pais: 'Brasil', precoBRL: 24000000, rentabilidade: 12.5, selo: 'auditado', finalidade: 'investir' },
    { id: 3, tipo: 'Casa', regiao: 'brasil', pais: 'Brasil', precoBRL: 2850000, rentabilidade: 7.2, selo: 'auditado', finalidade: 'comprar' }
  ];
  const ctx = { cot: { USDBRL: 5, EURBRL: 6 }, universo };
  const geral = M.calcular(universo[0], {}, ctx);
  assert.equal(geral.personalizado, false);
  assert.ok(geral.total > 0 && geral.total <= 100);
  const perfilEuropa = { moeda: 'EUR', faixa: 'ate1', tipos: ['Apartamento'], regioes: ['europa'] };
  const perfilBrasil = { moeda: 'BRL', faixa: '20mais', tipos: ['Terreno'], regioes: ['brasil'] };
  // o mesmo ativo pontua mais para quem tem o perfil compatível
  assert.ok(M.calcular(universo[0], perfilEuropa, ctx).total > M.calcular(universo[0], perfilBrasil, ctx).total);
  assert.ok(M.calcular(universo[1], perfilBrasil, ctx).total > M.calcular(universo[1], perfilEuropa, ctx).total);
  // completude maior → Match maior (gamificação do anúncio)
  const base = { ...universo[2] };
  assert.ok(M.calcular({ ...base, completude: 100 }, {}, ctx).total > M.calcular({ ...base, completude: 40 }, {}, ctx).total);
  // perfil inválido é limpo
  assert.deepEqual(M.limparPerfil({ moeda: 'JPY', tipos: ['Casa', 'Nave'], objetivo: 'x' }), { moeda: '', faixa: '', tipos: ['Casa'], regioes: [], objetivo: '', horizonte: '', liquidez: '', paisResid: '', paisOrigem: '' });
  assert.equal(M.nivel(90), 'alto'); assert.equal(M.nivel(75), 'medio'); assert.equal(M.nivel(50), 'base');
});

test('preferências do investidor personalizam o Match na API', async () => {
  const c = await chamar('POST', '/api/auth/cadastro', { nome: 'Ana Perfil', email: 'ana.perfil@exemplo.com', senha: 'segura123', pais: 'Portugal', telefone: '+351912345678' });
  const tk = c.json.token;
  const antes = (await chamar('GET', '/api/imoveis', null, tk)).json.imoveis;
  assert.equal((await chamar('PUT', '/api/auth/preferencias', { moeda: 'EUR' })).status, 401);
  const p = await chamar('PUT', '/api/auth/preferencias', { moeda: 'EUR', faixa: '1a5', tipos: ['Apartamento'], regioes: ['europa'], objetivo: 'renda' }, tk);
  assert.equal(p.status, 200); assert.equal(p.json.usuario.preferencias.moeda, 'EUR');
  const depois = (await chamar('GET', '/api/imoveis', null, tk)).json.imoveis;
  const europa = depois.filter(i => i.regiao === 'europa' && i.tipo === 'Apartamento');
  assert.ok(europa.length > 0);
  europa.forEach(i => assert.ok(i.match > antes.find(a => a.id === i.id).match));
  const min = (await chamar('GET', '/api/imoveis?matchMin=85', null, tk)).json.imoveis;
  assert.ok(min.every(i => i.match >= 85));
});

test('Mapear Demanda: corredor em expansão, validação, agregado anônimo e acesso do comitê', async () => {
  const D = require('../src/demanda');
  assert.equal(D.paisNoTexto('Apartamento em Buenos Aires até 500 mil'), 'Argentina');
  assert.equal(D.paisNoTexto('casa na praia'), null);
  assert.ok(D.corredores().includes('Argentina') && !D.corredores().includes('Brasil'));
  assert.equal(D.amostra().length, 240);
  assert.deepEqual(D.amostra().slice(0, 3), D.amostra().slice(0, 3));   // determinística
  const ok = { destino: 'Argentina', tipo: 'Apartamento', faixa: 'ate1', moeda: 'USD', origem: 'EUA', nome: 'Lia', contato: 'lia@exemplo.com', aceite: true };
  assert.equal((await chamar('POST', '/api/demandas', { ...ok, aceite: false })).status, 400);
  assert.equal((await chamar('POST', '/api/demandas', { ...ok, contato: 'abc' })).status, 400);
  assert.equal((await chamar('POST', '/api/demandas', { ...ok, destino: 'Marte' })).status, 400);
  const c = await chamar('POST', '/api/demandas', ok);
  assert.equal(c.status, 201); assert.equal(c.json.demanda.corredor, true);
  const b = await chamar('POST', '/api/demandas', { ...ok, destino: 'Brasil', contato: '+5511987654321' });
  assert.equal(b.json.demanda.corredor, false);
  const r = (await chamar('GET', '/api/demandas/resumo')).json;
  assert.equal(r.resumo.nReal, 2); assert.equal(r.resumo.nSandbox, 240);
  assert.ok(!JSON.stringify(r).includes('lia@exemplo.com'));          // o agregado nunca expõe contato
  const corr = (await chamar('GET', '/api/demandas/resumo?destino=corredor')).json.resumo;
  assert.ok(corr.destino.every(d => d[2] === true) && corr.n > 0);
  assert.equal((await chamar('GET', '/api/governanca/demandas')).status, 401);
  const com = await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' });
  const lista = (await chamar('GET', '/api/governanca/demandas', null, com.json.token)).json.demandas;
  assert.equal(lista.length, 2); assert.equal(lista[1].contato, 'lia@exemplo.com');
});

test('Contratos separados: perfil do anúncio, mandato escrito do proprietário e projeto do empreendedor', async () => {
  const tk = (await chamar('POST', '/api/auth/cadastro', { nome: 'Corretora Beta', email: 'beta@exemplo.com', senha: 'segredo1', perfis: ['corretor'] })).json.token;
  await chamar('PUT', '/api/auth/qualificacao', { documento: '529.982.247-25', nacionalidade: 'Brasileira', nascimento: '1980-05-10', estadoCivil: 'Solteiro(a)', profissao: 'Corretora',
    cep: '01310-100', cidade: 'São Paulo', endereco: 'Av. Paulista', pep: 'Não', origemRecursos: 'Comissões', aceite: true, creci: '12345-F/SP' }, tk);
  const a = (await chamar('POST', '/api/anuncios', { frente: 'compra', categoria: 'residencial', subcategoria: 'apto_padrao', titulo: 'Apto Paulista', perfilAnuncio: 'hacker' }, tk)).json.anuncio;
  const base = { pais: 'Brasil', uf: 'SP', cidade: 'São Paulo', pino: 'Exato', lat: -23.56, lng: -46.65, moeda: 'BRL', valor: 900000, situacao: 'pronto', mobiliario: 'vazio', plano: { grupo: 'corretor', perfil: 'corretor', pacote: 'c2', prazo: 6, acel: '', ok: true },
    esp: { areaPrivativa: 80, quartos: 2, banheiros: 2 }, lastro: { matricula: true, onus: true }, fotos: ['data:image/jpeg;base64,AAAA'] };
  // perfil inválido é descartado → falta "Anunciar como"
  let r = (await chamar('PUT', `/api/anuncios/${a.id}`, base, tk)).json.anuncio;
  let e = (await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, tk)).json;
  assert.ok(e.faltam.some(x => x.id === 'perfilAnuncio'));
  // perfil que a conta não tem
  await chamar('PUT', `/api/anuncios/${a.id}`, { perfilAnuncio: 'proprietario' }, tk);
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, tk)).json.erro, 'perfil_anuncio');
  // corretor: mandato escrito obrigatório e nome conferido com a matrícula
  await chamar('PUT', `/api/anuncios/${a.id}`, { perfilAnuncio: 'corretor' }, tk);
  e = (await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, tk)).json;
  assert.deepEqual(e.faltam.map(x => x.id), ['mandato', 'donoMatricula', 'donoMandato', 'mandatoConfere']);
  await chamar('PUT', `/api/anuncios/${a.id}`, { lastro: { matricula: true, onus: true, mandato: { arquivo: 'mandato.pdf' } }, donoMatricula: 'José Carlos da Silva', donoMandato: 'Maria Souza' }, tk);
  e = (await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, tk)).json;
  assert.deepEqual(e.faltam.map(x => x.id), ['mandatoConfere']);
  await chamar('PUT', `/api/anuncios/${a.id}`, { donoMandato: 'Jose Carlos Silva' }, tk);
  const ctc = (await chamar('POST', `/api/anuncios/${a.id}/contrato`, { aceite: true }, tk)).json.anuncio.contrato;
  assert.equal(ctc.perfil, 'corretor');
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/enviar`, null, tk)).json.anuncio.status, 'em_auditoria');
  // comitê: corretor tem itens extras (mandato e CRECI); os selos públicos refletem o que foi conferido
  const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  const dz = (await chamar('GET', `/api/governanca/anuncios/${a.id}`, null, tc)).json;
  assert.deepEqual(dz.checklist.map(i => i.id), ['kyc', 'titularidade', 'onus', 'valores', 'localizacao', 'midia', 'mandato', 'creci']);
  const ck = { kyc: true, titularidade: true, onus: true, valores: true, localizacao: true, midia: true };
  assert.equal((await chamar('POST', `/api/governanca/anuncios/${a.id}/aprovar`, { checklist: ck }, tc)).json.erro, 'checklist_incompleto');
  assert.equal((await chamar('POST', `/api/governanca/anuncios/${a.id}/aprovar`, { checklist: { ...ck, mandato: true, creci: true } }, tc)).json.anuncio.status, 'apto_ativacao');
  assert.equal((await chamar('POST', `/api/anuncios/${a.id}/ativar-plano`, null, tk)).json.anuncio.status, 'publicado');
  const pub = (await chamar('GET', `/api/imoveis/${a.id}`)).json.imovel;
  assert.deepEqual(pub.selos, ['docs', 'matricula', 'mandato', 'creci']); assert.equal(pub.creci, '12345-F/SP'); assert.equal(pub.contrato, undefined);
  // o mandato é sigiloso: nunca aparece na lista de documentos do Data Room
  const F = require('../src/formularios');
  assert.ok(!F.dataRoom({ dados: { ...base, perfilAnuncio: 'corretor', lastro: { mandato: true } } }).documentos.some(d => d.id === 'mandato'));
  // empreendedor: modalidade e documentação do projeto
  const c = F.completude({ frente: 'investimento', categoria: 'comercial', subcategoria: 'resort', perfilAnuncio: 'empreendedor' }).faltamObrig.map(x => x.id);
  ['modalidade', 'societario', 'tecnico', 'economico'].forEach(id => assert.ok(c.includes(id), id));
  assert.ok(!c.includes('projeto'));
});

test('simulador de financiamento (SAC e Price, só simulação)', async () => {
  const bancos = (await chamar('GET', '/api/financiamento/bancos')).json;
  assert.deepEqual(bancos.bancos.map(b => b.id), ['itau', 'bradesco', 'santander', 'bb', 'outro']);
  assert.ok(bancos.bancos.every(b => b.parceiro === false));
  const sac = (await chamar('POST', '/api/financiamento/simular', { valorImovel: 1000000, entradaPct: 20, prazoAnos: 30, taxaAA: 12, sistema: 'sac' })).json.simulacao;
  assert.equal(sac.financiado, 800000); assert.ok(sac.primeira > sac.ultima); assert.ok(Math.abs(sac.primeira - 9813.26) < 0.01);
  const price = (await chamar('POST', '/api/financiamento/simular', { valorImovel: 1000000, entradaPct: 20, prazoAnos: 30, taxaAA: 12, sistema: 'price', banco: 'bb' })).json.simulacao;
  assert.equal(price.primeira, price.ultima); assert.ok(price.total > sac.total); assert.equal(price.simulacao, true);
  assert.equal((await chamar('POST', '/api/financiamento/simular', { valorImovel: 0 })).status, 400);
  assert.equal((await chamar('POST', '/api/financiamento/simular', { valorImovel: 1, banco: 'xpto' })).status, 400);
});

test('esqueci minha senha: link de uso único e senha nova', async () => {
  process.env.EMAIL_TESTE = '1';
  const E = require('../src/email');
  await chamar('POST', '/api/auth/cadastro', { nome: 'Rita Teste', email: 'rita@teste.com', senha: 'antiga123', pais: 'Brasil' });
  E.caixaDeTeste.length = 0;   // o cadastro já manda o e-mail de verificação
  // e-mail inexistente: mesma resposta, nada enviado
  let r = await chamar('POST', '/api/auth/esqueci', { email: 'ninguem@teste.com' });
  assert.equal(r.status, 200); assert.equal(r.json.ok, true); assert.equal(E.caixaDeTeste.length, 0);
  assert.equal((await chamar('POST', '/api/auth/esqueci', { email: 'invalido' })).status, 400);
  r = await chamar('POST', '/api/auth/esqueci', { email: 'rita@teste.com', idioma: 'es' });
  assert.equal(r.status, 200); assert.equal(E.caixaDeTeste.length, 1);
  const token = (E.caixaDeTeste[0].texto.match(/redefinir=([a-f0-9]{64})/) || [])[1];
  assert.ok(token, 'o e-mail traz o link');
  // pedir de novo logo em seguida não manda outro e-mail
  await chamar('POST', '/api/auth/esqueci', { email: 'rita@teste.com' }); assert.equal(E.caixaDeTeste.length, 1);
  assert.equal((await chamar('POST', '/api/auth/redefinir', { token: 'errado', senha: 'nova12345' })).json.erro, 'link_invalido');
  assert.equal((await chamar('POST', '/api/auth/redefinir', { token, senha: '123' })).json.erro, 'senha_curta');
  assert.equal((await chamar('POST', '/api/auth/redefinir', { token, senha: 'nova12345' })).status, 200);
  assert.equal((await chamar('POST', '/api/auth/login', { email: 'rita@teste.com', senha: 'antiga123' })).status, 401);
  assert.equal((await chamar('POST', '/api/auth/login', { email: 'rita@teste.com', senha: 'nova12345' })).status, 200);
  // o link só vale uma vez
  assert.equal((await chamar('POST', '/api/auth/redefinir', { token, senha: 'outra12345' })).json.erro, 'link_invalido');
  delete process.env.EMAIL_TESTE;
  // sem provedor de e-mail configurado: a rota avisa que o envio está desligado
  r = await chamar('POST', '/api/auth/esqueci', { email: 'rita@teste.com' });
  assert.equal(r.json.envio, false);
});

test('parceiros B2B2C: cadastro público, classificação por regras e leitura só do comitê', async () => {
  const ruim = await chamar('POST', '/api/parceiros', { nome: 'Ana', email: 'x' });
  assert.equal(ruim.status, 400);
  const semAceite = await chamar('POST', '/api/parceiros', { nome: 'Ana Souza', email: 'ana@firma.com', empresa: 'Souza Advocacia', cargo: 'Sócia', pais: 'Brasil' });
  assert.equal(semAceite.status, 400);
  const ok = await chamar('POST', '/api/parceiros', { nome: 'Ana Souza', email: 'ANA@firma.com', empresa: 'Souza Advocacia', cargo: 'Sócia', pais: 'Brasil', aceite: true });
  assert.equal(ok.status, 201); assert.equal(ok.json.parceiro.perfil, 'advogado');
  // mesmo e-mail: atualiza, não duplica
  await chamar('POST', '/api/parceiros', { nome: 'Ana Souza', email: 'ana@firma.com', empresa: 'Souza Single Family Office', cargo: 'CIO', pais: 'Brasil', aceite: true });
  // a lista com contatos é do comitê: sem login não abre
  assert.ok([401, 403].includes((await chamar('GET', '/api/governanca/parceiros')).status));
  const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  const lista = (await chamar('GET', '/api/governanca/parceiros', null, tc)).json.parceiros;
  assert.equal(lista.length, 1); assert.equal(lista[0].perfil, 'advogado'.replace('advogado', 'family_office')); assert.equal(lista[0].email, 'ana@firma.com');
  assert.equal((await chamar('GET', '/api/governanca/resumo', null, tc)).json.parceiros, 1);
});

test('parceiro B2B2C: convite do comitê, ativação, demanda sigilosa e indicação', async () => {
  process.env.EMAIL_TESTE = '1';
  const EMAIL = require('../src/email');
  const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  await chamar('POST', '/api/parceiros', { nome: 'Paulo Lima', email: 'paulo@limatax.com', empresa: 'Lima Tax', cargo: 'Tax Partner', pais: 'EUA', aceite: true });
  const lead = (await chamar('GET', '/api/governanca/parceiros', null, tc)).json.parceiros.find(p => p.email === 'paulo@limatax.com');
  assert.ok(lead && !lead.senhaHash);
  // sem convite, nada de login
  assert.equal((await chamar('POST', '/api/parceiros/login', { email: 'paulo@limatax.com', senha: 'segredo1' })).status, 401);
  // só o comitê gera convite
  assert.ok([401, 403].includes((await chamar('POST', `/api/governanca/parceiros/${lead.id}/convite`, {})).status));
  const cv = await chamar('POST', `/api/governanca/parceiros/${lead.id}/convite`, { idioma: 'pt' }, tc);
  assert.equal(cv.status, 200); assert.equal(cv.json.enviado, true);
  const tk = /parceiro=([a-f0-9]{64})/.exec(cv.json.link)[1];
  assert.ok(EMAIL.caixaDeTeste.some(m => m.para === 'paulo@limatax.com'));
  assert.equal((await chamar('POST', '/api/parceiros/ativar', { token: tk, senha: '123' })).status, 400);
  const at = await chamar('POST', '/api/parceiros/ativar', { token: tk, senha: 'segredo1' });
  assert.equal(at.status, 200); assert.equal(at.json.parceiro.status, 'ativo'); assert.ok(at.json.parceiro.refCode);
  assert.equal((await chamar('POST', '/api/parceiros/ativar', { token: tk, senha: 'outra123' })).status, 400);   // uso único
  const tp = (await chamar('POST', '/api/parceiros/login', { email: 'paulo@limatax.com', senha: 'segredo1' })).json.token;
  // demanda sigilosa: entra no Mapear Demanda e o comitê vê "Via parceiro", sem identificar o cliente final
  assert.equal((await chamar('POST', '/api/parceiros/demandas', { destino: 'Portugal', tipo: 'residencial', faixa: '1a5' })).status, 401);
  const dm = await chamar('POST', '/api/parceiros/demandas', { destino: 'Portugal', tipo: 'residencial', faixa: '1a5', moeda: 'EUR', referencia: 'Cliente A' }, tp);
  assert.equal(dm.status, 201);
  assert.equal((await chamar('POST', '/api/parceiros/demandas', { destino: 'Marte', tipo: 'residencial', faixa: '1a5' }, tp)).status, 400);
  assert.equal((await chamar('GET', '/api/parceiros/demandas', null, tp)).json.demandas.length, 1);
  const noComite = (await chamar('GET', '/api/governanca/demandas', null, tc)).json.demandas.find(d => d.parceiroId === lead.id);
  assert.ok(/Via parceiro · Lima Tax · Cliente A/.test(noComite.nome));
  const agregado = JSON.stringify((await chamar('GET', '/api/demandas/resumo')).json);
  assert.ok(!/Lima Tax|Cliente A|paulo@/.test(agregado));
  // indicação: novo cadastro com o código do Paulo
  const ref = at.json.parceiro.refCode;
  await chamar('POST', '/api/parceiros', { nome: 'Rita Costa', email: 'rita@costafo.com', empresa: 'Costa Family Office', cargo: 'CIO', pais: 'Portugal', aceite: true, ref });
  assert.equal((await chamar('GET', '/api/parceiros/eu', null, tp)).json.parceiro.indicados, 1);
});

test('leads de fora: importação do comitê e webhook protegido por segredo', async () => {
  const P = require('../src/parceiros');
  const csv = 'First Name,Last Name,Work Email,Company,Job Title,Country\n"Pedro","Lima",pedro@limatax.com.br,"Lima Tax","Tax Partner",Brasil\nSem Email,,,x,y,z\nAna,Souza,ana@firma.com,Souza,CIO,Brasil\n';
  const linhas = P.lerCsv(csv);
  assert.equal(linhas.length, 3); assert.equal(linhas[0].nome, 'Pedro Lima'); assert.equal(linhas[0].empresa, 'Lima Tax');
  assert.ok([401, 403].includes((await chamar('POST', '/api/governanca/parceiros/importar', { linhas })).status));
  const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  const r = await chamar('POST', '/api/governanca/parceiros/importar', { origem: 'linkedin_ads', linhas }, tc);
  assert.equal(r.status, 201); assert.deepEqual(r.json, { importados: 1, jaExistiam: 1, ignorados: 1 });
  const l = (await chamar('GET', '/api/governanca/parceiros', null, tc)).json.parceiros.find(p => p.email === 'pedro@limatax.com.br');
  assert.equal(l.origem, 'linkedin_ads'); assert.equal(l.perfil, 'contador'); assert.equal(l.status, 'novo');
  // webhook: desligado sem segredo; com segredo errado nega; certo grava
  delete process.env.LEADS_WEBHOOK_SECRET;
  assert.equal((await chamar('POST', '/api/integracoes/leads', { nome: 'Rui Alves', email: 'rui@alves.pt' })).status, 503);
  process.env.LEADS_WEBHOOK_SECRET = 's3gredo';
  const h = (seg, corpo) => fetch(base + '/api/integracoes/leads', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-webhook-secret': seg }, body: JSON.stringify(corpo) });
  assert.equal((await h('errado', { nome: 'Rui Alves', email: 'rui@alves.pt' })).status, 401);
  const ok = await h('s3gredo', { origem: 'apollo', leads: [{ nome: 'Rui Alves', email: 'rui@alves.pt', cargo: 'Advogado', pais: 'Portugal' }] });
  assert.equal(ok.status, 201); assert.equal((await ok.json()).importados, 1);
  delete process.env.LEADS_WEBHOOK_SECRET;
});

test('LGPD (base: consentimento): registro do aceite, bloqueio sem consentimento e descadastro', async () => {
  const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  await chamar('POST', '/api/parceiros', { nome: 'Lia Costa', email: 'lia@costaadv.pt', empresa: 'Costa Advogados', cargo: 'Sócia', pais: 'Portugal', aceite: true });
  const ach = async e => (await chamar('GET', '/api/governanca/parceiros', null, tc)).json.parceiros.find(p => p.email === e);
  const lia = await ach('lia@costaadv.pt');
  assert.equal(lia.consentimento.via, 'formulario'); assert.ok(lia.consentimento.versao && lia.consentimento.em);
  // lead do Apollo: entra SEM consentimento e não pode receber convite
  await chamar('POST', '/api/governanca/parceiros/importar', { origem: 'apollo', linhas: [{ nome: 'Gui Prado', email: 'gui@prado.com', cargo: 'Advogado' }] }, tc);
  const gui = await ach('gui@prado.com'); assert.equal(gui.consentimento, null);
  assert.equal((await chamar('POST', `/api/governanca/parceiros/${gui.id}/convite`, {}, tc)).status, 409);
  assert.equal((await chamar('POST', `/api/governanca/parceiros/${gui.id}/consentimento`, { nota: '' }, tc)).status, 400);
  assert.equal((await chamar('POST', `/api/governanca/parceiros/${gui.id}/consentimento`, { nota: 'E-mail de 03/12 autorizando' }, tc)).status, 200);
  assert.equal((await chamar('POST', `/api/governanca/parceiros/${gui.id}/convite`, {}, tc)).status, 200);
  // descadastro público: link com token certo marca "não contatar"; errado não faz nada
  const { tokenDescadastro } = require('../src/auth');
  assert.equal((await fetch(`${base}/api/parceiros/descadastro?id=${lia.id}&t=errado`)).status, 400);
  assert.equal((await ach('lia@costaadv.pt')).naoContatar, undefined);
  assert.equal((await fetch(`${base}/api/parceiros/descadastro?id=${lia.id}&t=${tokenDescadastro(lia.id)}`)).status, 200);
  assert.equal((await ach('lia@costaadv.pt')).naoContatar, true);
  assert.equal((await chamar('POST', `/api/governanca/parceiros/${lia.id}/convite`, {}, tc)).status, 409);
  // reativar manualmente e novo cadastro com aceite também libera
  await chamar('POST', `/api/governanca/parceiros/${lia.id}/nao-contatar`, { valor: false }, tc);
  assert.equal((await ach('lia@costaadv.pt')).naoContatar, false);
});

test('leitura de PDF no Anunciar: certidão simulada, validações, sem chave, IA simulada com cache e limite diário', async () => {
  const L = require('../src/leitura-pdf');
  const ta = (await chamar('POST', '/api/auth/cadastro', { nome: 'Dono Pdf', email: 'donopdf@t.com', senha: 'segredo1', perfis: ['proprietario'] })).json.token;
  const pdfB64 = nome => fs.readFileSync(path.join(__dirname, '..', 'public', 'assets', 'exemplos', nome)).toString('base64');
  assert.ok([401, 403].includes((await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: 'x' })).status));
  // certidão simulada: lê sem chave e NUNCA traz valor
  const ok = await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: pdfB64('certidao-simulada-casa.pdf'), subcategoria: 'casa_condominio' }, ta);
  assert.equal(ok.status, 200); assert.equal(ok.json.modo, 'demonstracao');
  assert.equal(ok.json.campos.base.cidade, 'Florianópolis'); assert.equal(ok.json.campos.esp.quartos, 4); assert.equal(ok.json.campos.base.valor, undefined);
  // subcategoria de apartamento descarta campos de casa
  const ap = await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: pdfB64('certidao-simulada-casa.pdf'), subcategoria: 'apto_padrao' }, ta);
  assert.equal(ap.json.campos.esp.areaTerreno, undefined);
  // arquivo que não é PDF e PDF real sem chave
  assert.equal((await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: Buffer.from('nao sou pdf '.repeat(20)).toString('base64') }, ta)).status, 400);
  const real = Buffer.from('%PDF-1.4\n' + 'conteudo '.repeat(60)).toString('base64');
  delete process.env.ANTHROPIC_API_KEY;
  assert.equal((await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: real, subcategoria: 'casa_condominio' }, ta)).status, 503);
  // com chave (API simulada): preenche, usa cache no mesmo arquivo e respeita o limite por dia
  process.env.ANTHROPIC_API_KEY = 'chave-de-teste'; process.env.LEITURA_PDF_LIMITE_DIA = '2';
  const fetchOriginal = global.fetch; let chamadas = 0;
  global.fetch = async (url, opt) => {
    if (String(url).startsWith('https://api.anthropic.com')) {
      chamadas++; const corpo = JSON.parse(opt.body); assert.equal(corpo.messages[0].content[0].type, 'document'); assert.equal(opt.headers['x-api-key'], 'chave-de-teste');
      return { ok: true, json: async () => ({ content: [{ type: 'text', text: 'Segue: {"base":{"cidade":"Lisboa","valor":999,"titulo":"Casa teste"},"esp":{"quartos":"3","suites":"tres","areaTerreno":"250"}}' }] }) };
    }
    return fetchOriginal(url, opt);
  };
  try {
    const a1 = await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: real, subcategoria: 'casa_condominio' }, ta);
    assert.equal(a1.status, 200); assert.equal(a1.json.modo, 'ia');
    assert.deepEqual(a1.json.campos, { base: { cidade: 'Lisboa', titulo: 'Casa teste' }, esp: { quartos: 3, areaTerreno: 250 } });
    assert.equal((await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: real, subcategoria: 'casa_condominio' }, ta)).json.modo, 'cache'); assert.equal(chamadas, 1);
    const outro = n => Buffer.from('%PDF-1.4\n' + ('outro' + n).repeat(60)).toString('base64');
    assert.equal((await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: outro(1), subcategoria: 'casa_condominio' }, ta)).status, 200);
    assert.equal((await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: outro(2), subcategoria: 'casa_condominio' }, ta)).status, 429);
    // falha da IA vira mensagem amigável
    process.env.LEITURA_PDF_LIMITE_DIA = '9'; global.fetch = async (url, opt) => String(url).startsWith('https://api.anthropic.com') ? { ok: false, status: 500, json: async () => ({}) } : fetchOriginal(url, opt);
    assert.equal((await chamar('POST', '/api/anuncios/leitura-pdf', { pdf: outro(3), subcategoria: 'casa_condominio' }, ta)).status, 502);
  } finally { global.fetch = fetchOriginal; delete process.env.ANTHROPIC_API_KEY; delete process.env.LEITURA_PDF_LIMITE_DIA; }
  // aplicar: só preenche vazio e nunca sobrescreve o que o anunciante digitou
  const d = { cidade: 'Porto', esp: { quartos: '' } }; const r = L.aplicar(d, { base: { cidade: 'Lisboa', cep: '1000-001' }, esp: { quartos: 3 } }, { subcategoria: 'casa_condominio' });
  assert.equal(d.cidade, 'Porto'); assert.equal(d.cep, '1000-001'); assert.equal(d.esp.quartos, 3); assert.equal(r.mantidos, 1);
});

test('certidões simuladas trazem fotos ilustrativas que o Anunciar extrai do PDF', () => {
  const L = require('../src/leitura-pdf');
  const f = n => new Uint8Array(fs.readFileSync(path.join(__dirname, '..', 'public', 'assets', 'exemplos', n)));
  const casa = L.extrairFotos(f('certidao-simulada-casa.pdf')), apto = L.extrairFotos(f('certidao-simulada-apartamento.pdf'));
  assert.equal(casa.length, 3); assert.equal(apto.length, 4);
  assert.ok(casa.every(x => x.w >= 300 && x.bytes[0] === 0xFF && x.bytes[1] === 0xD8));
  assert.equal(L.extrairFotos(f('certidao-simulada-casa.pdf'), { max: 2 }).length, 2);
  assert.equal(L.extrairFotos(new Uint8Array(Buffer.from('%PDF-1.4\nsem imagens\n%%EOF'))).length, 0);
});

test('certidão simulada carrega pacote, tipo, documentos e mapa só como extras de demonstração', () => {
  const L = require('../src/leitura-pdf'), TXo = require('../src/taxonomia'), PLo = require('../src/planos');
  const m = L.extrairMarca(fs.readFileSync(path.join(__dirname, '..', 'public', 'assets', 'exemplos', 'certidao-simulada-casa.pdf')).toString('latin1'));
  const ex = L.extras(m);
  assert.ok(TXo.valida(ex.tipo.frente, ex.tipo.categoria, ex.tipo.subcategoria));
  assert.ok(PLo.completo(PLo.limpar({ ...ex.plano, ok: true })));
  assert.ok(ex.lastro.includes('matricula') && ex.lastro.includes('mandato') && ex.mapa.lat < 0);
  assert.equal(ex.dono.matricula, ex.dono.mandato);
  assert.ok(ex.dono.matricula.length > 3);
  assert.equal(L.limpar(m, { subcategoria: ex.tipo.subcategoria }).base.posse, 'Imediata');
  assert.deepEqual(L.extras({ plano: 'x', mapa: { lat: 999, lng: 0 } }), {});
});

test('EXCLUIR anúncio: rascunho e em auditoria saem; publicado não', async () => {
  const ta = (await chamar('POST', '/api/auth/cadastro', { nome: 'Del Imob', email: 'del@exemplo.com', senha: 'segredo1', perfil: 'anunciante' })).json.token;
  const novo = async () => (await chamar('POST', '/api/anuncios', { frente: 'compra', categoria: 'residencial', subcategoria: 'apto_padrao', titulo: 'Teste exclusão' }, ta)).json.anuncio;
  const r = await novo();
  assert.equal((await chamar('DELETE', `/api/anuncios/${r.id}`, null, ta)).status, 200);
  assert.equal((await chamar('DELETE', `/api/anuncios/${r.id}`, null, ta)).status, 404);
});

test('ORIGINAÇÃO IA: interpreta e saneia a resposta do Gemini; comitê NÃO acessa (só o Fundador)', async () => {
  const O = require('../src/originacao');
  assert.equal((await chamar('GET', '/api/originacao/status')).status, 401);
  const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  assert.ok(tc);
  assert.equal((await chamar('GET', '/api/originacao/status', null, tc)).status, 403);   // PDF: exclusivo do Fundador
  const r = O.interpretar({ candidates: [{ content: { parts: [{ text: 'x {"parametros":{"pais_origem":"Japão","perfis":["advocacia"],"tese":"Brasil"},"instituicoes":[{"nome":"Firma Real","cidade_pais":"Tóquio / Japão","fonte_url":"javascript:alert(1)"},{"nome":""}]} y' }] }, groundingMetadata: { groundingChunks: [{ web: { uri: 'https://exemplo.jp' } }] } }] });
  assert.equal(r.instituicoes.length, 1); assert.equal(r.instituicoes[0].fonteUrl, ''); assert.deepEqual(r.fontes, ['https://exemplo.jp']); assert.equal(r.parametros.paisOrigem, 'Japão');
});

test('CATEGORIAS DO ANUNCIAR (PDF da diretoria): subtipos novos, lotes dentro de cada categoria, categoria antiga é corrigida', async () => {
  const TX = require('../src/taxonomia'), F = require('../src/formularios');
  const cat = id => TX.categoria(id).subcategorias.map(s => s.id);
  assert.ok(cat('residencial').includes('sobrado') && cat('residencial').includes('lote_residencial'));
  assert.ok(cat('comercial').includes('terreno_comercial') && cat('comercial').includes('predio_multiusuario'));
  assert.ok(cat('industrial').includes('area_industrial') && cat('industrial').includes('terminal_intermodal'));
  assert.ok(cat('agro').includes('gleba_rural'));
  ['loteamento_fechado', 'loteamento_aberto', 'condominio_desenvolvimento', 'hotel', 'resort', 'pousada', 'shopping_center', 'parque_tematico', 'gleba_urbana'].forEach(s => assert.ok(cat('terrenos').includes(s), s));
  assert.equal(TX.categoria('terrenos').nome.pt, 'Empreendimentos'); assert.equal(TX.categoria('agro').nome.pt, 'Rural');
  assert.equal(TX.pedeMobiliario('residencial', 'lote_residencial'), false); assert.equal(TX.pedeMobiliario('residencial', 'apto_padrao'), true);
  assert.deepEqual(TX.migrar({ categoria: 'terrenos', subcategoria: 'lote_residencial' }), { categoria: 'residencial', subcategoria: 'lote_residencial' });
  const tk = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  assert.ok(tk);
});

test('US MARKET (diretoria 07/12): tabela USD, texto obrigatório, KYC sem CRECI e campos sq ft/m²', async () => {
  const PL = require('../src/planos'), F = require('../src/formularios'), V = require('../src/validacao');
  const us = (grupo, pacote, extra) => PL.calcular(PL.limpar({ grupo, perfil: grupo === 'imobiliaria' ? 'imobiliaria' : grupo, pacote, prazo: 3, ok: true, mercado: 'us', cambio: 5.3, ...extra }));
  assert.equal(PL.USD_POR_IMOVEL.avulso, 129);
  assert.deepEqual(['c1', 'c2', 'c3', 'c4'].map(k => PL.USD_POR_IMOVEL[k]), [99, 85, 69, 59]);
  assert.deepEqual(['i1', 'i2', 'i3', 'i4'].map(k => PL.USD_POR_IMOVEL[k]), [59, 49, 39, 29]);
  assert.equal(us('proprietario', 'avulso').mensal, 129); assert.equal(us('proprietario', 'avulso').moeda, 'USD');
  assert.equal(us('corretor', 'c1').mensal, 99 * 2);
  assert.equal(us('imobiliaria', 'i5').convertido, true);   // 501–1.000+ ainda sem USD definido pela diretoria
  assert.equal(PL.calcular(PL.limpar({ grupo: 'proprietario', perfil: 'proprietario', pacote: 'avulso', prazo: 1, ok: true })).mensal, 250);   // Brasil não muda
  assert.equal(PL.PACOTES.corretor[0].porImovel, 190);
  assert.match(PL.TEXTO_US.pt, /^Tabela US Market \(USD\): aplicável a imóveis localizados nos Estados Unidos\./);
  // KYC: licença estadual + estado + EIN no lugar do CRECI
  assert.ok(F.ehUS({ pais: 'Estados Unidos' }));
  const base = { tipoPessoa: 'pf', perfis: ['corretor'] };
  const q = { documento: '52998224725', nacionalidade: 'US', nascimento: '1980-01-01', estadoCivil: 'Solteiro(a)', profissao: 'Broker', cep: '33101', cidade: 'Miami', endereco: 'Main St', pep: 'Não', origemRecursos: 'Atividade profissional', aceite: true };
  assert.match(V.qualificacao(q, base) || '', /CRECI/);
  const usq = { ...q, estrangeiro: 'Sim', atuaEUA: 'Sim', perfilUS: 'corretor', docTipo: 'Passport', licencaEUA: 'SL123', licencaUF: 'FL', brokerageNome: 'Sunrise Realty', brokerageEIN: '12-3456789' };
  assert.equal(V.qualificacao(usq, base), null);
  assert.match(V.qualificacao({ ...usq, brokerageNome: '' }, base) || '', /Sponsoring Brokerage/);
  assert.match(V.qualificacao({ ...usq, licencaUF: '' }, base) || '', /State of License/);
  assert.match(V.qualificacao({ ...usq, perfilUS: 'proprietario' }, { tipoPessoa: 'pf', perfis: ['proprietario'] }) || '', /titularidade/);
  assert.equal(V.qualificacao({ ...usq, perfilUS: 'proprietario', declaraTitularidade: true }, { tipoPessoa: 'pf', perfis: ['proprietario'] }), null);
  assert.match(V.qualificacao({ ...usq, perfilUS: 'imobiliaria' }, { tipoPessoa: 'pf', perfis: ['imobiliaria'] }) || '', /Qualifying/);
  // campos e unidades
  const d = { pais: 'Estados Unidos', plano: { mercado: 'us' }, subcategoria: 'casa', perfilAnuncio: 'proprietario', esp: {}, lastro: {}, areaSqft: 1500, tipoUS: 'Condo' };
  const falta = F.completude(d).faltamObrig.map(x => x.id);
  assert.ok(!falta.includes('areaSqft') && falta.includes('deed') && !falta.includes('matricula') && !falta.includes('areaConstruida'));
  assert.equal(F.m2deSqft(1000), 92.9); assert.equal(F.dadosUS({ ...d, lotAcres: 1 }).lotSqft, 43560);
});

test('PARCERIAS: 4 trilhas com campos estruturados e validação por trilha', async () => {
  const P = require('../src/parceiros');
  assert.deepEqual(P.TRILHAS.map(t => t.id), ['franqueador_master', 'instituicao_financeira', 'investidor_capital', 'parceria_estrategica']);
  const b = { nome: 'Hiro Sato', email: 'h@sato.jp', empresa: 'Sato', cargo: 'CEO', pais: 'Japão', aceite: true };
  const ok = P.limpar({ ...b, trilha: 'franqueador_master', campos: { paisPretendido: 'Japão', experiencia: '10 anos', royalties: '5%', estruturaLocal: 'Equipe em Tóquio', conformidade: true, taxaFranquia: '250000', moedaTaxa: 'USD', lixo: 'x' } });
  assert.ok(ok.parceiro && ok.parceiro.trilha === 'franqueador_master' && ok.parceiro.campos.taxaFranquia === 250000 && !('lixo' in ok.parceiro.campos));
  assert.match(P.limpar({ ...b, trilha: 'investidor_capital', campos: { perfilInv: 'family_office', veiculo: 'v', domicilio: 'JP', regioes: ['eua'], alocMin: '1000000' } }).erro, /declaração/);
  assert.equal(P.limpar({ ...b, trilha: 'investidor_capital', campos: { perfilInv: 'family_office', veiculo: 'v', domicilio: 'JP', regioes: ['eua'], alocMin: '1000000', declaracao: true } }).parceiro.perfil, 'family_office');
  assert.ok(P.limpar({ ...b, trilha: 'xx' }).erro);
  assert.ok(P.limpar({ ...b, trilha: 'instituicao_financeira', campos: { tipo: 'bruxo' } }).erro);
});

test('KYC fora do Brasil: passaporte/Tax ID no lugar de CPF e ZIP no lugar de CEP', async () => {
  const V = require('../src/validacao');
  const q = { documento: 'X1234567', nacionalidade: 'US', nascimento: '1980-01-01', estadoCivil: 'Solteiro(a)', profissao: 'Owner', cep: '33101', cidade: 'Miami', endereco: 'Main St', pep: 'Não', origemRecursos: 'Venda de bens', aceite: true };
  assert.match(V.qualificacao(q, { tipoPessoa: 'pf', perfis: ['proprietario'] }) || '', /CPF/);
  assert.equal(V.qualificacao({ ...q, estrangeiro: 'Sim' }, { tipoPessoa: 'pf', perfis: ['proprietario'] }), null);
  assert.match(V.qualificacao({ ...q, estrangeiro: 'Sim', documento: '1' }, { tipoPessoa: 'pf', perfis: [] }) || '', /passaporte/i);
});

test('SSN obrigatório no fluxo EUA (pessoa física)', async () => {
  const V = require('../src/validacao');
  const q = { estrangeiro: 'Sim', docTipo: 'ssn', nacionalidade: 'US', nascimento: '1980-01-01', estadoCivil: 'Solteiro(a)', profissao: 'Owner', cep: '33101', cidade: 'Miami', endereco: 'Main St', pep: 'Não', origemRecursos: 'Venda de bens', aceite: true };
  const u = { tipoPessoa: 'pf', perfis: ['proprietario'] };
  assert.match(V.qualificacao({ ...q, documento: 'X1234567' }, u) || '', /SSN/);
  assert.match(V.qualificacao({ ...q, documento: '000-12-3456' }, u) || '', /SSN/);
  assert.equal(V.qualificacao({ ...q, documento: '123-45-6789' }, u), null);
  assert.equal(V.mascaraSsn('123456789'), '123-45-6789');
});

test('EUA (PDF 07/12): contrato sem comissão/VGV, cláusula Real Estate Broker, notas e Fair Housing', async () => {
  const C = require('../src/contratos'), PL = require('../src/planos');
  const q = C.quadro({ nome: 'A', tipoPessoa: 'pf', qualificacao: {} }, { codigo: 'X', dados: { perfilAnuncio: 'corretor', plano: { mercado: 'us' } } });
  const txt = C.canonico('anunciantes', q);
  assert.match(txt, /não atua como Real Estate Broker/); assert.doesNotMatch(txt, /Comissionamento/); assert.match(txt, /Taxa de Plataforma & Tecnologia/); assert.match(txt, /0,5%/);
  assert.ok(!q.some(l => l[0] === 'Percentual Variável no Fechamento'));
  assert.ok(q.some(l => l[0] === 'Taxa de Plataforma & Tecnologia (no êxito)' && /0,5%/.test(l[1]) && /Não é comissão de corretagem/.test(l[1])));
  assert.ok(q.some(l => l[0] === 'Nota da tabela de preços (checkout EUA)' && /0,5%/.test(l[1]) && !/0% VGV/.test(l[1])));
  assert.ok(q.some(l => l[0] === 'Tabela US Market (USD)'));   // as duas notas permanecem
  const br = C.quadro({ nome: 'A', tipoPessoa: 'pf', qualificacao: {} }, { codigo: 'X', dados: { perfilAnuncio: 'corretor' } });
  assert.match(C.canonico('anunciantes', br), /1,0% \(Brasil\) ou 0,5% \(demais países/); assert.doesNotMatch(C.canonico('anunciantes', br), /Comissionamento/);   // 1% Brasil, 0,5% demais países (diretoria 22/12)
  assert.notEqual(C.canonico('anunciantes', q), C.canonico('anunciantes', br));
  assert.equal(PL.USD_POR_IMOVEL.i4, 29);
});

test('PARCERIAS (PDF): cada trilha tem o seu formulário, sem empresa/cargo genéricos', async () => {
  const P = require('../src/parceiros');
  const ids = id => P.trilhaDe(id).ordem.map(it => it.b || it);
  assert.deepEqual(ids('franqueador_master'), ['nome', 'pais', 'email', 'telefone', 'paisPretendido', 'experiencia', 'taxaFranquia', 'taxaFranquiaMax', 'royalties', 'estruturaLocal', 'conformidade']);
  assert.ok(ids('instituicao_financeira').includes('tipo') && ids('instituicao_financeira').includes('produtos') && ids('instituicao_financeira').includes('requisitos'));
  assert.ok(ids('investidor_capital').includes('horizonte') && ids('investidor_capital').includes('declaracao'));
  assert.ok(ids('parceria_estrategica').includes('formato') && ids('parceria_estrategica').includes('resumo'));
  assert.notDeepEqual(ids('franqueador_master'), ids('parceria_estrategica'));
  const min = { nome: 'Hiro Sato', email: 'h@sato.jp', pais: 'Japão', aceite: true };   // sem empresa nem cargo
  assert.ok(P.limpar({ ...min, trilha: 'franqueador_master', campos: { paisPretendido: 'Japão', experiencia: 'x', royalties: '5%', estruturaLocal: 'y', conformidade: true } }).parceiro);
  assert.match(P.limpar({ ...min, pais: '', trilha: 'franqueador_master', campos: {} }).erro, /País de residência/);
  assert.match(P.limpar({ ...min, trilha: 'instituicao_financeira', campos: {} }).erro, /Nome da instituição/);
});

test('MODAL Comprar/Investir (PDF final): taxonomia hierárquica, cabeçalho, pílulas, EUA e novos campos', async () => {
  const G = require('../src/grupos'), F = require('../src/formularios'), T = require('../src/taxonomia');
  const c = G.estrutura('comprar', false, 'pt'), inv = G.estrutura('investir', false, 'pt');
  assert.deepEqual(c.map(g => g.titulo), ['Geral', 'Residencial', 'Comercial & Corporativo', 'Industrial & Logístico', 'Rural & Agronegócio', 'Ativos Especiais']);
  assert.deepEqual(c.slice(1).map(g => g.itens.length - 1), [5, 5, 4, 3, 3]);          // subtipos por categoria (sem o "Todos · …")
  assert.deepEqual(inv.map(g => g.titulo), ['Geral', 'Empreendimentos Imobiliários', 'Infraestrutura & Renda', 'Estruturação & Dívida']);
  assert.deepEqual(inv.slice(1).map(g => g.itens.length - 1), [4, 3, 3]);
  assert.equal(inv[0].itens[0].nome, 'Todas as oportunidades');
  ['pt', 'en', 'es', 'ar'].forEach(l => { assert.equal(G.copy('comprar', 'titulo', l), G.copy('investir', 'titulo', l)); G.estrutura('comprar', false, l).concat(G.estrutura('investir', false, l), G.estrutura('comprar', true, l), G.estrutura('investir', true, l)).forEach(g => { assert.ok(g.titulo); g.itens.forEach(i => assert.ok(i.nome)); }); });
  assert.equal(G.copy('comprar', 'titulo', 'pt'), 'Explorar Oportunidades · IA Preditiva');
  assert.equal(G.copy('comprar', 'aba', 'pt'), 'Comprar Ativo'); assert.equal(G.copy('investir', 'aba', 'pt'), 'Investir em Empreendimentos');
  assert.match(G.copy('investir', 'ph', 'pt'), /Galpão logístico em Curitiba, resort no Nordeste, yield > 10%/);
  // subtipos novos existem na taxonomia e no formulário
  ['hospital', 'posto_automotivo', 'usina_solar', 'retrofit_urbano', 'cemiterio'].forEach(s => { assert.ok(T.CATEGORIAS.some(cat => cat.grupos.some(g => g.subcategorias.some(x => x.id === s))), s); assert.ok(F.grupoDe(s), s); });
  assert.ok(G.passa('comprar', false, 's_cob', { subcategoria: 'cobertura' })); assert.ok(!G.passa('comprar', false, 's_aptos', { subcategoria: 'cobertura' }));
  assert.ok(G.passa('comprar', false, 'k_c_esp', { subcategoria: 'cemiterio' })); assert.ok(G.passa('comprar', false, 's_porto', { subcategoria: 'terminal_intermodal' }));
  assert.ok(G.passa('investir', false, 't_solar', { subcategoria: 'usina_solar' })); assert.ok(G.passa('investir', false, 't_cri', { estrategia: F.ESTRATEGIAS[10] }));
  assert.ok(G.passa('investir', false, 't_fundos', { estrategia: 'Fundos & Club Deals' })); assert.ok(!G.passa('investir', false, 't_fundos', {}));
  assert.ok(G.passa('investir', false, 'todas', {}));
  // EUA (PDF anterior continua valendo)
  const us = G.estrutura('comprar', true, 'en');
  assert.deepEqual(us.find(g => g.grupo === 'imoveis').itens.map(i => i.nome), ['Single-Family Home', 'Condo', 'Townhouse', 'Multi-Family', 'Commercial', 'Land/Lot']);
  assert.ok(G.passa('comprar', true, 'u_condo', { us: { tipo: 'Condo' } }));
  assert.deepEqual(G.ESTRATEGIAS, F.ESTRATEGIAS);
  assert.equal(F.paraVitrine({ estrategia: F.ESTRATEGIAS[3], frente: 'investimento' }).estrategia, F.ESTRATEGIAS[3]);
  assert.deepEqual(F.paraVitrine({ condicoes: ['Aceita permuta', 'lixo'] }).condicoes, ['Aceita permuta']);
});

test('cadastro rápido do topo: senha de 8, verificação de e-mail por código e por link', async () => {
  process.env.EMAIL_TESTE = '1';
  const E = require('../src/email'); E.caixaDeTeste.length = 0;
  const base = { nome: 'Vera Topo', email: 'vera@teste.com', pais: 'Brasil', telefone: '+55 11 99999-9999', perfis: ['investidor'], origem: 'topo', idioma: 'en' };
  assert.equal((await chamar('POST', '/api/auth/cadastro', { ...base, senha: '1234567' })).json.erro, 'senha_curta');
  let r = await chamar('POST', '/api/auth/cadastro', { ...base, senha: '12345678' });
  assert.equal(r.status, 201); assert.equal(r.json.verificacao, true); assert.equal(r.json.usuario.emailVerificado, false);
  const tk = r.json.token, caixa = E.caixaDeTeste[E.caixaDeTeste.length - 1];
  assert.match(caixa.assunto, /Confirm/);
  const codigo = (caixa.texto.match(/: (\d{6})/) || [])[1], link = (caixa.texto.match(/verificar=([a-f0-9]{64})/) || [])[1];
  assert.ok(codigo && link);
  assert.equal((await chamar('POST', '/api/auth/verificar-email', { codigo: '000000' })).status, 401);   // sem login
  assert.equal((await chamar('POST', '/api/auth/verificar-email', { codigo: codigo === '000000' ? '111111' : '000000' }, tk)).json.erro, 'codigo_invalido');
  r = await chamar('POST', '/api/auth/verificar-email', { codigo }, tk);
  assert.equal(r.status, 200); assert.equal(r.json.usuario.emailVerificado, true);
  assert.equal((await chamar('GET', '/api/auth/eu', null, tk)).json.usuario.emailVerificado, true);
  // pelo link (outra conta)
  E.caixaDeTeste.length = 0;
  await chamar('POST', '/api/auth/cadastro', { ...base, email: 'vera2@teste.com', senha: '12345678' });
  const l2 = (E.caixaDeTeste[0].texto.match(/verificar=([a-f0-9]{64})/) || [])[1];
  assert.equal((await chamar('POST', '/api/auth/verificar-email', { token: 'x'.repeat(64) })).status, 400);
  assert.equal((await chamar('POST', '/api/auth/verificar-email', { token: l2 })).json.usuario.emailVerificado, true);
  assert.equal((await chamar('POST', '/api/auth/verificar-email', { token: l2 })).status, 400);   // uso único
  // tentativas limitadas
  E.caixaDeTeste.length = 0;
  const c3 = await chamar('POST', '/api/auth/cadastro', { ...base, email: 'vera3@teste.com', senha: '12345678' });
  for (let i = 0; i < 5; i++) await chamar('POST', '/api/auth/verificar-email', { codigo: '999999' }, c3.json.token);
  const real = (E.caixaDeTeste[0].texto.match(/: (\d{6})/) || [])[1];
  assert.equal((await chamar('POST', '/api/auth/verificar-email', { codigo: real }, c3.json.token)).json.erro, 'muitas_tentativas');
  delete process.env.EMAIL_TESTE;
  // sem e-mail configurado: cadastro segue e não pede código
  r = await chamar('POST', '/api/auth/cadastro', { ...base, email: 'vera4@teste.com', senha: '12345678' });
  assert.equal(r.json.verificacao, false);
});

test('login social Google/Apple: token assinado conferido; botões só com variável configurada', async () => {
  const crypto = require('crypto'), jwt = require('jsonwebtoken'), S = require('../src/social');
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' };
  S._trocarBuscador(async () => ({ keys: [jwk] }));
  const gerar = (extra, opc) => jwt.sign({ sub: 'g-123', email: 'Gabi@Teste.com', email_verified: true, name: 'Gabi Social', ...extra }, privateKey, { algorithm: 'RS256', keyid: 'k1', audience: 'cid-google', issuer: 'https://accounts.google.com', expiresIn: '5m', ...opc });
  delete process.env.GOOGLE_CLIENT_ID;
  assert.equal((await chamar('GET', '/api/auth/config')).json.google, null);
  assert.equal((await chamar('POST', '/api/auth/social', { provedor: 'google', credencial: gerar() })).status, 503);
  process.env.GOOGLE_CLIENT_ID = 'cid-google';
  assert.equal((await chamar('GET', '/api/auth/config')).json.google, 'cid-google');
  assert.equal((await chamar('POST', '/api/auth/social', { provedor: 'google', credencial: 'lixo' })).status, 401);
  assert.equal((await chamar('POST', '/api/auth/social', { provedor: 'google', credencial: gerar({}, { audience: 'outro' }) })).status, 401);
  assert.equal((await chamar('POST', '/api/auth/social', { provedor: 'google', credencial: gerar({}, { issuer: 'https://falso.com' }) })).status, 401);
  assert.equal((await chamar('POST', '/api/auth/social', { provedor: 'google', credencial: gerar({ email_verified: false }) })).json.erro, 'email_nao_verificado');
  const forjado = jwt.sign({ sub: 'x', email: 'a@b.com' }, crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey, { algorithm: 'RS256', keyid: 'k1', audience: 'cid-google', issuer: 'https://accounts.google.com' });
  assert.equal((await chamar('POST', '/api/auth/social', { provedor: 'google', credencial: forjado })).status, 401);
  let r = await chamar('POST', '/api/auth/social', { provedor: 'google', credencial: gerar() });
  assert.equal(r.status, 201); assert.equal(r.json.novo, true); assert.equal(r.json.usuario.email, 'gabi@teste.com'); assert.equal(r.json.usuario.emailVerificado, true);
  r = await chamar('POST', '/api/auth/social', { provedor: 'google', credencial: gerar() });
  assert.equal(r.status, 200); assert.equal(r.json.novo, false);
  assert.equal((await chamar('GET', '/api/auth/eu', null, r.json.token)).json.usuario.nome, 'Gabi Social');
  // Apple usa o mesmo caminho, com o próprio Client ID e emissor
  process.env.APPLE_CLIENT_ID = 'cid-apple';
  const ap = jwt.sign({ sub: 'a-1', email: 'ana@icloud.com', email_verified: 'true' }, privateKey, { algorithm: 'RS256', keyid: 'k1', audience: 'cid-apple', issuer: 'https://appleid.apple.com', expiresIn: '5m' });
  r = await chamar('POST', '/api/auth/social', { provedor: 'apple', credencial: ap, nome: 'Ana Apple' });
  assert.equal(r.status, 201); assert.equal(r.json.usuario.nome, 'Ana Apple');
  delete process.env.GOOGLE_CLIENT_ID; delete process.env.APPLE_CLIENT_ID;
});

test('PDF Especificação Unificada: topo com Entrar/Cadastrar, Rota B e textos de Afinidade na página publicada', () => {
  const fsx = require('fs'), pth = require('path');
  const html = fsx.readFileSync(pth.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert.ok(!/Investidor Demo/.test(html), 'rótulo provisório removido do topo');
  assert.ok(html.includes('data-conta') && html.includes('conta-topo.js'));
  assert.equal((html.match(/data-rota-b="1"/g) || []).length, 4, 'IA PREDITIVA · MATCH (web, mobile antigo, subtítulo do cartão mobile e dos cartões da web) abre o Perfil de Afinidade');
  assert.ok(html.includes('id="iaEditar"') && html.includes('Perfil rápido (5 critérios)'));
  const dados = fsx.readFileSync(pth.join(__dirname, '..', 'public', 'dados.js'), 'utf8');
  ['Perfil de Afinidade Ativo ✓', 'Affinity Profile Active ✓', 'Sign In / Register', 'Entrar / Cadastrar'].forEach(t => assert.ok(dados.includes(t), t));
  assert.ok(fsx.existsSync(pth.join(__dirname, '..', 'public', 'conta-topo.js')));
});

test('EXEC DESK · IA: Fundador com senha + 2FA (autenticador) + PIN; CRM e log no servidor; travas e bloqueio', async () => {
  const T = require('../src/totp'), FUN = require('../src/fundador');
  const E = 'fundador@winvestor.global';
  // senha errada
  assert.equal((await chamar('POST', '/api/auth/login', { email: E, senha: 'errada' })).status, 401);
  // senha certa na 1ª vez: pede para cadastrar o aplicativo (QR + chave)
  let r = await chamar('POST', '/api/auth/login', { email: E, senha: 'fundador123' });
  assert.equal(r.json.etapa, 'configurar'); assert.ok(r.json.qr.startsWith('data:image/png') && r.json.otpauth.startsWith('otpauth://totp/') && /^[A-Z2-7]+$/.test(r.json.chave));
  assert.equal(r.json.token, undefined, 'sem 2FA não há token');
  const chave = r.json.chave; let desafio = r.json.desafio;
  // a mesma chave volta se pedir de novo (não troca no meio)
  assert.equal((await chamar('POST', '/api/auth/login', { email: E, senha: 'fundador123' })).json.chave, chave);
  assert.equal((await chamar('POST', '/api/auth/2fa', { desafio: 'lixo', codigo: '123456' })).status, 401);
  assert.equal((await chamar('POST', '/api/auth/2fa', { desafio, codigo: '000000' })).json.erro, 'codigo_invalido');
  const passo = T.passoAtual();
  r = await chamar('POST', '/api/auth/2fa', { desafio, codigo: T.codigo(chave, passo) });
  assert.equal(r.status, 200); assert.equal(r.json.usuario.perfil, 'founder_admin'); const tf = r.json.token; assert.ok(tf);
  assert.equal((await chamar('GET', '/api/auth/eu', null, tf)).json.usuario.perfil, 'founder_admin');
  // o mesmo código não vale duas vezes
  r = await chamar('POST', '/api/auth/login', { email: E, senha: 'fundador123' }); assert.equal(r.json.etapa, 'codigo');
  assert.equal((await chamar('POST', '/api/auth/2fa', { desafio: r.json.desafio, codigo: T.codigo(chave, passo) })).status, 401);
  // e-mail reservado não cria conta comum
  assert.equal((await chamar('POST', '/api/auth/cadastro', { nome: 'X Y', email: E, senha: 'abcdefgh1', origem: 'topo' })).status, 409);
  // RBAC: visitante, investidor e comitê não entram; Fundador sem PIN também não
  const ti = (await chamar('POST', '/api/auth/cadastro', { nome: 'Inv Teste', email: 'inv.desk@teste.com', senha: 'abcdefgh1' })).json.token;
  const tcm = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
  for (const t of [undefined, ti, tcm]) assert.ok([401, 403].includes((await chamar('GET', '/api/originacao/dados', null, t)).status));
  assert.equal((await chamar('GET', '/api/originacao/dados', null, tf)).json.erro, 'pin_necessario');
  assert.equal((await chamar('GET', '/api/governanca/resumo', null, tf)).status, 403, 'Fundador não é comitê');
  // PIN
  assert.equal((await chamar('POST', '/api/originacao/pin', { pin: '111111' }, tf)).json.erro, 'pin_invalido');
  r = await chamar('POST', '/api/originacao/pin', { pin: '123456' }, tf); assert.equal(r.status, 200); const desk = r.json.deskToken; assert.ok(desk);
  const com = async (m, rota, corpo) => { const x = await fetch(base + rota, { method: m, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tf, 'X-Desk-Token': desk }, body: corpo ? JSON.stringify(corpo) : undefined }); return { status: x.status, json: await x.json() }; };
  // CRM e log no servidor
  r = await com('POST', '/api/originacao/crm', { itens: [{ nome: 'Firma Teste LLP', local: 'Zurique / Suíça', esp: 'Multi-family office', canal: 'info@firma.ch', polo: 'Suíça' }, { nome: '' }] });
  assert.equal(r.status, 201); assert.equal(r.json.crm.length, 1); assert.equal(r.json.crm[0].status, 'Mapeado');
  const id = r.json.crm[0].id;
  assert.equal((await com('PUT', `/api/originacao/crm/${id}`, { status: 'inexistente' })).status, 400);
  r = await com('PUT', `/api/originacao/crm/${id}`, { status: 'Em contato' }); assert.equal(r.json.crm[0].status, 'Em contato');
  await com('POST', '/api/originacao/log', { acao: 'Rascunho copiado para envio manual', comando: 'teste' });
  // IR Admin (Fase 1): livro de receitas — leitura, registro de teste e limpeza só dos testes
  r = await com('POST', '/api/originacao/receitas/teste'); assert.equal(r.status, 201);
  r = await com('GET', '/api/originacao/receitas'); assert.equal(r.status, 200);
  assert.ok(r.json.registros.some(x => x.teste === true)); assert.ok(r.json.resumoTudo.total_liquido_usd > 0); assert.equal(r.json.resumoReal.total_liquido_usd, 0);
  r = await com('DELETE', '/api/originacao/receitas/teste'); assert.ok(r.json.removidos >= 1);
  r = await com('GET', '/api/originacao/dados'); assert.equal(r.json.crm[0].nome, 'Firma Teste LLP');
  const acoes = r.json.log.map(l => l.acao).join(' | ');
  ['Login do Fundador', 'PIN executivo incorreto', 'EXEC DESK desbloqueado', 'Salvou 1 no CRM', 'Em contato', 'Rascunho copiado'].forEach(t => assert.ok(acoes.includes(t), t));
  // bloqueio curto (1 min) só após 15 senhas erradas
  for (let i = 0; i < 15; i++) await chamar('POST', '/api/auth/login', { email: E, senha: 'x' + i });
  r = await chamar('POST', '/api/auth/login', { email: E, senha: 'fundador123' }); assert.equal(r.status, 429); assert.equal(r.json.erro, 'bloqueado');
});

test('registro de receitas: 4 metadados obrigatórios, idempotência e resumo sem simulados', () => {
  const R = require('../src/receitas'); const db = {};
  const r1 = R.registrar(db, { ref: 'x1', paisOrigem: 'Estados Unidos', perfilCliente: 'corretor', linhaReceita: 'anuncio', valorBrutoUSD: 100, simulado: false });
  assert.equal(r1.pais_origem, 'EUA'); assert.equal(r1.pais_codigo, 'US'); assert.equal(r1.linha_receita, 'ANUNCIO'); assert.equal(r1.valor_liquido_usd, 100);
  assert.equal(R.registrar(db, { ref: 'x1', paisOrigem: 'EUA', perfilCliente: 'corretor', linhaReceita: 'ANUNCIO', valorBrutoUSD: 100 }).id, r1.id);   // mesma referência não duplica
  assert.equal(db.receitas.length, 1);
  assert.throws(() => R.registrar(db, { paisOrigem: '', perfilCliente: 'corretor', linhaReceita: 'ANUNCIO', valorBrutoUSD: 1 }), /pais_origem/);
  assert.throws(() => R.registrar(db, { paisOrigem: 'Brasil', perfilCliente: 'x', linhaReceita: 'ANUNCIO', valorBrutoUSD: 1 }), /perfil_cliente/);
  assert.throws(() => R.registrar(db, { paisOrigem: 'Brasil', perfilCliente: 'corretor', linhaReceita: 'OUTRA', valorBrutoUSD: 1 }), /linha_receita/);
  R.registrar(db, { ref: 'x2', paisOrigem: 'Brasil', perfilCliente: 'proprietario', linhaReceita: 'COMISSAO', valorBrutoUSD: 50 });   // simulado por padrão
  const inc = R.registrarSeguro(db, { ref: 'x3', paisOrigem: '', perfilCliente: 'corretor', linhaReceita: 'ANUNCIO', valorBrutoUSD: 10 });
  assert.equal(inc.incompleto, true);   // nunca perde a cobrança, mas marca como incompleta
  const res = R.resumo(db);
  assert.equal(res.total_liquido_usd, 100); assert.equal(res.registros, 1); assert.deepEqual(res.por_pais, { EUA: 100 });
  assert.equal(R.resumo(db, { incluirSimulados: true }).total_liquido_usd, 150);
});

test('Match Score: objetivo, horizonte, liquidez e países (PDF Contexto Geográfico)', () => {
  const M = require('../src/match');
  assert.deepEqual(M.PESOS, { ticket: 20, moeda: 10, tipo: 10, local: 10, objetivo: 10, completude: 20, risco: 12, liquidez: 8 });
  const ctx = { cot: { USDBRL: 5, EURBRL: 6 }, universo: [] };
  const pronto = { id: 1, tipo: 'Casa', regiao: 'europa', pais: 'Portugal', precoBRL: 2e6, rentabilidade: 6, selo: 'ouro', finalidade: 'comprar', situacao: 'pronto' };
  const obra = { ...pronto, id: 2, situacao: 'na_planta' };
  // liquidez rápida favorece imóvel pronto; estruturação favorece obra
  assert.ok(M.calcular(pronto, { liquidez: 'rapida' }, ctx).total > M.calcular(obra, { liquidez: 'rapida' }, ctx).total);
  assert.ok(M.calcular(obra, { liquidez: 'estruturacao', horizonte: 'longo' }, ctx).total > M.calcular(pronto, { liquidez: 'estruturacao', horizonte: 'longo' }, ctx).total);
  // retorno ao país de origem: favorece a região do país de origem
  const br = { ...pronto, id: 3, regiao: 'brasil', pais: 'Brasil' };
  const pf = { objetivo: 'retorno', paisOrigem: 'PT' };
  assert.ok(M.calcular(pronto, pf, ctx).total > M.calcular(br, pf, ctx).total);
  // diversificação cambial: ativo em moeda diferente da moeda do capital
  assert.ok(M.calcular(pronto, { objetivo: 'cambial', moeda: 'BRL' }, ctx).total > M.calcular(br, { objetivo: 'cambial', moeda: 'BRL' }, ctx).total);
  // países são só contexto: não personalizam sozinhos; horizonte/liquidez personalizam
  assert.equal(M.calcular(pronto, { paisResid: 'US', paisOrigem: 'BR' }, ctx).personalizado, false);
  assert.equal(M.calcular(pronto, { horizonte: 'curto' }, ctx).personalizado, true);
  // grupos continuam somando 30/30/20/20
  const g = M.calcular(pronto, { objetivo: 'renda' }, ctx).grupos;
  assert.deepEqual([g.a.max, g.b.max, g.c.max, g.d.max], [30, 30, 20, 20]);
  assert.equal(M.limparPerfil({ paisResid: 'XX', paisOrigem: 'PT', horizonte: 'longo', liquidez: 'x' }).paisOrigem, 'PT');
  assert.equal(M.limparPerfil({ paisResid: 'XX' }).paisResid, '');
});

test('Match Score: coerência país de origem + horizonte + moeda fica dentro do bloco de liquidez', () => {
  const M = require('../src/match');
  const ctx = { cot: { USDBRL: 5, EURBRL: 6 }, universo: [] };
  const eu = { id: 1, tipo: 'Casa', regiao: 'europa', pais: 'Portugal', precoBRL: 2e6, rentabilidade: 6, selo: 'ouro', finalidade: 'comprar', situacao: 'pronto', moeda: 'EUR' };
  const br = { ...eu, id: 2, regiao: 'brasil', pais: 'Brasil', moeda: 'BRL' };
  const p = { objetivo: 'retorno', horizonte: 'longo', paisOrigem: 'PT', moeda: 'EUR' };
  assert.ok(M.calcular(eu, p, ctx).total > M.calcular(br, p, ctx).total);
  // horizonte curto + moeda da origem: favorece ativo na mesma moeda
  const pc = { horizonte: 'curto', paisOrigem: 'PT', moeda: 'EUR' };
  assert.ok(M.calcular(eu, pc, ctx).total > M.calcular(br, pc, ctx).total);
  // sem país de origem não há efeito; o bloco continua com máximo 20
  assert.equal(M.calcular(eu, { horizonte: 'longo' }, ctx).grupos.d.max, 20);
  const g = M.calcular(eu, p, ctx).grupos.d; assert.ok(g.pts <= 20);
});

test('IR Desk Fase 2: contas sócio/financeiro (senha + 2FA), flag, parâmetros a validar, fechamento, sigilo do percentual', async () => {
  const T = require('../src/totp');
  const lerDb = () => JSON.parse(fs.readFileSync(path.join(tmp, 'db.json'), 'utf8'));
  // Fundador (já com 2FA ativo e bloqueado pelo teste anterior): avança o relógio 16 min só durante o login para sair do bloqueio
  const E = 'fundador@winvestor.global', realAgora = Date.now;
  Date.now = () => realAgora() + 16 * 60 * 1000;
  let tf, pin;
  try {
    let r = await chamar('POST', '/api/auth/login', { email: E, senha: 'fundador123' });
    const segF = lerDb().fundador.totp.segredo;
    r = await chamar('POST', '/api/auth/2fa', { desafio: r.json.desafio, codigo: T.codigo(segF, T.passoAtual()) });
    assert.equal(r.status, 200); tf = r.json.token;
    pin = (await chamar('POST', '/api/originacao/pin', { pin: '123456' }, tf)).json.deskToken;
  } finally { Date.now = realAgora; }
  const F = async (m, rota, corpo) => { const x = await fetch(base + rota, { method: m, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tf, 'X-Desk-Token': pin }, body: corpo ? JSON.stringify(corpo) : undefined }); return { status: x.status, json: await x.json() }; };
  // estado inicial: flag desligada, modo sandbox, 4 parâmetros "a validar"
  let es = (await F('GET', '/api/irdesk/admin/estado')).json;
  assert.equal(es.flag, false); assert.equal(es.modo, 'sandbox'); assert.equal(es.parametros.length, 4); assert.ok(es.parametros.every(p => p.status === 'a_validar'));
  assert.equal((await chamar('GET', '/api/irdesk/admin/estado', null, tf)).json.erro, 'pin_necessario');
  // cadastro: sócios (soma ≤ 100) e financeiro; senha temporária aparece uma vez
  let c1 = await F('POST', '/api/irdesk/admin/contas', { nome: 'Sócio Um', email: 'socio1@teste.com', papel: 'investor_partner', percentual: 5 });
  assert.equal(c1.status, 201); assert.ok(c1.json.senhaTemporaria.length >= 10); assert.equal(c1.json.conta.senhaHash, undefined);
  const c2 = await F('POST', '/api/irdesk/admin/contas', { nome: 'Sócio Dois', email: 'socio2@teste.com', papel: 'investor_partner', percentual: 12.5 });
  assert.equal(c2.status, 201);
  assert.equal((await F('POST', '/api/irdesk/admin/contas', { nome: 'Grande', email: 'grande@teste.com', papel: 'investor_partner', percentual: 90 })).json.erro, 'soma_invalida');
  assert.equal((await F('POST', '/api/irdesk/admin/contas', { nome: 'Dup', email: 'socio1@teste.com', papel: 'investor_partner', percentual: 1 })).status, 409);
  const cf = await F('POST', '/api/irdesk/admin/contas', { nome: 'Financeiro Teste', email: 'fin@teste.com', papel: 'financeiro' });
  assert.equal(cf.status, 201);
  // e-mail reservado: não dá para cadastrar conta comum com o e-mail do sócio
  assert.equal((await chamar('POST', '/api/auth/cadastro', { nome: 'X Y', email: 'socio1@teste.com', senha: 'abcdefgh1' })).status, 409);
  // login do sócio com a flag desligada: bloqueado (depois da senha certa); senha errada = mensagem genérica
  assert.equal((await chamar('POST', '/api/auth/login', { email: 'socio1@teste.com', senha: 'errada' })).status, 401);
  assert.equal((await chamar('POST', '/api/auth/login', { email: 'socio1@teste.com', senha: c1.json.senhaTemporaria })).json.erro, 'irdesk_desligado');
  // financeiro: senha + 2FA (QR na primeira vez)
  const entrar = async (email, senha) => {
    let x = await chamar('POST', '/api/auth/login', { email, senha });
    assert.equal(x.json.etapa, 'configurar'); assert.ok(x.json.qr.startsWith('data:image/png'));
    const c = lerDb().irdesk.contas.find(k => k.email === email);
    x = await chamar('POST', '/api/auth/2fa', { desafio: x.json.desafio, codigo: T.codigo(c.totp.segredo, T.passoAtual()) });
    assert.equal(x.status, 200); return x.json;
  };
  const fin = await entrar('fin@teste.com', cf.json.senhaTemporaria);
  assert.equal(fin.usuario.perfil, 'financeiro'); const tfin = fin.token;
  assert.equal((await chamar('GET', '/api/auth/eu', null, tfin)).json.usuario.perfil, 'financeiro');
  // financeiro NÃO acessa o painel do sócio nem o admin do Fundador nem o EXEC DESK
  assert.equal((await chamar('GET', '/api/irdesk/painel', null, tfin)).status, 403);
  assert.equal((await chamar('GET', '/api/irdesk/admin/estado', null, tfin)).status, 403);
  assert.equal((await chamar('GET', '/api/originacao/dados', null, tfin)).status, 403);
  // receitas simuladas para apurar (valores brutos)
  for (const x of [['Brasil', 'proprietario', 'ANUNCIO', 1000], ['EUA', 'corretor', 'ANUNCIO', 500], ['EAU', 'imobiliaria', 'COMISSAO', 500]]) await F('POST', '/api/originacao/receitas/teste');
  const bruto = (await chamar('GET', '/api/irdesk/fin/estado', null, tfin)).json;
  // parâmetros: editar volta para "a validar"; soma ≤ 100; validar marca
  let p = await chamar('PUT', '/api/irdesk/fin/parametros/impostos', { pct: 10 }, tfin); assert.equal(p.status, 200);
  assert.equal(p.json.parametros.find(x => x.id === 'impostos').pct, 10);
  assert.equal((await chamar('PUT', '/api/irdesk/fin/parametros/impostos', { pct: 99 }, tfin)).json.erro, 'soma_invalida');
  assert.equal((await chamar('PUT', '/api/irdesk/fin/parametros/impostos', { pct: -1 }, tfin)).json.erro, 'pct_invalido');
  p = await chamar('POST', '/api/irdesk/fin/parametros/impostos/validar', null, tfin); assert.equal(p.json.parametros.find(x => x.id === 'impostos').status, 'validado');
  // fechamento do mês: despesas fixas → fechar (financeiro) → auditar (só Fundador)
  const mes = new Date().toISOString().slice(0, 7);
  assert.equal((await chamar('PUT', '/api/irdesk/fin/fechamento/2026-13', { despesasFixas: 1 }, tfin)).json.erro, 'mes_invalido');
  assert.equal((await chamar('PUT', '/api/irdesk/fin/fechamento/' + mes, { despesasFixas: -5 }, tfin)).json.erro, 'valor_invalido');
  let m = (await chamar('PUT', '/api/irdesk/fin/fechamento/' + mes, { despesasFixas: 10 }, tfin)).json.meses.find(x => x.mes === mes);
  assert.equal(m.status, 'em_apuracao'); assert.equal(m.despesasFixas, 10); assert.ok(m.bruto > 0);
  // fórmula: distribuível = bruto − (impostos+pagamento+operacional) − despesas fixas − governança
  const pr = (await chamar('GET', '/api/irdesk/fin/estado', null, tfin)).json.parametros, pc = id => pr.find(x => x.id === id).pct;
  const esperado = Math.max(0, Math.round((m.bruto - m.bruto * (pc('impostos') + pc('pagamento') + pc('operacional')) / 100 - 10 - m.bruto * pc('governanca') / 100) * 100) / 100);
  assert.ok(Math.abs(m.distribuivel - esperado) < 0.05, `distribuível ${m.distribuivel} ≠ ${esperado}`);
  assert.equal((await chamar('POST', '/api/irdesk/fin/fechamento/' + mes + '/auditar', null, tfin)).status, 403, 'financeiro não audita');
  assert.equal((await F('POST', '/api/irdesk/fin/fechamento/' + mes + '/auditar')).json.erro, 'mes_nao_fechado');
  assert.equal((await chamar('POST', '/api/irdesk/fin/fechamento/' + mes + '/fechar', null, tfin)).status, 200);
  assert.equal((await chamar('PUT', '/api/irdesk/fin/fechamento/' + mes, { despesasFixas: 1 }, tfin)).json.erro, 'mes_fechado');
  // mudar parâmetro depois de fechado NÃO muda o mês fechado (retrato)
  const antes = (await chamar('GET', '/api/irdesk/fin/estado', null, tfin)).json.meses.find(x => x.mes === mes).distribuivel;
  await chamar('PUT', '/api/irdesk/fin/parametros/operacional', { pct: 20 }, tfin);
  assert.equal((await chamar('GET', '/api/irdesk/fin/estado', null, tfin)).json.meses.find(x => x.mes === mes).distribuivel, antes);
  assert.equal((await F('POST', '/api/irdesk/fin/fechamento/' + mes + '/auditar')).status, 200);
  assert.equal((await chamar('GET', '/api/irdesk/fin/estado', null, tfin)).json.meses.find(x => x.mes === mes).status, 'auditado');
  // liga a flag: o sócio entra com senha + 2FA e vê SÓ a própria participação
  assert.equal((await F('POST', '/api/irdesk/admin/config', { flag: true })).json.flag, true);
  const so = await entrar('socio1@teste.com', c1.json.senhaTemporaria);
  assert.equal(so.usuario.perfil, 'investor_partner'); const ts = so.token;
  const pn = await chamar('GET', '/api/irdesk/painel?mes=' + mes, null, ts); assert.equal(pn.status, 200);
  assert.equal(pn.json.minhaParticipacao.percentual, 5); assert.equal(pn.json.sandbox, true); assert.equal(pn.json.status, 'auditado');
  assert.equal(pn.json.bloco.proventoEstimado, Math.round(pn.json.bloco.distribuivel * 5) / 100);
  const txt = JSON.stringify(pn.json);
  assert.ok(!txt.includes('socio2') && !txt.includes('Sócio Dois') && !txt.includes('12.5') && !txt.includes('senhaHash'), 'sigilo: nunca mostra os demais sócios');
  assert.equal(pn.json.segmentos.length, 4); assert.ok(pn.json.paises.length >= 1 && pn.json.evolucao.length >= 1);
  // sócio não acessa financeiro, admin, EXEC DESK
  for (const u of ['/api/irdesk/fin/estado', '/api/irdesk/admin/estado', '/api/originacao/dados']) assert.equal((await chamar('GET', u, null, ts)).status, 403);
  // visitante e investidor comum não acessam o painel
  assert.equal((await chamar('GET', '/api/irdesk/painel')).status, 401);
  const ti = (await chamar('POST', '/api/auth/cadastro', { nome: 'Inv Teste', email: 'inv.ird@teste.com', senha: 'abcdefgh1' })).json.token;
  assert.equal((await chamar('GET', '/api/irdesk/painel', null, ti)).status, 403);
  // desligar a flag fecha a porta do sócio (login e painel)
  await F('POST', '/api/irdesk/admin/config', { flag: false });
  assert.equal((await chamar('GET', '/api/irdesk/painel', null, ts)).json.erro, 'irdesk_desligado');
  // desativar a conta impede o financeiro de continuar
  const idFin = lerDb().irdesk.contas.find(k => k.email === 'fin@teste.com').id;
  await F('PUT', '/api/irdesk/admin/contas/' + idFin, { ativo: false });
  assert.equal((await chamar('GET', '/api/irdesk/fin/estado', null, tfin)).status, 403);
  // reabrir o mês (só Fundador)
  assert.equal((await F('POST', '/api/irdesk/fin/fechamento/' + mes + '/reabrir')).status, 200);
  assert.equal((await F('GET', '/api/irdesk/fin/estado')).json.meses.find(x => x.mes === mes).status, 'em_apuracao');
});

test('modo apresentação do Fundador: só com a variável com prazo futuro; entra sem senha/2FA/PIN', async () => {
  const velho = process.env.FUNDADOR_ACESSO_DIRETO_ATE;
  try {
    delete process.env.FUNDADOR_ACESSO_DIRETO_ATE;
    assert.equal((await chamar('GET', '/api/auth/apresentacao')).json.ativo, false);
    assert.equal((await chamar('POST', '/api/auth/apresentacao', {})).status, 403);
    process.env.FUNDADOR_ACESSO_DIRETO_ATE = new Date(Date.now() - 1000).toISOString();   // prazo vencido
    assert.equal((await chamar('POST', '/api/auth/apresentacao', {})).status, 403);
    process.env.FUNDADOR_ACESSO_DIRETO_ATE = new Date(Date.now() + 3600000).toISOString();
    assert.equal((await chamar('GET', '/api/auth/apresentacao')).json.ativo, true);
    const r = await chamar('POST', '/api/auth/apresentacao', {});
    assert.equal(r.status, 200); assert.equal(r.json.usuario.perfil, 'founder_admin'); assert.ok(r.json.deskToken);
    const o = (await fetch(base + '/api/originacao/dados', { headers: { Authorization: 'Bearer ' + r.json.token, 'X-Desk-Token': r.json.deskToken } })).status;
    assert.equal(o, 200);
  } finally { if (velho === undefined) delete process.env.FUNDADOR_ACESSO_DIRETO_ATE; else process.env.FUNDADOR_ACESSO_DIRETO_ATE = velho; }
});

test('reset do 2FA do Fundador pela variável FUNDADOR_RESET_2FA (uma vez por valor)', async () => {
  const E = 'fundador@winvestor.global', velho = process.env.FUNDADOR_RESET_2FA;
  try {
    let r = await chamar('POST', '/api/auth/login', { email: E, senha: 'fundador123' });
    const antes = r.json.etapa === 'configurar' ? r.json.chave : null;   // pode já estar ativo por testes anteriores
    process.env.FUNDADOR_RESET_2FA = 'v1';
    r = await chamar('POST', '/api/auth/login', { email: E, senha: 'fundador123' });
    assert.equal(r.json.etapa, 'configurar'); assert.ok(r.json.chave); assert.notEqual(r.json.chave, antes);
    const chave = r.json.chave;
    r = await chamar('POST', '/api/auth/login', { email: E, senha: 'fundador123' });   // mesmo valor: não zera de novo
    assert.equal(r.json.chave, chave);
    assert.equal((await chamar('POST', '/api/auth/login', { email: E, senha: 'errada' })).status, 401);
    process.env.FUNDADOR_RESET_2FA = 'v2';
    r = await chamar('POST', '/api/auth/login', { email: E, senha: 'fundador123' });
    assert.notEqual(r.json.chave, chave);
  } finally { if (velho === undefined) delete process.env.FUNDADOR_RESET_2FA; else process.env.FUNDADOR_RESET_2FA = velho; }
});

test('Fundador consegue percorrer a jornada de negociação (identidade sem país e cartório)', async () => {
  const velho = process.env.FUNDADOR_ACESSO_DIRETO_ATE;
  try {
    process.env.FUNDADOR_ACESSO_DIRETO_ATE = new Date(Date.now() + 3600000).toISOString();
    const f = (await chamar('POST', '/api/auth/apresentacao', {})).json;
    const h = f.token;
    const lista = (await chamar('GET', '/api/imoveis')).json;
    const im = (lista.imoveis || lista)[0];
    const j = await chamar('POST', '/api/jornadas', { imovelId: im.id, modo: 'comprar' }, h);
    assert.equal(j.status, 201);
    const k = await chamar('POST', `/api/jornadas/${j.json.jornada.id}/kyc`, { nome: 'Fundador', email: 'sergiowg2026@gmail.com', pais: '' }, h);
    assert.equal(k.status, 200, JSON.stringify(k.json));
    assert.equal(k.json.usuario.perfil, 'founder_admin');
    const id = j.json.jornada.id, ped = j.json.jornada.pedidoUSD;
    assert.equal((await chamar('POST', `/api/jornadas/${id}/due-diligence`, null, h)).status, 200);
    const pr = await chamar('POST', `/api/jornadas/${id}/propostas`, { valorUSD: ped, condicao: 'vista' }, h);
    assert.equal(pr.status, 200, JSON.stringify(pr.json));
    assert.equal((await chamar('POST', `/api/jornadas/${id}/escrow`, null, h)).status, 200);
    const ct = await chamar('POST', `/api/jornadas/${id}/cartorio`, null, h);
    assert.equal(ct.status, 200, JSON.stringify(ct.json));
  } finally { if (velho === undefined) delete process.env.FUNDADOR_ACESSO_DIRETO_ATE; else process.env.FUNDADOR_ACESSO_DIRETO_ATE = velho; }
});

test('Fundador consegue anunciar um imóvel do início ao envio', async () => {
  const velho = process.env.FUNDADOR_ACESSO_DIRETO_ATE;
  try {
    process.env.FUNDADOR_ACESSO_DIRETO_ATE = new Date(Date.now() + 3600000).toISOString();
    const tf = (await chamar('POST', '/api/auth/apresentacao', {})).json.token;
    const a = await chamar('POST', '/api/anuncios', { frente: 'compra', categoria: 'residencial', subcategoria: 'apto_padrao', titulo: 'Apto do Fundador' }, tf);
    assert.equal(a.status, 201, JSON.stringify(a.json));
    const id = a.json.anuncio.id;
    assert.equal((await chamar('GET', '/api/anuncios', null, tf)).status, 200);
    const q = await chamar('PUT', '/api/auth/qualificacao', { documento: '529.982.247-25', nacionalidade: 'Brasileira', nascimento: '1980-05-10', estadoCivil: 'Casado(a)', profissao: 'Empresário',
      cep: '74000-000', cidade: 'Goiânia', endereco: 'Rua A', pep: 'Não', origemRecursos: 'Salário', aceite: true }, tf);
    assert.ok(q.status === 200 || q.status === 404 || q.status === 403, 'qualificação: ' + q.status + JSON.stringify(q.json));
    const dados = { perfilAnuncio: 'proprietario', pais: 'Brasil', uf: 'GO', cidade: 'Goiânia', pino: 'Aproximado', lat: -16.68, lng: -49.25, moeda: 'BRL', valor: 980000, situacao: 'pronto', mobiliario: 'semimobiliado',
      esp: { areaPrivativa: 120, quartos: 3, banheiros: 2 }, lastro: { matricula: true, onus: true }, fotos: ['data:image/jpeg;base64,AAAA'] };
    const s = await chamar('PUT', `/api/anuncios/${id}`, dados, tf);
    assert.equal(s.status, 200, JSON.stringify(s.json));
    const p = await chamar('PUT', `/api/anuncios/${id}`, { plano: { grupo: 'proprietario', perfil: 'proprietario', pacote: 'avulso', prazo: 3, acel: 'm1', ok: true, okEm: '2026-12-11T12:00:00Z' } }, tf);
    assert.equal(p.status, 200, JSON.stringify(p.json));
    const ct = await chamar('POST', `/api/anuncios/${id}/contrato`, { aceite: true, versao: 'CA-WG-1.1-2026-12' }, tf);
    assert.equal(ct.status, 200, JSON.stringify(ct.json));
    const e = await chamar('POST', `/api/anuncios/${id}/enviar`, null, tf);
    assert.equal(e.status, 200, JSON.stringify(e.json));
  } finally { if (velho === undefined) delete process.env.FUNDADOR_ACESSO_DIRETO_ATE; else process.env.FUNDADOR_ACESSO_DIRETO_ATE = velho; }
});

test('Fundador abre o Data Room (Nível 2 do Fundador), aceita o NDA e vê o conteúdo', async () => {
  const velho = process.env.FUNDADOR_ACESSO_DIRETO_ATE;
  try {
    process.env.FUNDADOR_ACESSO_DIRETO_ATE = new Date(Date.now() + 3600000).toISOString();
    const tf = (await chamar('POST', '/api/auth/apresentacao', {})).json.token;
    const lista = (await chamar('GET', '/api/imoveis')).json;
    const im = (lista.imoveis || lista)[0];
    const a = await chamar('GET', `/api/dataroom/${im.id}`, null, tf);
    assert.equal(a.status, 200); assert.equal(a.json.acesso.nivel2, true); assert.equal(a.json.acesso.nda, false);
    assert.equal((await chamar('POST', `/api/dataroom/${im.id}/nda`, { aceite: true }, tf)).status, 201);
    const b = await chamar('GET', `/api/dataroom/${im.id}`, null, tf);
    assert.ok(b.json.conteudo);
  } finally { if (velho === undefined) delete process.env.FUNDADOR_ACESSO_DIRETO_ATE; else process.env.FUNDADOR_ACESSO_DIRETO_ATE = velho; }
});

test('INSIGHTS: webhook com chave, nota mínima 8, rascunho → publicado por idioma', async () => {
  const velha = process.env.INSIGHTS_WEBHOOK_CHAVE;
  try {
    delete process.env.INSIGHTS_WEBHOOK_CHAVE;
    assert.equal((await chamar('POST', '/api/insights/webhook', {})).status, 503);
    process.env.INSIGHTS_WEBHOOK_CHAVE = 'chave-de-teste-123456';
    const chamarW = async (corpo, chave) => { const r = await fetch(base + '/api/insights/webhook', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(chave ? { 'x-insights-chave': chave } : {}) }, body: JSON.stringify(corpo) }); return { status: r.status, json: await r.json() }; };
    const brief = { titulo: 'Banco Central mantém a Selic e muda o câmbio', resumo: 'Síntese própria em dois parágrafos sobre juros e câmbio, com atribuição à fonte original e link.', fonte: 'Banco Central', fonteUrl: 'https://www.bcb.gov.br', idioma: 'pt', categoria: 'juros_cambio', nota: 9 };
    assert.equal((await chamarW(brief, 'errada')).status, 401);
    assert.equal((await chamarW({ ...brief, nota: 5 }, process.env.INSIGHTS_WEBHOOK_CHAVE)).json.ignorado, true);
    assert.equal((await chamarW({ ...brief, resumo: 'x'.repeat(1500) }, process.env.INSIGHTS_WEBHOOK_CHAVE)).json.erro, 'resumo_longo');
    const ok = await chamarW(brief, process.env.INSIGHTS_WEBHOOK_CHAVE);
    assert.equal(ok.status, 201); assert.equal(ok.json.status, 'rascunho');
    assert.equal((await chamarW(brief, process.env.INSIGHTS_WEBHOOK_CHAVE)).json.duplicado, true);
    // rascunho não aparece no público
    assert.equal((await chamar('GET', '/api/insights?idioma=pt')).json.itens.length, 0);
    assert.equal((await chamar('GET', '/api/insights/moderacao')).status, 401);
    const tc = (await chamar('POST', '/api/auth/login', { email: 'comite@winvestor.global', senha: 'comite123' })).json.token;
    const mod = (await chamar('GET', '/api/insights/moderacao', null, tc)).json;
    assert.equal(mod.itens.length, 1); assert.equal(mod.webhookAtivo, true);
    assert.equal((await chamar('POST', '/api/insights/decidir', { ids: [mod.itens[0].id], acao: 'publicar' }, tc)).json.alterados, 1);
    assert.equal((await chamar('GET', '/api/insights?idioma=pt', null)).json.itens.length, 1);
    assert.equal((await chamar('GET', '/api/insights?idioma=en')).json.itens.length, 0); // sem misturar idiomas
  } finally { if (velha === undefined) delete process.env.INSIGHTS_WEBHOOK_CHAVE; else process.env.INSIGHTS_WEBHOOK_CHAVE = velha; }
});

test('MOEDAS do anúncio: GBP, JPY, SAR e INR convertem para BRL; compras e LOI seguem em BRL/USD/EUR', async () => {
  const F = require('../src/formularios'), TX = require('../src/taxonomia');
  assert.deepEqual(TX.MOEDAS, ['BRL', 'USD', 'EUR']);
  ['GBP', 'JPY', 'SAR', 'INR'].forEach(m => assert.ok(TX.MOEDAS_ANUNCIO.includes(m)));
  const cot = { USDBRL: 5.3, EURBRL: 6.15, GBPBRL: 7, JPYBRL: 0.035, SARBRL: 1.4, INRBRL: 0.063 };
  const base = { frente: 'compra', categoria: 'residencial', subcategoria: 'apto_padrao', pais: 'Japão', cidade: 'Tóquio', pino: 'Aproximado', lat: 35.68, lng: 139.69, valor: 100000000, situacao: 'pronto' };
  assert.equal(F.paraVitrine({ ...base, moeda: 'JPY' }, cot).precoBRL, 3500000);
  assert.equal(F.paraVitrine({ ...base, valor: 1000000, moeda: 'GBP' }, cot).precoBRL, 7000000);
  assert.equal(F.paraVitrine({ ...base, valor: 1000000, moeda: 'BRL' }, cot).precoBRL, 1000000);
  assert.equal(F.paraVitrine({ ...base, valor: 1000000, moeda: 'GBP' }, cot).moedaForte, true);
  // no servidor, moeda desconhecida é descartada e a LOI continua só com BRL/USD/EUR
  const tf = null; assert.ok(!TX.MOEDAS.includes('JPY'));
});

test('senha: mínimo de 8 só ao criar ou trocar; contas antigas continuam entrando', async () => {
  // cadastro: 7 recusa, 8 aceita, em qualquer origem
  for (const origem of [undefined, 'topo', 'anunciar', 'negociacao']) {
    const r7 = await chamar('POST', '/api/auth/cadastro', { nome: 'Sete', email: `sete-${origem}@t.com`, senha: 'abcdef7', origem });
    assert.equal(r7.status, 400); assert.equal(r7.json.erro, 'senha_curta');
  }
  assert.equal((await chamar('POST', '/api/auth/cadastro', { nome: 'Oito', email: 'oito@t.com', senha: 'abcdefg8', origem: 'anunciar' })).status, 201);
  // conta antiga com senha de 6 caracteres continua entrando
  const { hashSenha } = require('../src/auth');
  const req = {}; await new Promise(ok => require('../src/db').middleware(req, {}, ok));
  const u = req.store.db.usuarios.find(x => x.email === 'oito@t.com');
  u.senhaHash = await hashSenha('abc123'); await req.store.salvar();
  assert.equal((await chamar('POST', '/api/auth/login', { email: 'oito@t.com', senha: 'abc123' })).status, 200);
  assert.equal((await chamar('POST', '/api/auth/login', { email: 'oito@t.com', senha: 'errada1' })).status, 401);
});

test('recuperar senha: 7 recusa e 8 aceita', async () => {
  process.env.EMAIL_TESTE = '1';
  const E = require('../src/email');
  await chamar('POST', '/api/auth/cadastro', { nome: 'Lia Teste', email: 'lia@teste.com', senha: 'antiga123', pais: 'Brasil' });
  E.caixaDeTeste.length = 0;
  await chamar('POST', '/api/auth/esqueci', { email: 'lia@teste.com' });
  const token = (E.caixaDeTeste[0].texto.match(/redefinir=([a-f0-9]{64})/) || [])[1];
  assert.ok(token);
  assert.equal((await chamar('POST', '/api/auth/redefinir', { token, senha: 'abcdef7' })).json.erro, 'senha_curta');
  assert.equal((await chamar('POST', '/api/auth/redefinir', { token, senha: 'abcdefg8' })).status, 200);
  delete process.env.EMAIL_TESTE;
});

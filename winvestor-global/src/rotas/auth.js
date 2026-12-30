const r = require('express').Router();
const { gerarToken, hashSenha, conferirSenha, exigirLogin, PERFIS, ANUNCIANTES, perfisDe } = require('../auth');
const { erro, rota, agora } = require('../util');
const V = require('../validacao');
const MATCH = require('../match');
const EMAIL = require('../email');
const crypto = require('crypto');
const { sha256 } = require('../util');
const SOCIAL = require('../social');
const FUN = require('../fundador');
const QR = require('qrcode');
const IRD = require('../irdesk');

// dados públicos do usuário (nunca devolve senha; documentos saem mascarados)
const mascara = d => (d ? String(d).replace(/\d(?=\d{2})/g, '•') : null);
const publico = u => ({
  id: u.id, nome: u.nome, email: u.email, perfil: u.perfil, perfis: perfisDe(u), tipoPessoa: u.tipoPessoa || 'pf',
  telefone: u.telefone || '', pais: u.pais, nivel: u.nivel || 1, kyc: u.kyc || null, criadoEm: u.criadoEm,
  qualificacao: u.qualificacao ? { ...u.qualificacao, documento: mascara(u.qualificacao.documento) } : null,
  preferencias: u.preferencias || null, emailVerificado: !!u.emailVerificado
});

// POST /api/auth/cadastro — Nível 1
// { nome, email, senha, pais, telefone, tipoPessoa: pf|pj, perfis: [investidor|proprietario|incorporador|corretor] }
// (compatível com o formato antigo: perfil: investidor|anunciante)
r.post('/cadastro', rota(async (req, res) => {
  const b = req.body || {};
  const { nome, email, senha, pais = '', telefone = '' } = b;
  const tipoPessoa = b.tipoPessoa || 'pf';
  let perfis = Array.isArray(b.perfis) ? [...new Set(b.perfis)] : [b.perfil === 'anunciante' ? 'proprietario' : (b.perfil || 'investidor')];
  if (!nome || !String(nome).trim()) return erro(res, 400, 'nome_obrigatorio', 'Informe o nome.');
  if (!V.email(email)) return erro(res, 400, 'email_invalido', 'Informe um e-mail válido.');
  const minSenha = 8;   // mínimo de 8 caracteres em qualquer origem (decisão da diretoria); vale só ao criar/trocar a senha
  if (!senha || String(senha).length < minSenha) return erro(res, 400, 'senha_curta', `A senha precisa ter pelo menos ${minSenha} caracteres.`);
  if (b.perfil && !['investidor', 'anunciante'].includes(b.perfil)) return erro(res, 400, 'perfil_invalido', 'Perfil deve ser investidor ou anunciante.');
  if (!perfis.length || perfis.some(p => !PERFIS.includes(p))) return erro(res, 400, 'perfil_invalido', 'Perfis válidos: ' + PERFIS.join(', '));
  if (!['pf', 'pj'].includes(tipoPessoa)) return erro(res, 400, 'tipo_pessoa_invalido', 'Tipo de pessoa deve ser pf ou pj.');
  if (telefone && !V.telefone(telefone)) return erro(res, 400, 'telefone_invalido', 'Informe o telefone com DDI, ex.: +55 11 99999-9999.');
  const { db } = req.store;
  const em = String(email).trim().toLowerCase();
  if (em === FUN.email() || em === COMITE_EMAIL || IRD.achar(db, em) || db.usuarios.some(u => u.email === em)) return erro(res, 409, 'email_em_uso', 'Este e-mail já tem conta. Faça login.');
  const u = {
    id: req.store.proximoId('usuarios'), nome: String(nome).trim(), email: em, tipoPessoa, perfis,
    perfil: perfis.some(p => ANUNCIANTES.includes(p)) ? 'anunciante' : 'investidor',
    pais: String(pais).trim(), telefone: String(telefone).trim(), nivel: 1,
    senhaHash: await hashSenha(String(senha)), criadoEm: agora(), emailVerificado: false
  };
  db.usuarios.push(u); await req.store.salvar();
  const verificacao = await enviarVerificacao(req, u, b.idioma);
  res.status(201).json({ token: gerarToken(u), usuario: publico(u), verificacao });
}));

// Comitê de auditoria (Painel de Governança): acesso por COMITE_EMAIL / COMITE_SENHA nas variáveis de ambiente.
// Localmente, sem variáveis, a senha é "comite123". Na Vercel, sem COMITE_SENHA, o login do comitê fica desligado.
const COMITE_EMAIL = (process.env.COMITE_EMAIL || 'comite@winvestor.global').toLowerCase();
const COMITE_SENHA = process.env.COMITE_SENHA || (process.env.VERCEL || process.env.NODE_ENV === 'production' ? '' : 'comite123');
const COMITE = { id: 'comite', nome: 'Comitê de Auditoria', email: COMITE_EMAIL, perfil: 'auditor', perfis: ['auditor'], tipoPessoa: 'pj', nivel: 2, pais: 'Brasil' };

// Modo apresentação (temporário, ligado só pela variável FUNDADOR_ACESSO_DIRETO_ATE na Vercel): entra como Fundador com um clique, sem senha/2FA/PIN.
r.get('/apresentacao', (_req, res) => res.json({ ativo: FUN.acessoDireto(), ate: FUN.acessoDiretoAte() }));
r.post('/apresentacao', rota(async (req, res) => {
  if (!FUN.acessoDireto()) return erro(res, 403, 'apresentacao_desligada', 'O acesso direto não está liberado.');
  const db = req.store.db;
  (db.originacao = db.originacao || { crm: [], log: [] }).log.unshift({ em: agora(), acao: 'Login do Fundador (MODO APRESENTAÇÃO · sem senha)', comando: '', fontes: '' });
  await req.store.salvar();
  const ate = FUN.acessoDiretoAte();
  res.json({ token: gerarToken(FUN.FUNDADOR()), usuario: publico(FUN.FUNDADOR()), deskToken: FUN.novoDesk(), ate });
}));

// POST /api/auth/login  { email, senha }
r.post('/login', rota(async (req, res) => {
  const { email, senha } = req.body || {};
  // Conta do Fundador (EXEC DESK · IA): senha → 2FA (aplicativo autenticador). Na primeira vez, mostra o QR para cadastrar o aplicativo.
  if (FUN.ligado() && String(email || '').trim().toLowerCase() === FUN.email()) {
    const st = FUN.estado(req.store.db);
    if (FUN.bloqueado(st, 'bloqueioAte')) return erro(res, 429, 'bloqueado', `Muitas tentativas. Tente de novo em ${FUN.restaMin(st, 'bloqueioAte')} min.`);
    if (!FUN.senhaOk(String(senha || ''))) { FUN.falha(st, 'falhas', 'bloqueioAte'); await req.store.salvar(); return erro(res, 401, 'credenciais_invalidas', 'E-mail ou senha incorretos.'); }
    // Reset do 2FA (só com a senha certa): se a variável FUNDADOR_RESET_2FA (Vercel) tiver um valor novo, o aplicativo é zerado e o próximo passo mostra um QR novo. Cada valor vale uma vez.
    const rst = String(process.env.FUNDADOR_RESET_2FA || '').trim();
    if (rst && st.reset2fa !== rst) { st.reset2fa = rst; st.totp = null; st.falhas = 0; st.bloqueioAte = 0; await req.store.salvar(); }
    const desafio = FUN.novoDesafio();
    if (st.totp && st.totp.ativo) return res.json({ etapa: 'codigo', desafio });
    if (!st.totp) { st.totp = { segredo: FUN.TOTP.novoSegredo(), ativo: false, ultimoPasso: 0 }; await req.store.salvar(); }
    const uri = FUN.TOTP.otpauth(st.totp.segredo, FUN.email());
    return res.json({ etapa: 'configurar', desafio, chave: st.totp.segredo, otpauth: uri, qr: await QR.toDataURL(uri, { margin: 1, width: 220 }) });
  }
  // Contas do IR Desk (sócio INVESTOR_PARTNER e financeiro): senha → 2FA. O sócio só entra com a feature flag ligada.
  const ird = IRD.achar(req.store.db, email);
  if (ird) {
    if (!ird.ativo) return erro(res, 401, 'credenciais_invalidas', 'E-mail ou senha incorretos.');
    if (IRD.bloqueada(ird)) return erro(res, 429, 'bloqueado', `Muitas tentativas. Tente de novo em ${IRD.restaMin(ird)} min.`);
    if (!(await IRD.senhaOk(ird, senha))) { IRD.falha(ird); await req.store.salvar(); return erro(res, 401, 'credenciais_invalidas', 'E-mail ou senha incorretos.'); }
    if (ird.papel === 'investor_partner' && !IRD.estado(req.store.db).flag) return erro(res, 403, 'irdesk_desligado', 'O IR Desk ainda não foi liberado.');
    const desafio = IRD.novoDesafio(ird);
    if (ird.totp && ird.totp.ativo) return res.json({ etapa: 'codigo', desafio });
    if (!ird.totp) { ird.totp = { segredo: IRD.TOTP.novoSegredo(), ativo: false, ultimoPasso: 0 }; await req.store.salvar(); }
    const uri = IRD.TOTP.otpauth(ird.totp.segredo, ird.email);
    return res.json({ etapa: 'configurar', desafio, chave: ird.totp.segredo, otpauth: uri, qr: await QR.toDataURL(uri, { margin: 1, width: 220 }) });
  }
  if (COMITE_SENHA && String(email || '').trim().toLowerCase() === COMITE_EMAIL) {
    if (String(senha || '') !== COMITE_SENHA) return erro(res, 401, 'credenciais_invalidas', 'E-mail ou senha incorretos.');
    return res.json({ token: gerarToken(COMITE), usuario: publico(COMITE) });
  }
  const u = req.store.db.usuarios.find(x => x.email === String(email || '').trim().toLowerCase());
  if (!u || !(await conferirSenha(String(senha || ''), u.senhaHash))) return erro(res, 401, 'credenciais_invalidas', 'E-mail ou senha incorretos.');
  res.json({ token: gerarToken(u), usuario: publico(u) });
}));


// POST /api/auth/2fa  { desafio, codigo } — conclui o login do Fundador (e ativa o aplicativo autenticador na primeira vez)
r.post('/2fa', rota(async (req, res) => {
  const { desafio, codigo } = req.body || {};
  const pd = FUN.lerDesafio(desafio);
  if (pd && pd.sub !== 'fundador') {   // conta do IR Desk (sócio / financeiro)
    const c = IRD.porId(req.store.db, pd.sub);
    if (!c || !c.ativo || !c.totp) return erro(res, 401, 'desafio_invalido', 'Sessão de verificação vencida. Entre de novo.');
    if (IRD.bloqueada(c)) return erro(res, 429, 'bloqueado', `Muitas tentativas. Tente de novo em ${IRD.restaMin(c)} min.`);
    const passoC = IRD.TOTP.conferir(c.totp.segredo, codigo, { depoisDe: c.totp.ultimoPasso || 0 });
    if (!passoC) { IRD.falha(c); await req.store.salvar(); return erro(res, 401, 'codigo_invalido', 'Código incorreto.'); }
    c.totp.ativo = true; c.totp.ultimoPasso = passoC; c.falhas = 0; c.bloqueioAte = 0;
    IRD.log(req.store.db, c.nome, 'Login (senha + 2FA)'); await req.store.salvar();
    return res.json({ token: gerarToken(IRD.publicoConta(c)), usuario: IRD.publicoConta(c) });
  }
  if (!FUN.ligado() || !pd) return erro(res, 401, 'desafio_invalido', 'Sessão de verificação vencida. Entre de novo.');
  const st = FUN.estado(req.store.db);
  if (FUN.bloqueado(st, 'bloqueioAte')) return erro(res, 429, 'bloqueado', `Muitas tentativas. Tente de novo em ${FUN.restaMin(st, 'bloqueioAte')} min.`);
  if (!st.totp) return erro(res, 401, 'desafio_invalido', 'Entre de novo.');
  const passo = FUN.TOTP.conferir(st.totp.segredo, codigo, { depoisDe: st.totp.ultimoPasso || 0 });
  if (!passo) { FUN.falha(st, 'falhas', 'bloqueioAte'); await req.store.salvar(); return erro(res, 401, 'codigo_invalido', 'Código incorreto.'); }
  st.totp.ativo = true; st.totp.ultimoPasso = passo; st.falhas = 0; st.bloqueioAte = 0;
  (req.store.db.originacao = req.store.db.originacao || { crm: [], log: [] }).log.unshift({ em: agora(), acao: 'Login do Fundador (senha + 2FA)', comando: '', fontes: '' });
  await req.store.salvar();
  res.json({ token: gerarToken(FUN.FUNDADOR()), usuario: publico(FUN.FUNDADOR()) });
}));

// ---------- Esqueci minha senha ----------
// A senha é guardada embaralhada (bcrypt), então ela nunca é "lembrada": o usuário recebe um link de uso único, válido por 1 hora,
// para criar uma senha nova. A resposta é sempre a mesma, exista ou não o e-mail, para ninguém descobrir quem tem conta.
const VALIDADE_MS = 60 * 60 * 1000, INTERVALO_MS = 60 * 1000;

// POST /api/auth/esqueci  { email, idioma }
r.post('/esqueci', rota(async (req, res) => {
  const em = String((req.body || {}).email || '').trim().toLowerCase();
  if (!V.email(em)) return erro(res, 400, 'email_invalido', 'Informe um e-mail válido.');
  const idioma = ['pt', 'en', 'es', 'ar'].includes((req.body || {}).idioma) ? req.body.idioma : 'pt';
  const resposta = { ok: true, envio: EMAIL.ativo() };
  if (!EMAIL.ativo() || em === COMITE_EMAIL || em === FUN.email() || IRD.achar(req.store.db, em)) return res.json(resposta);
  const { db } = req.store;
  const u = db.usuarios.find(x => x.email === em);
  if (!u) return res.json(resposta);
  db.redefinicoes = (db.redefinicoes || []).filter(x => new Date(x.expira).getTime() > Date.now());
  const recente = db.redefinicoes.find(x => x.usuarioId === u.id && Date.now() - new Date(x.criadoEm).getTime() < INTERVALO_MS);
  if (recente) { await req.store.salvar(); return res.json(resposta); }
  const token = crypto.randomBytes(32).toString('hex');
  const reg = { usuarioId: u.id, hash: sha256(token), criadoEm: agora(), expira: new Date(Date.now() + VALIDADE_MS).toISOString() };
  db.redefinicoes.push(reg);
  await req.store.salvar();
  try {
    const m = EMAIL.redefinicao(idioma, u.nome, EMAIL.urlSite() + '/?redefinir=' + token);
    await EMAIL.enviar({ para: u.email, ...m });
  } catch (e) {
    console.error('[esqueci] falha ao enviar e-mail:', e.message);
    db.redefinicoes = db.redefinicoes.filter(x => x !== reg); await req.store.salvar();
  }
  res.json(resposta);
}));

// POST /api/auth/redefinir  { token, senha }
r.post('/redefinir', rota(async (req, res) => {
  const { token, senha } = req.body || {};
  if (!senha || String(senha).length < 8) return erro(res, 400, 'senha_curta', 'A senha precisa ter pelo menos 8 caracteres.');
  const { db } = req.store;
  const lista = db.redefinicoes || [];
  const h = sha256(String(token || ''));
  const reg = lista.find(x => x.hash === h && new Date(x.expira).getTime() > Date.now());
  const u = reg && db.usuarios.find(x => x.id === reg.usuarioId);
  if (!reg || !u) return erro(res, 400, 'link_invalido', 'Este link venceu ou já foi usado. Peça um novo.');
  u.senhaHash = await hashSenha(String(senha));
  db.redefinicoes = lista.filter(x => x.usuarioId !== u.id && new Date(x.expira).getTime() > Date.now());
  await req.store.salvar();
  res.json({ ok: true });
}));


// ---------- Verificação de e-mail ----------
// Código de 6 dígitos (vale 30 min, 5 tentativas) e link de uso único. Só envia se o e-mail estiver configurado (RESEND_API_KEY);
// sem isso o cadastro segue normal e a resposta diz "verificacao: false" (o site não pede o código).
const VALIDADE_VERIF_MS = 30 * 60 * 1000, INTERVALO_VERIF_MS = 60 * 1000, MAX_TENTATIVAS = 5;
async function enviarVerificacao(req, u, idiomaReq) {
  if (!EMAIL.ativo() || u.emailVerificado) return false;
  const idioma = ['pt', 'en', 'es', 'ar'].includes(idiomaReq) ? idiomaReq : 'pt';
  const { db } = req.store;
  db.verificacoes = (db.verificacoes || []).filter(x => new Date(x.expira).getTime() > Date.now());
  const recente = db.verificacoes.find(x => x.usuarioId === u.id && Date.now() - new Date(x.criadoEm).getTime() < INTERVALO_VERIF_MS);
  if (recente) return true;
  db.verificacoes = db.verificacoes.filter(x => x.usuarioId !== u.id);
  const codigo = String(crypto.randomInt(0, 1000000)).padStart(6, '0'), token = crypto.randomBytes(32).toString('hex');
  const reg = { usuarioId: u.id, hashCodigo: sha256(codigo + ':' + u.id), hashToken: sha256(token), tentativas: 0, criadoEm: agora(), expira: new Date(Date.now() + VALIDADE_VERIF_MS).toISOString() };
  db.verificacoes.push(reg); await req.store.salvar();
  try {
    const m = EMAIL.verificacao(idioma, u.nome, codigo, EMAIL.urlSite() + '/?verificar=' + token);
    await EMAIL.enviar({ para: u.email, ...m });
  } catch (e) {
    console.error('[verificacao] falha ao enviar e-mail:', e.message);
    db.verificacoes = db.verificacoes.filter(x => x !== reg); await req.store.salvar();
    return false;
  }
  return true;
}

// POST /api/auth/verificar-email  { codigo }  (logado)  ou  { token }  (link do e-mail, sem login)
r.post('/verificar-email', rota(async (req, res) => {
  const { codigo, token } = req.body || {};
  const { db } = req.store;
  const lista = (db.verificacoes || []).filter(x => new Date(x.expira).getTime() > Date.now());
  let reg, u;
  if (token) {
    reg = lista.find(x => x.hashToken === sha256(String(token)));
    u = reg && db.usuarios.find(x => x.id === reg.usuarioId);
  } else {
    if (!req.usuario) return erro(res, 401, 'login_necessario', 'Faça login para continuar.');
    u = db.usuarios.find(x => x.id === req.usuario.id);
    reg = u && lista.find(x => x.usuarioId === u.id);
    if (reg) {
      if (reg.tentativas >= MAX_TENTATIVAS) return erro(res, 429, 'muitas_tentativas', 'Muitas tentativas. Peça um novo código.');
      if (reg.hashCodigo !== sha256(String(codigo || '').trim() + ':' + u.id)) { reg.tentativas++; await req.store.salvar(); return erro(res, 400, 'codigo_invalido', 'Código incorreto.'); }
    }
  }
  if (!reg || !u) return erro(res, 400, 'codigo_invalido', 'Código ou link inválido ou vencido. Peça um novo.');
  u.emailVerificado = true; u.emailVerificadoEm = agora();
  db.verificacoes = lista.filter(x => x.usuarioId !== u.id);
  await req.store.salvar();
  res.json({ ok: true, usuario: publico(u) });
}));

// POST /api/auth/reenviar-verificacao  (logado)
r.post('/reenviar-verificacao', exigirLogin(), rota(async (req, res) => {
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  if (u.emailVerificado) return res.json({ ok: true, verificacao: false, usuario: publico(u) });
  res.json({ ok: true, verificacao: await enviarVerificacao(req, u, (req.body || {}).idioma) });
}));

// ---------- Login social (Google / Apple) ----------
// GET /api/auth/config → o que o site pode mostrar (botões só aparecem se o provedor estiver configurado)
r.get('/config', (_req, res) => res.json({ email: EMAIL.ativo(), ...SOCIAL.config() }));

// POST /api/auth/social  { provedor: google|apple, credencial: <id_token>, nome?, perfis?, pais? }
r.post('/social', rota(async (req, res) => {
  const b = req.body || {};
  if (!['google', 'apple'].includes(b.provedor)) return erro(res, 400, 'provedor_invalido', 'Provedor inválido.');
  let id;
  try { id = await SOCIAL.verificar(b.provedor, b.credencial); }
  catch (e) {
    if (e.codigo === 'provedor_desligado') return erro(res, 503, 'provedor_desligado', 'Este tipo de login ainda não está ativo.');
    if (e.codigo === 'sem_email') return erro(res, 400, 'sem_email', 'O provedor não informou um e-mail.');
    return erro(res, 401, 'token_invalido', 'Não foi possível confirmar o login. Tente de novo.');
  }
  if (!id.emailVerificado && b.provedor === 'google') return erro(res, 401, 'email_nao_verificado', 'O e-mail da sua conta Google não está verificado.');
  const { db } = req.store;
  if (id.email === COMITE_EMAIL || id.email === FUN.email() || IRD.achar(req.store.db, id.email)) return erro(res, 403, 'sem_permissao', 'Este e-mail não pode entrar por login social.');
  let u = db.usuarios.find(x => x.email === id.email), novo = false;
  if (!u) {
    const perfis = Array.isArray(b.perfis) && b.perfis.length && b.perfis.every(p => PERFIS.includes(p)) ? [...new Set(b.perfis)] : ['investidor'];
    u = {
      id: req.store.proximoId('usuarios'), nome: (id.nome || String(b.nome || '').trim() || id.email.split('@')[0]).slice(0, 120), email: id.email, tipoPessoa: 'pf', perfis,
      perfil: perfis.some(p => ANUNCIANTES.includes(p)) ? 'anunciante' : 'investidor', pais: String(b.pais || '').trim(), telefone: '', nivel: 1,
      senhaHash: await hashSenha(crypto.randomBytes(24).toString('hex')), criadoEm: agora()
    };
    db.usuarios.push(u); novo = true;
  }
  u.emailVerificado = true; u.provedores = { ...(u.provedores || {}), [b.provedor]: id.sub };
  await req.store.salvar();
  res.status(novo ? 201 : 200).json({ token: gerarToken(u), usuario: publico(u), novo });
}));

// GET /api/auth/eu
r.get('/eu', exigirLogin(), (req, res) => {
  if (req.usuario.perfil === 'auditor') return res.json({ usuario: publico(COMITE) });
  if (req.usuario.perfil === 'founder_admin' && FUN.ligado()) return res.json({ usuario: publico(FUN.FUNDADOR()) });
  if (IRD.PAPEIS.includes(req.usuario.perfil)) { const c = IRD.porId(req.store.db, req.usuario.id); if (c && c.ativo) return res.json({ usuario: IRD.publicoConta(c) }); }
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  res.json({ usuario: publico(u) });
});

const validarQualificacao = (q, u) => V.qualificacao(q, { tipoPessoa: u.tipoPessoa, perfis: perfisDe(u) });

// PUT /api/auth/qualificacao — Nível 2 (exigido para anunciar e para o Data Room)
r.put('/qualificacao', exigirLogin(), rota(async (req, res) => {
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  const q = req.body || {};
  const problema = validarQualificacao(q, u);
  if (problema) return erro(res, 400, 'qualificacao_invalida', problema);
  const campos = ['documento', 'razaoSocial', 'nomeFantasia', 'naturezaJuridica', 'representante', 'representanteCpf', 'beneficiarios',
    'nacionalidade', 'nascimento', 'estadoCivil', 'regimeBens', 'conjuge', 'profissao', 'cep', 'uf', 'cidade', 'bairro', 'endereco', 'numero', 'complemento',
    'creci', 'estrangeiro', 'docTipo', 'atuaEUA', 'licencaEUA', 'licencaUF', 'brokerageNome', 'brokerageEIN', 'perfilUS', 'declaraTitularidade', 'qualifyingNome', 'qualifyingLicenca', 'registroIncorporacao', 'regioesAtuacao', 'representanteCargo', 'pep', 'origemRecursos', 'documentos'];
  u.qualificacao = {};
  campos.forEach(k => { if (q[k] !== undefined && q[k] !== '') u.qualificacao[k] = q[k]; });
  u.qualificacao.documento = q.estrangeiro === 'Sim' ? String(q.documento || '').trim().slice(0, 40) : V.soDigitos(q.documento);
  if (q.representanteCpf) u.qualificacao.representanteCpf = q.estrangeiro === 'Sim' ? String(q.representanteCpf).trim().slice(0, 40) : V.soDigitos(q.representanteCpf);
  u.qualificacao.aceiteEm = agora();
  u.nivel = 2; await req.store.salvar();
  res.json({ usuario: publico(u) });
}));

// PUT /api/auth/perfis  { perfis: [...] } — acrescenta/troca perfis (ex.: investidor que passa a anunciar)
r.put('/perfis', exigirLogin(), rota(async (req, res) => {
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  const perfis = Array.isArray((req.body || {}).perfis) ? [...new Set(req.body.perfis)] : [];
  if (!perfis.length || perfis.some(p => !PERFIS.includes(p))) return erro(res, 400, 'perfil_invalido', 'Perfis válidos: ' + PERFIS.join(', '));
  u.perfis = perfis; u.perfil = perfis.some(p => ANUNCIANTES.includes(p)) ? 'anunciante' : 'investidor';
  await req.store.salvar();
  res.json({ token: gerarToken(u), usuario: publico(u) });
}));

// PUT /api/auth/preferencias — perfil de investimento que personaliza o Match Score
// { moeda: BRL|USD|EUR, faixa, tipos[], regioes[], objetivo: renda|valorizacao|moradia }
r.put('/preferencias', exigirLogin(), rota(async (req, res) => {
  const u = req.store.db.usuarios.find(x => x.id === req.usuario.id);
  if (!u) return erro(res, 404, 'usuario_nao_encontrado', 'Usuário não encontrado.');
  u.preferencias = MATCH.limparPerfil(req.body || {});
  await req.store.salvar();
  res.json({ usuario: publico(u) });
}));

module.exports = r;
module.exports.publico = publico;
module.exports.validarQualificacao = validarQualificacao;

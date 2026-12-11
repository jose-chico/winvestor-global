// CONTA DO FUNDADOR · EXEC DESK · IA (PDF "Central Executiva de Originação Global").
// Papel FOUNDER_ADMIN (no token: perfil "founder_admin"). Três travas: 1) papel · 2) senha + 2FA (aplicativo autenticador) · 3) PIN executivo de 6 dígitos.
// Variáveis (só na Vercel, nunca no código/chat): FUNDADOR_EMAIL · FUNDADOR_SENHA · FUNDADOR_PIN.
// Sem elas, em produção, a conta/PIN ficam desligados. Localmente (sem Vercel) valem fundador@winvestor.global / fundador123 / 123456.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const TOTP = require('./totp');

const SEGREDO = process.env.JWT_SEGREDO || 'troque-este-segredo-em-producao';
const PROD = () => !!(process.env.VERCEL || process.env.NODE_ENV === 'production');
const email = () => (process.env.FUNDADOR_EMAIL || (PROD() ? '' : 'fundador@winvestor.global')).trim().toLowerCase();
const senha = () => process.env.FUNDADOR_SENHA || (PROD() ? '' : 'fundador123');
const pin = () => process.env.FUNDADOR_PIN || (PROD() ? '' : '123456');
const ligado = () => !!(email() && senha());
const pinLigado = () => /^\d{6}$/.test(pin());
// MODO APRESENTAÇÃO (temporário): só liga se a variável FUNDADOR_ACESSO_DIRETO_ATE (Vercel) tiver uma data/hora futura, ex.: 2026-12-10T18:00:00-03:00.
// Enquanto valer, a tela de entrada mostra o botão "Entrar como Fundador (apresentação)" (sem senha, 2FA e PIN). Passou da hora, fecha sozinho. Máx. 12 h.
const acessoDiretoAte = () => { const t = Date.parse(process.env.FUNDADOR_ACESSO_DIRETO_ATE || ''); return Number.isFinite(t) && t > Date.now() ? Math.min(t, Date.now() + 12 * 3600000) : 0; };
const acessoDireto = () => ligado() && acessoDiretoAte() > 0;
const MAX_FALHAS = 15, BLOQUEIO_MS = 60 * 1000, DESK_MS = 8 * 60 * 60 * 1000;

const FUNDADOR = () => ({ id: 'fundador', nome: 'Fundador', email: email(), perfil: 'founder_admin', perfis: ['founder_admin', 'investidor', 'proprietario', 'corretor', 'imobiliaria', 'incorporador', 'empreendedor'], tipoPessoa: 'pf', nivel: 2, pais: '', emailVerificado: true });

const igual = (a, b) => { const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest(); return crypto.timingSafeEqual(x, y); };
const senhaOk = s => igual(s || '', senha());
const pinOk = p => pinLigado() && igual(p || '', pin());

// estado de segurança guardado no banco: { totp: {segredo, ativo, ultimoPasso}, falhas, bloqueioAte, pinFalhas, pinBloqueioAte }
const estado = db => (db.fundador = db.fundador || { totp: null, falhas: 0, bloqueioAte: 0, pinFalhas: 0, pinBloqueioAte: 0 });
const bloqueado = (st, campo) => (st[campo] || 0) > Date.now();
const restaMin = (st, campo) => Math.max(1, Math.ceil(((st[campo] || 0) - Date.now()) / 60000));
function falha(st, contador, campoBloqueio) { st[contador] = (st[contador] || 0) + 1; if (st[contador] >= MAX_FALHAS) { st[campoBloqueio] = Date.now() + BLOQUEIO_MS; st[contador] = 0; } }

const novoDesafio = () => jwt.sign({ tipo: 'desafio2fa', sub: 'fundador' }, SEGREDO, { expiresIn: '5m' });
const lerDesafio = t => { try { const p = jwt.verify(String(t || ''), SEGREDO); return p.tipo === 'desafio2fa' ? p : null; } catch (_) { return null; } };
const novoDesk = () => jwt.sign({ tipo: 'desk', sub: 'fundador' }, SEGREDO, { expiresIn: Math.floor(DESK_MS / 1000) });
const deskValido = t => { try { return jwt.verify(String(t || ''), SEGREDO).tipo === 'desk'; } catch (_) { return false; } };

module.exports = { acessoDireto, acessoDiretoAte, email, ligado, pinLigado, FUNDADOR, senhaOk, pinOk, estado, bloqueado, restaMin, falha, novoDesafio, lerDesafio, novoDesk, deskValido, TOTP, MAX_FALHAS };

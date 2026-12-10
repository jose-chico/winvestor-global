// Cliente da API da Winvestor. Quando o site roda pelo servidor Node (npm start), usa a API;
// aberto direto do arquivo ou na prévia, segue com os dados locais (modo demonstração).
// Se a API estiver em outro domínio, defina antes deste arquivo: <script>window.WINVESTOR_API_URL = 'https://api.seudominio.com'</script>
window.WinAPI = (() => {
  const BASE = (window.WINVESTOR_API_URL || '').replace(/\/$/, '');
  let online = false, token = null, usuario = null, ultimaVerificacao = false;
  try { token = localStorage.getItem('winv_token'); } catch (_) { /* sem armazenamento */ }

  async function req(metodo, rota, corpo) {
    let r;
    try {
      r = await fetch(BASE + rota, {
        method: metodo,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(window.__deskToken && /^\/api\/(originacao|irdesk)/.test(rota) ? { 'X-Desk-Token': window.__deskToken } : {}) },
        body: corpo ? JSON.stringify(corpo) : undefined
      });
    } catch (_) { throw { status: 0, erro: 'rede', mensagem: '' }; }
    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw { status: r.status, ...json };
    return json;
  }
  function guardar(t, u) {
    token = t; usuario = u;
    try { t ? localStorage.setItem('winv_token', t) : localStorage.removeItem('winv_token'); } catch (_) { /* ok */ }
  }

  async function iniciar() {
    if (location.protocol === 'file:' && !BASE) return false;
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 1800);
      const r = await fetch(BASE + '/api/saude', { signal: ctl.signal }); clearTimeout(tm);
      online = r.ok && !!(await r.json()).ok;
    } catch (_) { online = false; }
    if (online && token) {
      try { usuario = (await req('GET', '/api/auth/eu')).usuario; } catch (_) { guardar(null, null); }
    }
    return online;
  }

  return {
    iniciar, req,
    get online() { return online; },
    get usuario() { return usuario; },
    async cadastrar(d) { const r = await req('POST', '/api/auth/cadastro', d); guardar(r.token, r.usuario); ultimaVerificacao = !!r.verificacao; return r.usuario; },
    get ultimaVerificacao() { return ultimaVerificacao; },
    async entrar(email, senha, aceita2fa) {
      const r = await req('POST', '/api/auth/login', { email, senha });
      if (r.desafio) { if (aceita2fa) return r; throw { mensagem: 'Esta conta exige o código do aplicativo autenticador. Entre pelo botão Entrar / Cadastrar do topo.' }; }
      guardar(r.token, r.usuario); return r.usuario;
    },
    async apresentacaoStatus() { try { return await req('GET', '/api/auth/apresentacao'); } catch (_) { return { ativo: false }; } },
    async entrarApresentacao() { const r = await req('POST', '/api/auth/apresentacao', {}); guardar(r.token, r.usuario); return r; },
    async confirmar2fa(desafio, codigo) { const r = await req('POST', '/api/auth/2fa', { desafio, codigo }); guardar(r.token, r.usuario); return r.usuario; },
    sair() { guardar(null, null); },
    atualizarUsuario(u) { if (u) usuario = u; },
    trocarToken(t, u) { guardar(t, u); }
  };
})();

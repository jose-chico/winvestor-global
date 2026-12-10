/* EXEC DESK · IA — Central Executiva de Originação Global (PDF da diretoria).
   Visível só para a conta do Fundador (papel FOUNDER_ADMIN) e só depois do PIN executivo de 6 dígitos (o 2FA é feito no login).
   CRM e log de auditoria ficam no servidor (banco). Voz = reconhecimento do navegador. Modo Pitch Safe mascara e-mails e telefones.
   Sem disparo automático: a IA só organiza e redige rascunhos; envio é sempre manual. */
(function () {
  const CH = 'winv_originacao_demo';
  const STATUS = ['Mapeado', 'Dossiê preparado', 'Em contato', 'Parceiro ativo'];
  const PERFIS = [['advoca|juridic|legal|law', 'Escritórios Jurídicos (Tax / M&A)'], ['contad|tribut|fiscal|account|tax', 'Contabilidade Cross-Border'], ['family|office|alocador|gestora|wealth', 'Multi-Family Offices']];
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // CRM e log vivem no servidor; aqui fica só a cópia carregada ao abrir o painel
  let DADOS = { crm: [], log: [] };
  const ler = () => DADOS;
  const gravar = () => {};
  const admin = () => { try { return !!(window.WinAPI && WinAPI.online && WinAPI.usuario && WinAPI.usuario.perfil === 'founder_admin'); } catch (_) { return false; } };
  const aplicar = r => { if (r && r.crm) DADOS.crm = r.crm; if (r && r.log) DADOS.log = r.log; };
  const S = { aba: 'orig', cmd: '', param: null, achados: [], sel: new Set(), rascunho: '', pitch: true };
  // Pitch Safe: mascara e-mails e telefones privados (***@***) para apresentar ao vivo
  const MAIL_RE = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, TEL_RE = /\+?\d[\d\s().-]{6,}\d/g;
  const mk = v => (S.pitch ? String(v == null ? '' : v).replace(MAIL_RE, '***@***').replace(TEL_RE, '*** **** ****') : String(v == null ? '' : v));

  const ICONE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="9.5" cy="12" r="6.5"/><path d="M3 12h13M9.5 5.5c2 2 2 11 0 13M9.5 5.5c-2 2-2 11 0 13"/><path d="M18.5 9.5v5M21 7.5v9M16 11v2"/></svg>';

  function criarBotoes() {
    if ($('aoBtn')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'aoBtn'; b.className = 'ao-btn'; b.hidden = true;
    b.innerHTML = ICONE + '<span>EXEC DESK · IA</span>';
    b.addEventListener('click', abrir);
    const us = document.querySelector('.topo .usuario'); if (us) us.insertBefore(b, us.firstChild); else { const acoes = document.querySelector('.topo-acoes'); if (acoes) acoes.insertBefore(b, acoes.firstChild); }   // canto superior direito, ao lado do perfil
    const m = document.createElement('button');
    m.type = 'button'; m.id = 'aoBtnMob'; m.className = 'ao-btn ao-btn-mob'; m.hidden = true;
    m.innerHTML = ICONE + '<span>EXEC DESK · Originação IA</span>';
    m.addEventListener('click', () => { const nav = $('nav'); abrir(); const mb = $('btnMenu'); if (mb && mb.getAttribute('aria-expanded') === 'true') mb.click(); });
    const nav = $('nav'); if (nav) nav.insertBefore(m, nav.firstChild);
  }
  let VIS_ANT = null;
  function atualizarVisibilidade() {
    const v = admin();
    ['aoBtn', 'aoBtnMob'].forEach(id => { const e = $(id); if (e) e.hidden = !v; });
    // só apaga o PIN quando a sessão do Fundador realmente termina (e não no carregamento da página, antes do login ser restaurado)
    if (!v) { if (VIS_ANT === true) limparDesk(); if ($('aoOverlay') && !$('aoOverlay').hidden) fechar(); if ($('aoPin') && !$('aoPin').hidden) fecharPin(); }
    VIS_ANT = v;
  }

  function interpretar(t) {
    const s = t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const perfis = PERFIS.filter(([re]) => new RegExp(re).test(s)).map(x => x[1]);
    const D = window.DEMANDA; let pais = '';
    // país de ORIGEM do mapeamento: o primeiro citado que não seja o Brasil (o Brasil é a tese/destino)
    if (D && D.PAISES) {
      const sa = x => D.semAcento ? D.semAcento(x) : x.toLowerCase();
      const ach = D.PAISES.filter(p => (p.a || []).some(a => new RegExp('(^|[^a-z])' + sa(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(s)));
      const outro = ach.find(p => p.id !== 'Brasil'); const p = outro || ach[0];
      if (p) pais = D.nomePais(p.id, 'pt');
    }
    const tese = /brasil/.test(s) ? 'Investimentos no Brasil' : '';
    return { pais, perfis: perfis.length ? perfis : PERFIS.map(x => x[1]), tese };
  }
  const api = () => window.WinAPI && WinAPI.online ? WinAPI : null;
  const postLog = (acao, fontes) => { if (api()) WinAPI.req('POST', '/api/originacao/log', { acao, comando: S.cmd, fontes: fontes || '' }).catch(() => {}); };
  // IA real só quando a API está online e o servidor tem as variáveis do Vertex AI; senão, demonstração
  async function statusIA() { if (!api()) return false; try { return !!(await WinAPI.req('GET', '/api/originacao/status')).ligada; } catch (_) { return false; } }
  async function buscar() {
    S.cmd = $('aoCmd').value.trim(); if (!S.cmd) return;
    S.param = interpretar(S.cmd); S.sel.clear();
    if (await statusIA()) {
      const bt = $('aoBuscar'); if (bt) { bt.disabled = true; bt.textContent = 'Mapeando…'; }
      try {
        const r = await WinAPI.req('POST', '/api/originacao/mapear', { comando: S.cmd });
        S.param = { pais: r.parametros.paisOrigem || S.param.pais, perfis: r.parametros.perfis.length ? r.parametros.perfis : S.param.perfis, tese: r.parametros.tese || S.param.tese };
        const internos = (window.Parceiros && Parceiros.lista ? Parceiros.lista() : []).map(p => ({ fonte: 'Base interna', nome: p.nome || p.instituicao || '—', local: [p.cidade, p.pais].filter(Boolean).join(' / ') || '—', esp: p.tipo || p.perfil || '—', resp: p.contato || '—', canal: p.email || p.site || '—' }));
        S.achados = internos.concat(r.instituicoes.map(x => ({ fonte: 'Web · Vertex AI' + (x.fonteUrl ? ' · ' + x.fonteUrl : ''), nome: x.nome, local: x.local || '—', esp: x.esp || '—', resp: x.resp || '—', canal: x.canal || '—' })));
        S.ia = true; S.erroIA = '';
        carregarDados();   // o servidor já registrou o mapeamento no log de auditoria
      } catch (e) { if (e && e.erro === 'pin_necessario') { S.erroIA = ''; return pedirPin(() => buscar()); } S.erroIA = (e && e.mensagem) || 'Não consegui mapear agora.'; S.achados = []; }
      return render();
    }
    S.ia = false;
    const internos = (window.Parceiros && Parceiros.lista ? Parceiros.lista() : []).map(p => ({ fonte: 'Base interna', nome: p.nome || p.instituicao || '—', local: [p.cidade, p.pais].filter(Boolean).join(' / ') || '—', esp: p.tipo || p.perfil || '—', resp: p.contato || '—', canal: p.email || p.site || '—' }));
    // Parte web (Vertex AI Grounding): ainda não conectada → linhas de EXEMPLO, claramente fictícias
    const web = S.param.perfis.map((pf, i) => ({ fonte: 'EXEMPLO · web (Vertex AI pendente)', exemplo: true, nome: 'Instituição de exemplo ' + String.fromCharCode(65 + i), local: (S.param.pais || 'País a definir'), esp: pf, resp: 'Responsáveis públicos (a preencher pela IA)', canal: 'Canal institucional oficial (a preencher pela IA)' }));
    S.achados = internos.concat(web);
    registrar('Comando de voz/texto', 'Fontes: base interna (' + internos.length + ') + web (simulada)');
    render();
  }
  function registrar(acao, fontes) {
    DADOS.log.unshift({ em: new Date().toISOString(), comando: S.cmd, acao, fontes: fontes || '' }); DADOS.log = DADOS.log.slice(0, 200);
    postLog(acao, fontes);
  }
  async function salvar() {
    const itens = [...S.sel].map(i => S.achados[i]).filter(Boolean).map(x => ({ nome: x.nome, local: x.local, esp: x.esp, canal: x.canal, resp: x.resp, polo: (S.param && S.param.pais) || '—', exemplo: !!x.exemplo }));
    if (!itens.length) return;
    try { aplicar(await WinAPI.req('POST', '/api/originacao/crm', { itens })); }
    catch (e) { if (e && e.erro === 'pin_necessario') return pedirPin(salvar); S.erroIA = (e && e.mensagem) || 'Não consegui salvar agora.'; }
    render();
  }
  function teaser(idioma, perfil) {
    const alvo = S.param && S.param.pais ? S.param.pais : '[país]';
    const T = {
      pt: `Prezados,\n\nA Winvestor.Global é uma plataforma de negócios imobiliários internacionais com chancela documental, voltada a investidores e compradores com interesse no Brasil. Gostaríamos de apresentar nossa proposta institucional a ${perfil.toLowerCase()} em ${alvo} e avaliar uma parceria.\n\nPodemos agendar uma conversa breve?\n\nAtenciosamente,\nEquipe Winvestor.Global`,
      en: `Dear colleagues,\n\nWinvestor.Global is an international real-estate platform with documentary vetting, serving investors and buyers interested in Brazil. We would like to present our institutional proposal to ${perfil.toLowerCase()} in ${alvo} and explore a partnership.\n\nCould we schedule a short call?\n\nKind regards,\nThe Winvestor.Global team`,
      es: `Estimados,\n\nWinvestor.Global es una plataforma de negocios inmobiliarios internacionales con respaldo documental, dirigida a inversores y compradores interesados en Brasil. Nos gustaría presentar nuestra propuesta institucional a ${perfil.toLowerCase()} en ${alvo} y evaluar una alianza.\n\n¿Podemos agendar una breve conversación?\n\nAtentamente,\nEquipo Winvestor.Global`,
      ar: `السادة الكرام،\n\nWinvestor.Global منصة عقارية دولية مدعومة بالتحقق الوثائقي، موجّهة للمستثمرين والمشترين المهتمين بالبرازيل. يسعدنا أن نعرض مقترحنا المؤسسي على الجهات المتخصصة في ${alvo} وبحث إمكانية الشراكة.\n\nهل يمكننا تحديد موعد لمكالمة قصيرة؟\n\nمع خالص التقدير،\nفريق Winvestor.Global`,
      de: `Sehr geehrte Damen und Herren,\n\nWinvestor.Global ist eine internationale Immobilienplattform mit dokumentarischer Prüfung für Investoren und Käufer mit Interesse an Brasilien. Wir möchten Ihnen unser institutionelles Angebot vorstellen und eine mögliche Partnerschaft mit Ihnen in ${alvo} besprechen.\n\nKönnten wir ein kurzes Gespräch vereinbaren?\n\nMit freundlichen Grüßen\nDas Team von Winvestor.Global`,
      ja: `ご担当者様\n\nWinvestor.Global は、書類審査を経た物件を扱う国際不動産プラットフォームで、ブラジルに関心のある投資家・購入者の皆様にサービスを提供しています。${alvo}の専門機関の皆様に当社の機関向けご提案をご紹介し、パートナーシップの可能性についてご相談できれば幸いです。\n\n短いお打ち合わせの機会をいただけますでしょうか。\n\n何卒よろしくお願い申し上げます。\nWinvestor.Global チーム`
    };
    return T[idioma] || T.pt;
  }

  // ---------- abas do EXEC DESK: Originação · IR Admin (PDF do Portal de Sócios: a gestão de sócios mora no EXEC DESK do Fundador) ----------
  const abasHtml = () => `<div class="ao-abas" role="tablist"><button type="button" role="tab" data-aba="orig" aria-selected="${S.aba === 'orig'}" class="${S.aba === 'orig' ? 'ativo' : ''}">Originação IA</button><button type="button" role="tab" data-aba="ir" aria-selected="${S.aba === 'ir'}" class="${S.aba === 'ir' ? 'ativo' : ''}">IR Admin</button></div>`;
  const ligarAbas = c => c.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { S.aba = b.dataset.aba; if (S.aba === 'ir') { render(); carregarIR(); } else render(); });
  let IR = { dados: null, incSim: true, erro: '' };
  const usd = v => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(v || 0);
  // bandeira como imagem (o Windows não desenha bandeiras-emoji: aparecia só "PT", "US"); se a imagem não carregar, mostra o código do país
  const bandeira = cod => { const c = String(cod || '').toLowerCase(); return /^[a-z]{2}$/.test(c) ? `<img class="ir-flag" src="https://flagcdn.com/24x18/${c}.png" srcset="https://flagcdn.com/48x36/${c}.png 2x" width="22" height="16" alt="${c.toUpperCase()}" loading="lazy" onerror="this.replaceWith(document.createTextNode('${c.toUpperCase()} '))">` : '🌐'; };
  const SEGMENTOS = [['Proprietários Diretos', ['proprietario']], ['Corretores Licenciados', ['corretor']], ['Imobiliárias', ['imobiliaria']], ['Incorporadoras / Empreendedores', ['incorporador', 'empreendedor']]];
  const ROT_PERFIL = { proprietario: 'Proprietário', corretor: 'Corretor', imobiliaria: 'Imobiliária', incorporador: 'Incorporadora', empreendedor: 'Empreendedor' };
  async function carregarIR() {
    try { IR.dados = await WinAPI.req('GET', '/api/originacao/receitas'); IR.erro = ''; }
    catch (e) { if (e && e.erro === 'pin_necessario') return pedirPin(carregarIR); IR.erro = (e && e.mensagem) || 'Não consegui carregar agora.'; }
    if (S.aba === 'ir') render();
  }
  async function acaoIR(metodo, rota) {
    try { await WinAPI.req(metodo, rota); } catch (e) { if (e && e.erro === 'pin_necessario') return pedirPin(() => acaoIR(metodo, rota)); IR.erro = (e && e.mensagem) || 'Não consegui agora.'; }
    carregarIR();
  }
  function renderIR(c) {
    const D = IR.dados, R = D ? (IR.incSim ? D.resumoTudo : D.resumoReal) : null;
    let h = abasHtml();
    h += `<p class="ao-aviso"><b>IR ADMIN · FASE 1 (registro de receitas).</b> Os valores abaixo são <b>SIMULADOS</b>: o pagamento ainda é simulado, então nada aqui é faturamento real. Mais abaixo está a Fase 2 no Sandbox (cadastro de sócios, percentuais e fechamento mensal), com a feature flag desligada até o faturamento real.</p>`;
    if (IR.erro) h += `<p class="ao-aviso" role="alert">${esc(IR.erro)}</p>`;
    if (!D) { c.innerHTML = h + '<p class="ao-vazio">Carregando…</p>'; ligarAbas(c); return; }
    h += `<div class="ao-pitch"><button type="button" id="irSim" class="ao-pitch-bt ${IR.incSim ? 'on' : ''}" aria-pressed="${IR.incSim}"><span>Incluir simulados e testes: ${IR.incSim ? 'SIM' : 'NÃO'}</span></button><small>${IR.incSim ? 'Mostrando todos os registros, inclusive simulados.' : 'Só receitas reais (hoje ainda não há nenhuma).'}</small></div>`;
    const lin = R.por_linha || {}, ql = R.qtd_por_linha || {};
    h += `<h4 class="ao-h">1. Receita (valor líquido em USD)</h4><div class="ir-cards">
      <div class="ir-card"><small>Receita total</small><b>${usd(R.total_liquido_usd)}</b></div>
      <div class="ir-card"><small>Receita de Anúncios (SaaS)</small><b>${usd(lin.ANUNCIO)}</b><i>${ql.ANUNCIO || 0} registro(s)</i></div>
      <div class="ir-card"><small>Comissões &amp; Originação</small><b>${usd(lin.COMISSAO)}</b><i>${ql.COMISSAO || 0} registro(s)</i></div>
      <div class="ir-card"><small>Registros no livro</small><b>${R.registros}</b><i>${D.total} no total (inclui incompletos)</i></div></div>`;
    const totalSeg = SEGMENTOS.map(([n, ids]) => [n, ids.reduce((s, id) => s + ((R.por_perfil || {})[id] || 0), 0)]);
    const max = Math.max(1, ...totalSeg.map(x => x[1]));
    h += `<h4 class="ao-h">2. Segmento de origem (quem pagou)</h4><div class="ir-barras">${totalSeg.map(([n, v]) => `<div class="ir-barra"><span>${esc(n)}</span><div><i style="width:${Math.round(v / max * 100)}%"></i></div><b>${usd(v)}</b></div>`).join('')}</div>`;
    const paises = Object.keys(R.por_pais || {}).sort((a, b) => R.por_pais[b] - R.por_pais[a]);
    h += `<h4 class="ao-h">3. Ranking por país de origem</h4>` + (paises.length ? `<div class="ao-radar ir-tab" role="table"><div class="ao-rl ao-rh" role="row"><span>País</span><span>Anúncios/registros</span><span>Receita líquida (USD)</span></div>${paises.map(p => `<div class="ao-rl ir-pais" role="row"><span>${bandeira((R.codigo_pais || {})[p])} <b>${esc(p)}</b></span><span>${(R.qtd_por_pais || {})[p] || 0}</span><span>${usd(R.por_pais[p])}</span></div>`).join('')}</div>` : `<p class="ao-vazio">Nenhum registro ainda. Use “Adicionar registro de teste” para ver a tela preenchida.</p>`);
    h += `<h4 class="ao-h">Registros recentes</h4>` + (D.registros.length ? `<ul class="ao-log">${D.registros.slice(0, 20).map(x => `<li><time>${esc(new Date(x.em).toLocaleString('pt-BR'))}</time> ${bandeira(x.pais_codigo)} ${esc(x.pais_origem)} · ${esc(ROT_PERFIL[x.perfil_cliente] || x.perfil_cliente)} · ${esc(x.linha_receita)} · <b>${usd(x.valor_liquido_usd)}</b> ${x.teste ? '<em>TESTE</em>' : x.simulado ? '<em>SIMULADO</em>' : ''}${x.incompleto ? ' <em>INCOMPLETO</em>' : ''}</li>`).join('')}</ul>` : '<p class="ao-vazio">Sem registros.</p>');
    h += `<div class="ao-linha"><button type="button" id="irTeste" class="ao-prim">Adicionar registro de teste</button><button type="button" id="irLimpar">Remover registros de teste</button><button type="button" id="irAtualizar">Atualizar</button></div>`;
    h += `<h4 class="ao-h">Sócios, parâmetros e fechamento mensal (IR DESK · Fase 2)</h4><div id="irdAdm"></div>`;
    c.innerHTML = h; ligarAbas(c);
    if (window.IRDesk && $('irdAdm')) IRDesk.montarAdmin($('irdAdm'), { papel: 'founder', pedirPin: cb => pedirPin(cb) });
    $('irSim').onclick = () => { IR.incSim = !IR.incSim; render(); };
    $('irTeste').onclick = () => acaoIR('POST', '/api/originacao/receitas/teste');
    $('irLimpar').onclick = () => acaoIR('DELETE', '/api/originacao/receitas/teste');
    $('irAtualizar').onclick = carregarIR;
  }
  let TOPO_ORIG = '';
  function render() {
    const d = ler(), c = $('aoCorpo'); if (!c) return;
    // título do topo: na aba IR Admin fica só "INVESTOR RELATIONS"; na Originação IA, o título completo
    const h2 = document.querySelector('#aoOverlay .ao-topo h2');
    if (h2) { if (!TOPO_ORIG) TOPO_ORIG = h2.innerHTML; h2.innerHTML = S.aba === 'ir' ? 'INVESTOR RELATIONS' : TOPO_ORIG; }
    if (S.aba === 'ir') return renderIR(c);
    let h = abasHtml() + (S.ia ? `<p class="ao-aviso ao-ok"><b>IA conectada (Vertex AI).</b> Dados públicos e institucionais, com revisão humana antes de qualquer contato. Nada é enviado automaticamente.</p>` : `<p class="ao-aviso"><b>DEMONSTRAÇÃO.</b> Vertex AI / Gemini ainda não está conectado: a parte "web" abaixo é <b>exemplo fictício</b>, sem dados reais. A base interna, o funil, o rascunho e o log já funcionam. Nenhuma mensagem é enviada automaticamente.</p>`);
    h += `<div class="ao-pitch"><button type="button" id="aoPitch" class="ao-pitch-bt ${S.pitch ? 'on' : ''}" aria-pressed="${S.pitch}"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6z"/></svg><span>Modo Pitch Safe: ${S.pitch ? 'ON' : 'OFF'}</span></button><small>${S.pitch ? 'Contatos diretos ocultos (e-mails e telefones mascarados).' : 'Atenção: contatos visíveis. Ligue antes de apresentar a investidores.'}</small></div>`;
    h += `<h4 class="ao-h">1. Comando de Voz (Vertex AI)</h4>`;
    h += `<div class="ao-cmd"><textarea id="aoCmd" rows="2" placeholder="Ex.: Mapeie escritórios de advocacia, contadores internacionais e multi-family offices no Japão com foco em investimentos no Brasil" data-sem-mic>${esc(S.cmd)}</textarea><div class="ao-linha">${SR ? '<button type="button" id="aoMic" class="ao-mic" aria-label="Falar comando">🎙 Falar</button>' : ''}<button type="button" id="aoBuscar" class="ao-prim">Mapear</button></div></div>`;
    if (S.erroIA) h += `<p class="ao-aviso" role="alert">${esc(S.erroIA)}</p>`;
    if (S.param) h += `<p class="ao-param">País-alvo: <b>${esc(S.param.pais || 'não identificado')}</b> · Perfis: <b>${esc(S.param.perfis.join(', '))}</b>${S.param.tese ? ' · Tese: <b>' + esc(S.param.tese) + '</b>' : ''}</p>`;
    h += `<h4 class="ao-h">2. Radar Institucional &amp; CRM</h4><p class="j-txt">Multi-Family Offices · Escritórios Jurídicos (Tax / M&amp;A) · Contabilidade Cross-Border. Funil: ${STATUS.map(esc).join(' → ')}.</p>`;
    if (S.achados.length) {
      h += `<div class="ao-tab" role="table"><div class="ao-th" role="row"><span></span><span>Instituição</span><span>Cidade / País</span><span>Especialidade</span><span>Responsáveis públicos</span><span>Canal oficial</span></div>${S.achados.map((x, i) => `<label class="ao-tr ${x.exemplo ? 'ao-ex' : ''}" role="row"><input type="checkbox" data-i="${i}" ${S.sel.has(i) ? 'checked' : ''}><span>${esc(x.nome)}<small>${esc(x.fonte)}</small></span><span>${esc(x.local)}</span><span>${esc(x.esp)}</span><span>${esc(mk(x.resp))}</span><span>${esc(mk(x.canal))}</span></label>`).join('')}</div>`;
      h += `<div class="ao-linha"><button type="button" id="aoSalvar" class="ao-prim" ${S.sel.size ? '' : 'disabled'}>Salvar selecionados no CRM</button><button type="button" id="aoRasc" ${S.sel.size ? '' : 'disabled'}>Preparar rascunho</button></div>`;
    }
    h += `<h4 class="ao-h">3. Estúdio de Abordagem</h4>` + (S.rascunho ? '' : `<p class="j-txt">Selecione instituições e clique em “Preparar rascunho” para gerar o teaser institucional (EN, AR, DE, JP, ES, PT). Revisão humana obrigatória.</p>`);
    if (S.rascunho) h += `<div class="ao-rasc"><b>RASCUNHO — revisão humana obrigatória (não enviado)</b><div class="ao-idi">${[['en', 'EN'], ['ar', 'AR'], ['de', 'DE'], ['ja', 'JP'], ['es', 'ES'], ['pt', 'PT']].map(([v, r]) => `<button type="button" data-idi="${v}" class="${S.idiRasc === v ? 'ativo' : ''}">${r}</button>`).join('')}</div><textarea id="aoRascTxt" rows="9" dir="${S.idiRasc === 'ar' ? 'rtl' : 'ltr'}">${esc(S.rascunho)}</textarea><button type="button" id="aoCopiar">Copiar texto</button></div>`;
    // Radar B2B2C & Corredores: funil por polo/corredor e estágio, a partir do que já foi salvo no CRM
    const rad = {}; d.crm.forEach(x => { const k = x.polo || '—'; (rad[k] = rad[k] || {})[x.status] = ((rad[k] || {})[x.status] || 0) + 1; });
    h += `<h4 class="ao-h">Radar B2B2C &amp; Corredores</h4>` + (Object.keys(rad).length ? `<div class="ao-radar" role="table"><div class="ao-rl ao-rh" role="row"><span>Polo / corredor</span>${STATUS.map(s => `<span>${esc(s)}</span>`).join('')}</div>${Object.keys(rad).map(k => `<div class="ao-rl" role="row"><span><b>${esc(k)}</b></span>${STATUS.map(s => `<span>${rad[k][s] || 0}</span>`).join('')}</div>`).join('')}</div>` : `<p class="j-txt">Salve instituições no CRM para acompanhar o funil por polo/corredor.</p>`);
    h += `<h4 class="ao-h">CRM de Originação Global (${d.crm.length})</h4>`;
    h += d.crm.length ? `<div class="ao-crm">${d.crm.map(x => `<div class="ao-crm-l"><span><b>${esc(x.nome)}</b>${x.exemplo ? ' <em>exemplo</em>' : ''}<small>${esc(x.local)} · ${esc(x.esp)} · polo ${esc(x.polo)}${x.canal ? ' · ' + esc(mk(x.canal)) : ''}</small></span><select data-crm="${x.id}">${STATUS.map(s => `<option ${s === x.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div>`).join('')}</div>` : '<p class="ao-vazio">Nenhum registro ainda.</p>';
    h += `<h4 class="ao-h">Log de auditoria</h4>` + (d.log.length ? `<ul class="ao-log">${d.log.slice(0, 30).map(l => `<li><time>${esc(new Date(l.em).toLocaleString('pt-BR'))}</time> ${esc(l.acao)}${l.comando ? ' — “' + esc(l.comando.slice(0, 90)) + '”' : ''}${l.fontes ? ' · ' + esc(l.fontes) : ''}</li>`).join('')}</ul>` : '<p class="ao-vazio">Sem registros.</p>');
    c.innerHTML = h; ligarAbas(c);
    $('aoBuscar').onclick = buscar;
    const mic = $('aoMic'); if (mic) mic.onclick = falar;
    c.querySelectorAll('input[data-i]').forEach(i => i.onchange = () => { i.checked ? S.sel.add(+i.dataset.i) : S.sel.delete(+i.dataset.i); render(); });
    const sv = $('aoSalvar'); if (sv) sv.onclick = salvar;
    const rc = $('aoRasc'); if (rc) rc.onclick = () => { const p = S.achados[[...S.sel][0]]; S.idiRasc = 'pt'; S.rascunho = teaser('pt', p ? p.esp : 'parceiros institucionais'); registrar('Rascunho de apresentação preparado (não enviado)', ''); render(); };
    c.querySelectorAll('[data-idi]').forEach(b => b.onclick = () => { const p = S.achados[[...S.sel][0]]; S.idiRasc = b.dataset.idi; S.rascunho = teaser(b.dataset.idi, p ? p.esp : 'institutional partners'); render(); });
    $('aoPitch').onclick = () => { S.pitch = !S.pitch; registrar('Modo Pitch Safe ' + (S.pitch ? 'ligado' : 'desligado'), ''); render(); };
    const cp = $('aoCopiar'); if (cp) cp.onclick = () => { const t = $('aoRascTxt').value; if (navigator.clipboard) navigator.clipboard.writeText(t); registrar('Rascunho copiado para envio manual', ''); cp.textContent = 'Copiado'; };
    c.querySelectorAll('select[data-crm]').forEach(sl => sl.onchange = async () => { try { aplicar(await WinAPI.req('PUT', '/api/originacao/crm/' + sl.dataset.crm, { status: sl.value })); } catch (e) { if (e && e.erro === 'pin_necessario') return pedirPin(() => render()); } render(); });
    const cm = $('aoCmd'); if (cm) cm.oninput = () => { S.cmd = cm.value; };
  }
  function falar() {
    const rec = new SR(); rec.lang = 'pt-BR'; rec.interimResults = false; rec.continuous = false;
    const mic = $('aoMic'); mic.textContent = '● Ouvindo…';
    rec.onresult = e => { $('aoCmd').value = S.cmd = e.results[0][0].transcript; };
    rec.onend = () => { mic.textContent = '🎙 Falar'; if (S.cmd) buscar(); };
    rec.onerror = () => { mic.textContent = '🎙 Falar'; };
    try { rec.start(); } catch (_) { /* já ouvindo */ }
  }
  function montarOverlay() {
    if ($('aoOverlay')) return;
    const ov = document.createElement('div');
    ov.id = 'aoOverlay'; ov.className = 'ao-ov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'EXEC DESK · IA — Central Executiva de Originação Global');
    ov.innerHTML = '<div class="ao-caixa"><header class="ao-topo"><button type="button" class="vt-voltar" id="aoVoltar" aria-label="Voltar">‹</button><h2>CENTRAL EXECUTIVA DE ORIGINAÇÃO GLOBAL · VERTEX IA<small class="ao-sub">Inteligência de Voz &amp; Mapeamento Institucional —<br>Family&nbsp;Offices, Escritórios&nbsp;Jurídicos &amp; Contabilidade&nbsp;Internacional</small></h2><button type="button" class="ao-x" id="aoFechar" aria-label="Fechar">×</button></header><div class="ao-corpo" id="aoCorpo"></div></div>';
    document.body.appendChild(ov);
    $('aoFechar').onclick = fechar; $('aoVoltar').onclick = fechar;
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) fechar(); });
  }
  // ---- PIN executivo (6 dígitos): destrava o painel por 30 min; o token fica só na memória da página (recarregar = pedir de novo) ----
  // o PIN vale uma vez por sessão de login (8 h): fica na memória e na aba do navegador (sessionStorage), então fechar a janela ou recarregar a página não pede de novo
  const SK_DESK = 'wg_desk';
  const lerDesk = () => { try { const o = JSON.parse(sessionStorage.getItem(SK_DESK) || 'null'); if (o && o.t && o.ate > Date.now()) { window.__deskToken = o.t; window.__deskAte = o.ate; } } catch (_) { /* sem storage */ } };
  const gravarDesk = () => { try { sessionStorage.setItem(SK_DESK, JSON.stringify({ t: window.__deskToken, ate: window.__deskAte })); } catch (_) { /* só memória */ } };
  const limparDesk = () => { window.__deskToken = null; window.__deskAte = 0; try { sessionStorage.removeItem(SK_DESK); } catch (_) { /* ok */ } };
  lerDesk();
  const deskOk = () => !!(window.__deskToken && window.__deskAte > Date.now());
  async function carregarDados() { try { aplicar(await WinAPI.req('GET', '/api/originacao/dados')); if ($('aoCorpo')) render(); } catch (e) { if (e && e.erro === 'pin_necessario') { limparDesk(); } } }
  function montarPin() {
    if ($('aoPin')) return;
    const ov = document.createElement('div'); ov.id = 'aoPin'; ov.className = 'ao-ov ao-pin-ov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'PIN Executivo');
    ov.innerHTML = '<div class="ao-pin-cx"><button type="button" class="ao-x" id="aoPinX" aria-label="Fechar">×</button><div class="ao-pin-ic">' + ICONE + '</div><h3>EXEC DESK · IA</h3><p>Digite o <b>PIN Executivo</b> de 6 dígitos para desbloquear a Central.</p><form id="aoPinF" novalidate><input id="aoPinI" type="password" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]*" aria-label="PIN Executivo" placeholder="••••••"><p class="ao-pin-erro" id="aoPinE" role="alert" hidden></p><button type="submit" class="ao-prim" id="aoPinOk">Desbloquear</button></form></div>';
    document.body.appendChild(ov);
    $('aoPinX').onclick = fecharPin;
    ov.addEventListener('click', e => { if (e.target === ov) fecharPin(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) fecharPin(); });
    $('aoPinI').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); });
    $('aoPinF').onsubmit = async e => {
      e.preventDefault(); const v = $('aoPinI').value, er = $('aoPinE'); er.hidden = true;
      if (!/^\d{6}$/.test(v)) { er.textContent = 'O PIN tem 6 dígitos.'; er.hidden = false; return; }
      $('aoPinOk').disabled = true;
      try {
        const r = await WinAPI.req('POST', '/api/originacao/pin', { pin: v });
        window.__deskToken = r.deskToken; window.__deskAte = Date.now() + (r.minutos || 30) * 60000 - 30000; gravarDesk();
        const depois = PIN_DEPOIS; PIN_DEPOIS = null; fecharPin(); if (depois) depois();
      } catch (x) { er.textContent = (x && x.mensagem) || 'Não consegui verificar agora.'; er.hidden = false; $('aoPinI').value = ''; $('aoPinI').focus(); }
      $('aoPinOk').disabled = false;
    };
  }
  let PIN_DEPOIS = null;
  function pedirPin(depois) { montarPin(); PIN_DEPOIS = depois || null; $('aoPinI').value = ''; $('aoPinE').hidden = true; $('aoPin').hidden = false; document.body.style.overflow = 'hidden'; setTimeout(() => $('aoPinI').focus(), 60); }
  function fecharPin() { const o = $('aoPin'); if (o) o.hidden = true; PIN_DEPOIS = null; if (!$('aoOverlay') || $('aoOverlay').hidden) document.body.style.overflow = ''; }
  function abrirPainel() { montarOverlay(); S.pitch = true; $('aoOverlay').hidden = false; document.body.style.overflow = 'hidden'; render(); carregarDados(); }
  function abrir() { if (!admin()) return; if (deskOk()) abrirPainel(); else pedirPin(abrirPainel); }
  function fechar() { const o = $('aoOverlay'); if (o) o.hidden = true; document.body.style.overflow = ''; }

  function iniciar() { criarBotoes(); atualizarVisibilidade(); setInterval(atualizarVisibilidade, 1200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  window.AdminOrigem = { abrir, fechar };
})();

/* Acesso consolidado ADMIN / PARCERIAS (linha de baixo no computador; dentro do menu no celular).
   Visitante: só Parcerias. "Admin · Originação IA" pede a senha de Administrador (login do comitê). */
(function () {
  const $ = id => document.getElementById(id);
  let ancora = null;
  const menu = () => $('apMenu');
  function fechar() { const m = menu(); if (!m) return; m.hidden = true; m.classList.remove('ap-flutua'); const b = $('apBtn'); if (b) b.setAttribute('aria-expanded', 'false'); }
  function abrir(el) {
    const m = menu(); if (!m) return; ancora = el;
    const mobile = !!el.closest('.nav');
    m.classList.toggle('ap-flutua', mobile);
    if (mobile && m.parentNode !== document.body) document.body.appendChild(m);   // fora do menu rolável, para o 'fixed' funcionar
    if (!mobile && m.parentNode === document.body) $('acessoAp').appendChild(m);
    if (mobile) { const r = el.getBoundingClientRect(); m.style.top = Math.min(r.bottom + 6, innerHeight - 140) + 'px'; m.style.left = '12px'; m.style.right = '12px'; } else { m.style.top = m.style.left = m.style.right = ''; }
    m.hidden = false; $('apBtn') && $('apBtn').setAttribute('aria-expanded', 'true');
  }
  function iniciar() {
    const b = $('apBtn'), n = document.querySelector('[data-ap-nav]'), m = menu(); if (!b || !m) return;
    // público: só PARCERIAS (clique abre direto o cadastro). O ADMIN fica só no painel do comitê (login da Governança) e no botão dourado, que só o administrador vê.
    const irParcerias = e => { e.stopPropagation(); fechar(); const nav = $('nav'), hb = $('btnMenu'); if (nav && nav.classList.contains('aberto') && hb) hb.click(); window.Parceiros && Parceiros.abrir(); };
    b.addEventListener('click', irParcerias);
    if (n) n.addEventListener('click', irParcerias);
    m.addEventListener('click', e => {
      const x = e.target.closest('[data-ap]'); if (!x) return; fechar();
      const nav = $('nav'), hb = $('btnMenu'); if (nav && nav.classList.contains('aberto') && hb) hb.click();
      if (x.dataset.ap === 'parcerias') { window.Parceiros && Parceiros.abrir(); return; }
      // Admin sempre pede a senha de administrador: encerra qualquer sessão do comitê e abre o login
      try { const c = window.WinConta && WinConta.backend().comite; if (c && c.logado()) c.sair(); } catch (_) { /* sem sessão */ }
      window.__apAdmin = true; if (window.Governanca) Governanca.abrir();
    });
    document.addEventListener('click', e => { if (!m.hidden && !e.target.closest('#acessoAp,#apMenu,[data-ap-nav]')) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

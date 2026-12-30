/* IR DESK · Fase 2 (Sandbox) — PDFs "Portal de Sócios Investidores" e "Definições para a Fase 2".
   Três portas separadas, cada perfil vê só a sua:
   • INVESTOR_PARTNER (sócio): botão "IR DESK · SÓCIOS" na zona autenticada do topo direito (desktop) e cartão "IR DESK · Minha Participação" no topo do menu (celular).
     Painel de 3 faixas; vê SÓ a própria participação (nunca o cap table). Senha + 2FA no login. Só aparece com a feature flag ligada.
   • FINANCEIRO: parâmetros "a validar" e fechamento mensal (o Fundador audita).
   • Fundador: cadastro de sócios/percentuais, flag e modo na aba IR Admin do EXEC DESK (IRDesk.montarAdmin).
   Tudo marcado "SANDBOX · DADOS SIMULADOS" enquanto o modo for sandbox. */
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const req = (m, r, b) => WinAPI.req(m, r, b);
  const perfil = () => { try { return window.WinAPI && WinAPI.online && WinAPI.usuario ? WinAPI.usuario.perfil : ''; } catch (_) { return ''; } };
  const usd = v => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(v || 0);
  const brl = v => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 }).format(v || 0);
  const pct = v => (Math.round((v || 0) * 100) / 100).toLocaleString('pt-BR') + '%';
  const mesRot = m => (m && /^\d{4}-\d{2}$/.test(m) ? m.slice(5) + '/' + m.slice(0, 4) : m);
  const bandeira = cod => { const c = String(cod || '').toLowerCase(); return /^[a-z]{2}$/.test(c) ? `<img class="ir-flag" src="https://flagcdn.com/24x18/${c}.png" srcset="https://flagcdn.com/48x36/${c}.png 2x" width="22" height="16" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode('${c.toUpperCase()}'))">` : ''; };
  const idioma = () => { const l = (document.documentElement.lang || 'pt').slice(0, 2); return ['pt', 'en', 'es', 'ar'].includes(l) ? l : 'pt'; };

  // ---------- textos do painel do sócio (pt/en/es/ar; en/es/ar para revisão humana) ----------
  const TX = {
    pt: { t: 'IR DESK · Minha Participação', btn: 'IR DESK · SÓCIOS', btnMob: 'IR DESK · Minha Participação', sub: 'Portal de Sócios Investidores', sbx: 'SANDBOX · DADOS SIMULADOS', per: 'Período', acum: 'Acumulado', cT: 'Receita total', cMes: 'no mês', cAc: 'acumulada', cAn: 'Receita de anúncios (SaaS)', cCo: 'Taxas de plataforma e originação', cPa: 'Minha participação', cPr: 'Provento estimado', bT: 'Receita, resultado e proventos', bBr: 'Receita bruta da plataforma', bLi: 'Resultado líquido / EBITDA', bDi: 'Resultado distribuível', bPr: 'Estimativa de proventos da sua cota', st_em_apuracao: 'Em apuração', st_fechado: 'Fechado · aguardando auditoria', st_auditado: 'Fechado e auditado pelo Fundador', ev: 'Evolução mensal', an: 'Anúncios', co: 'Taxas de plataforma', sg: 'Distribuição por segmento', proprietarios: 'Proprietários', corretores: 'Corretores', imobiliarias: 'Imobiliárias', incorporadoras: 'Incorporadoras', tk: 'ticket médio', rk: 'Ranking por país', pais: 'País', qtd: 'Anúncios pagos', rAn: 'Receita anúncios', rCo: 'Receita de taxas de plataforma', tot: 'Total (USD)', pdf: 'Exportar extrato em PDF', nota: 'Estimativa: usa parâmetros provisórios “a validar” e não é promessa de distribuição. Você vê apenas a sua participação.', fechar: 'Fechar', carregando: 'Carregando…', vazio: 'Sem receitas neste período.', erro: 'Não consegui carregar agora.', ext: 'Extrato de participação', ref: 'Câmbio de referência', brl: 'consolidado' },
    en: { t: 'IR DESK · My Stake', btn: 'IR DESK · PARTNERS', btnMob: 'IR DESK · My Stake', sub: 'Investor Partners Portal', sbx: 'SANDBOX · SIMULATED DATA', per: 'Period', acum: 'Cumulative', cT: 'Total revenue', cMes: 'this month', cAc: 'cumulative', cAn: 'Ad revenue (SaaS)', cCo: 'Platform fees & origination', cPa: 'My stake', cPr: 'Estimated proceeds', bT: 'Revenue, result and proceeds', bBr: 'Platform gross revenue', bLi: 'Net result / EBITDA', bDi: 'Distributable result', bPr: 'Estimated proceeds for your share', st_em_apuracao: 'Under review', st_fechado: 'Closed · awaiting audit', st_auditado: 'Closed and audited by the Founder', ev: 'Monthly evolution', an: 'Ads', co: 'Platform fees', sg: 'Distribution by segment', proprietarios: 'Property owners', corretores: 'Licensed agents', imobiliarias: 'Brokerages', incorporadoras: 'Developers', tk: 'average ticket', rk: 'Ranking by country', pais: 'Country', qtd: 'Paid listings', rAn: 'Ad revenue', rCo: 'Platform fee revenue', tot: 'Total (USD)', pdf: 'Export statement as PDF', nota: 'Estimate: uses provisional parameters “to be validated” and is not a promise of distribution. You only see your own stake.', fechar: 'Close', carregando: 'Loading…', vazio: 'No revenue in this period.', erro: 'Could not load right now.', ext: 'Stake statement', ref: 'Reference rate', brl: 'consolidated' },
    es: { t: 'IR DESK · Mi Participación', btn: 'IR DESK · SOCIOS', btnMob: 'IR DESK · Mi Participación', sub: 'Portal de Socios Inversores', sbx: 'SANDBOX · DATOS SIMULADOS', per: 'Período', acum: 'Acumulado', cT: 'Ingreso total', cMes: 'en el mes', cAc: 'acumulado', cAn: 'Ingresos por anuncios (SaaS)', cCo: 'Tasas de plataforma y originación', cPa: 'Mi participación', cPr: 'Proventos estimados', bT: 'Ingreso, resultado y proventos', bBr: 'Ingreso bruto de la plataforma', bLi: 'Resultado neto / EBITDA', bDi: 'Resultado distribuible', bPr: 'Estimación de proventos de su cuota', st_em_apuracao: 'En cálculo', st_fechado: 'Cerrado · pendiente de auditoría', st_auditado: 'Cerrado y auditado por el Fundador', ev: 'Evolución mensual', an: 'Anuncios', co: 'Tasas de plataforma', sg: 'Distribución por segmento', proprietarios: 'Propietarios', corretores: 'Corredores', imobiliarias: 'Inmobiliarias', incorporadoras: 'Desarrolladoras', tk: 'ticket promedio', rk: 'Ranking por país', pais: 'País', qtd: 'Anuncios pagados', rAn: 'Ingreso anuncios', rCo: 'Ingreso por tasas de plataforma', tot: 'Total (USD)', pdf: 'Exportar extracto en PDF', nota: 'Estimación: usa parámetros provisionales “por validar” y no es promesa de distribución. Usted solo ve su participación.', fechar: 'Cerrar', carregando: 'Cargando…', vazio: 'Sin ingresos en este período.', erro: 'No pude cargar ahora.', ext: 'Extracto de participación', ref: 'Tipo de cambio de referencia', brl: 'consolidado' },
    ar: { t: 'IR DESK · حصتي', btn: 'IR DESK · الشركاء', btnMob: 'IR DESK · حصتي', sub: 'بوابة الشركاء المستثمرين', sbx: 'بيئة تجريبية · بيانات محاكاة', per: 'الفترة', acum: 'التراكمي', cT: 'إجمالي الإيرادات', cMes: 'هذا الشهر', cAc: 'تراكمي', cAn: 'إيرادات الإعلانات (SaaS)', cCo: 'العمولات والاستحواذ', cPa: 'حصتي', cPr: 'العائد التقديري', bT: 'الإيرادات والنتيجة والعوائد', bBr: 'إجمالي إيرادات المنصة', bLi: 'صافي النتيجة / EBITDA', bDi: 'النتيجة القابلة للتوزيع', bPr: 'تقدير عوائد حصتك', st_em_apuracao: 'قيد الاحتساب', st_fechado: 'مُغلق · بانتظار التدقيق', st_auditado: 'مُغلق ومدقَّق من المؤسس', ev: 'التطور الشهري', an: 'الإعلانات', co: 'العمولات', sg: 'التوزيع حسب الشريحة', proprietarios: 'الملاك', corretores: 'الوسطاء', imobiliarias: 'شركات الوساطة', incorporadoras: 'المطورون', tk: 'متوسط القيمة', rk: 'الترتيب حسب الدولة', pais: 'الدولة', qtd: 'إعلانات مدفوعة', rAn: 'إيرادات الإعلانات', rCo: 'إيرادات العمولات', tot: 'الإجمالي (USD)', pdf: 'تصدير الكشف PDF', nota: 'تقدير: يستخدم معاملات مؤقتة «قيد التحقق» وليس وعدًا بالتوزيع. ترى حصتك فقط.', fechar: 'إغلاق', carregando: 'جارٍ التحميل…', vazio: 'لا إيرادات في هذه الفترة.', erro: 'تعذّر التحميل الآن.', ext: 'كشف الحصة', ref: 'سعر الصرف المرجعي', brl: 'موحّد' }
  };
  const T = k => (TX[idioma()] || TX.pt)[k] || TX.pt[k] || k;
  const TFIN = { financeiro: ['IR DESK · FINANCEIRO', 'IR DESK · Fechamento mensal'] };

  // ---------- janela (reaproveita o estilo do EXEC DESK) ----------
  function janela(id, titulo, corpoId) {
    let ov = $(id); if (ov) return ov;
    ov = document.createElement('div'); ov.id = id; ov.className = 'ao-ov'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `<div class="ao-caixa"><div class="ao-topo"><h2 id="${id}T">${esc(titulo)}</h2><button type="button" class="ao-x" aria-label="Fechar" data-ird-x>×</button></div><div class="ao-corpo ir-corpo" id="${corpoId}"></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target.closest('[data-ird-x]')) fecharJan(ov); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) fecharJan(ov); });
    return ov;
  }
  const abrirJan = ov => { ov.hidden = false; document.body.style.overflow = 'hidden'; };
  const fecharJan = ov => { ov.hidden = true; document.body.style.overflow = ''; };

  // ======================= PAINEL DO SÓCIO =======================
  const P = { dados: null, mes: 'acumulado', erro: '' };
  async function carregarSocio() {
    try { P.dados = await req('GET', '/api/irdesk/painel?mes=' + encodeURIComponent(P.mes)); P.erro = ''; }
    catch (e) { P.erro = (e && e.mensagem) || T('erro'); }
    renderSocio();
  }
  const COR = ['#d4af37', '#4ea1ff', '#34c38f', '#c97ad9'];
  function renderSocio() {
    const c = $('irSocioCorpo'); if (!c) return;
    const d = P.dados; const tt = $('irSocioOvT'); if (tt) tt.textContent = T('t');
    if (!d) { c.innerHTML = `<p class="ao-vazio">${esc(P.erro || T('carregando'))}</p>`; return; }
    const cd = d.cartoes, bl = d.bloco, cambio = d.cambio || 5.3;
    const stCls = d.status === 'auditado' ? 'ok' : d.status === 'fechado' ? 'meio' : 'ap';
    const evMax = Math.max(1, ...d.evolucao.map(x => x.anuncios + x.comissoes));
    const segCor = (i) => COR[i % COR.length];
    let acc = 0; const conic = d.segmentos.some(s => s.pct > 0) ? d.segmentos.map((s, i) => { const a = acc; acc += s.pct; return `${segCor(i)} ${a}% ${acc}%`; }).join(', ') : 'rgba(255,255,255,.12) 0 100%';
    c.dir = idioma() === 'ar' ? 'rtl' : 'ltr';
    c.innerHTML = `
      <div class="ir-topo"><div><small>${esc(T('sub'))}</small>${d.sandbox ? `<span class="ir-sbx-tag">${esc(T('sbx'))}</span>` : ''}</div><label class="ir-per"><span>${esc(T('per'))}</span><select id="irPer"><option value="acumulado" ${d.mes === 'acumulado' ? 'selected' : ''}>${esc(T('acum'))}</option>${d.meses.map(m => `<option value="${m}" ${d.mes === m ? 'selected' : ''}>${mesRot(m)}</option>`).join('')}</select></label><span class="ir-st ${stCls}">${esc(T('st_' + d.status))}</span></div>
      <div class="ir-faixa1">
        <div class="ir-card"><small>${esc(T('cT'))}</small><b>${usd(cd.receitaTotalMes)}</b><i>${esc(T('cMes'))}</i><i>${usd(cd.receitaTotalAcumulada)} ${esc(T('cAc'))}</i><i dir="ltr">≈ ${brl(cd.receitaTotalAcumulada * cambio)} ${esc(T('brl'))}</i></div>
        <div class="ir-card"><small>${esc(T('cAn'))}</small><b>${usd(cd.anuncios)}</b></div>
        <div class="ir-card"><small>${esc(T('cCo'))}</small><b>${usd(cd.comissoes)}</b></div>
        <div class="ir-card ir-meu"><small>${esc(T('cPa'))}</small><b>${pct(d.minhaParticipacao.percentual)}</b><i>${esc(T('cPr'))}: <strong>${usd(cd.provento)}</strong></i></div>
      </div>
      <h4 class="ao-h">${esc(T('bT'))}</h4>
      <div class="ir-bloco"><div><small>(a) ${esc(T('bBr'))}</small><b>${usd(bl.bruta)}</b></div><div><small>(b) ${esc(T('bLi'))}</small><b>${usd(bl.resultadoLiquido)}</b></div><div><small>${esc(T('bDi'))}</small><b>${usd(bl.distribuivel)}</b></div><div class="ir-prov"><small>(c) ${esc(T('bPr'))}</small><b>${usd(bl.proventoEstimado)}</b></div></div>
      <div class="ir-faixa2">
        <div class="ir-box"><h4 class="ao-h">${esc(T('ev'))}</h4><div class="ir-evo" role="img" aria-label="${esc(T('ev'))}">${d.evolucao.length ? d.evolucao.map(x => `<div class="ir-col"><div class="ir-pilha" title="${mesRot(x.mes)}"><i class="a" style="height:${Math.round(x.anuncios / evMax * 100)}%"></i><i class="c" style="height:${Math.round(x.comissoes / evMax * 100)}%"></i></div><span>${mesRot(x.mes).slice(0, 5)}</span></div>`).join('') : `<p class="ao-vazio">${esc(T('vazio'))}</p>`}</div><p class="ir-leg"><i class="a"></i>${esc(T('an'))} <i class="c"></i>${esc(T('co'))}</p></div>
        <div class="ir-box"><h4 class="ao-h">${esc(T('sg'))}</h4><div class="ir-seg"><div class="ir-rosca" style="background:conic-gradient(${conic})" role="img" aria-label="${esc(T('sg'))}"><span></span></div><ul>${d.segmentos.map((s, i) => `<li><i style="background:${segCor(i)}"></i><span>${esc(T(s.seg))}</span><b>${s.pct}%</b><small>${esc(T('tk'))}: ${usd(s.ticketMedio)}</small></li>`).join('')}</ul></div></div>
      </div>
      <h4 class="ao-h">${esc(T('rk'))}</h4>
      ${d.paises.length ? `<div class="ir-rank" role="table"><div class="ir-rl ir-rh" role="row"><span>${esc(T('pais'))}</span><span>${esc(T('qtd'))}</span><span>${esc(T('rAn'))}</span><span>${esc(T('rCo'))}</span><span>${esc(T('tot'))}</span></div>${d.paises.map(p => `<div class="ir-rl" role="row"><span>${bandeira(p.codigo)} ${esc(p.pais)}</span><span>${p.anunciosPagos}</span><span>${usd(p.receitaAnuncios)}</span><span>${usd(p.receitaComissoes)}</span><b>${usd(p.total)}</b></div>`).join('')}</div>` : `<p class="ao-vazio">${esc(T('vazio'))}</p>`}
      <p class="ao-param">${esc(T('nota'))}</p>
      <div class="ao-linha"><button type="button" id="irPdf" class="ao-prim">${esc(T('pdf'))}</button><button type="button" data-ird-x>${esc(T('fechar'))}</button></div>`;
    $('irPer').onchange = e => { P.mes = e.target.value; P.dados = null; renderSocio(); carregarSocio(); };
    $('irPdf').onclick = extratoPdf;
  }
  // extrato em PDF: abre a impressão de uma página limpa (o navegador salva como PDF); só os números do próprio sócio
  function extratoPdf() {
    const d = P.dados; if (!d) return;
    const u = (window.WinAPI && WinAPI.usuario) || {}, bl = d.bloco, cd = d.cartoes;
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f);
    const L = (a, b) => `<tr><td>${esc(a)}</td><td style="text-align:right"><b>${esc(b)}</b></td></tr>`;
    f.contentDocument.open();
    f.contentDocument.write(`<!doctype html><html lang="${idioma()}" dir="${idioma() === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${esc(T('ext'))}</title><style>body{font:14px Arial,sans-serif;color:#111;margin:32px}h1{font-size:20px;margin:0 0 4px}h2{font-size:14px;margin:22px 0 6px}table{width:100%;border-collapse:collapse}td{padding:7px 0;border-bottom:1px solid #ddd}.s{display:inline-block;border:1px solid #b36b00;color:#b36b00;padding:3px 8px;font-weight:700;font-size:12px;margin:8px 0}small{color:#555}</style></head><body>
      <h1>WINVESTOR.GLOBAL · ${esc(T('ext'))}</h1><small>${esc(u.nome || '')} · ${esc(d.mes === 'acumulado' ? T('acum') : mesRot(d.mes))} · ${new Date().toLocaleDateString(idioma())}</small><br>
      ${d.sandbox ? `<span class="s">${esc(T('sbx'))}</span><br>` : ''}<span class="s">${esc(T('st_' + d.status))}</span>
      <h2>${esc(T('cPa'))}</h2><table>${L(T('cPa'), pct(d.minhaParticipacao.percentual))}</table>
      <h2>${esc(T('bT'))}</h2><table>${L('(a) ' + T('bBr'), usd(bl.bruta))}${L('(b) ' + T('bLi'), usd(bl.resultadoLiquido))}${L(T('bDi'), usd(bl.distribuivel))}${L('(c) ' + T('bPr'), usd(bl.proventoEstimado))}</table>
      <h2>${esc(T('cT'))}</h2><table>${L(T('cAn'), usd(cd.anuncios))}${L(T('cCo'), usd(cd.comissoes))}</table>
      <p><small>${esc(T('nota'))}</small></p></body></html>`);
    f.contentDocument.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (_) { /* navegador bloqueou */ } setTimeout(() => f.remove(), 4000); }, 300);
  }
  function abrirSocio() {
    const ov = janela('irSocioOv', T('t'), 'irSocioCorpo'); abrirJan(ov);
    P.dados = null; P.mes = 'acumulado'; renderSocio(); carregarSocio();
  }

  // ======================= FINANCEIRO / FUNDADOR (parâmetros, fechamento, contas) =======================
  // papel: 'financeiro' | 'founder'. opts.pedirPin(cb) só no Fundador (PIN executivo).
  function montarAdmin(el, opts) {
    opts = opts || {}; const papel = opts.papel || 'financeiro';
    const ST = { d: null, erro: '', ok: '', senha: null };
    const rota = papel === 'founder' ? '/api/irdesk/admin/estado' : '/api/irdesk/fin/estado';
    const rotulo = { em_apuracao: 'Em apuração', fechado: 'Fechado · aguardando auditoria', auditado: 'Fechado e auditado pelo Fundador' };
    async function carregar() { try { ST.d = await req('GET', rota); ST.erro = ''; } catch (e) { if (e && e.erro === 'pin_necessario' && opts.pedirPin) return opts.pedirPin(carregar); ST.erro = (e && e.mensagem) || 'Não consegui carregar agora.'; } desenhar(); }
    async function acao(m, r, b, msg) {
      try { const x = await req(m, r, b); if (x && x.senhaTemporaria) ST.senha = { senha: x.senhaTemporaria, nome: (x.conta && x.conta.nome) || '' }; ST.d = (x && x.estado) || x; ST.erro = ''; ST.ok = msg || ''; }
      catch (e) { if (e && e.erro === 'pin_necessario' && opts.pedirPin) return opts.pedirPin(() => acao(m, r, b, msg)); ST.erro = (e && e.mensagem) || 'Não consegui agora.'; ST.ok = ''; }
      desenhar();
    }
    function desenhar() {
      const d = ST.d; if (!d) { el.innerHTML = `<p class="ao-vazio">${esc(ST.erro || 'Carregando…')}</p>`; return; }
      const f = papel === 'founder', fin = (id, p) => `/api/irdesk/fin/${id}${p || ''}`;
      let hB = '';
      let h = `<p class="ao-aviso"><b>IR DESK · FASE 2 · ${d.modo === 'sandbox' ? 'SANDBOX · DADOS SIMULADOS' : 'DADOS REAIS'}.</b> Todos os percentuais abaixo são <b>provisórios, “a validar”</b> pelo departamento financeiro/contábil e pela governança. O resultado distribuível é calculado automaticamente: receita bruta − impostos − taxas de meio de pagamento − custos e despesas operacionais − reservas de governança (CACC).</p>`;
      if (ST.erro) h += `<p class="ao-aviso" role="alert">${esc(ST.erro)}</p>`; if (ST.ok) h += `<p class="ao-aviso ao-ok">${esc(ST.ok)}</p>`;
      if (f) {
        h += `<h4 class="ao-h">Feature flag e modo</h4><div class="ir-flag-l"><div><b>Painel dos sócios (IR DESK · SÓCIOS): ${d.flag ? 'LIGADO' : 'DESLIGADO'}</b><small>${d.flag ? 'Sócios cadastrados já conseguem entrar.' : 'Invisível para todos; sócios não conseguem entrar. Ligar só depois do início do faturamento real e da validação final.'}</small></div><button type="button" data-a="flag" class="${d.flag ? '' : 'ao-prim'}">${d.flag ? 'Desligar' : 'Ligar flag'}</button></div>
          <div class="ir-flag-l"><div><b>Dados do painel: ${d.modo === 'sandbox' ? 'SANDBOX (soma simulados e testes)' : 'REAL (só faturamento real)'}</b><small>No modo real, registros simulados e de teste deixam de entrar nas apurações.</small></div><button type="button" data-a="modo">${d.modo === 'sandbox' ? 'Mudar para REAL' : 'Voltar para SANDBOX'}</button></div>`;
        const hAntes = h; h = '';
        h += `<h4 class="ao-h">Contas (sócios e financeiro)</h4><p class="ao-param">Participações somam <b>${pct(d.somaPercentuais)}</b> de 100%. Só você vê a lista completa; cada sócio vê apenas a própria. Contas entram com senha temporária + aplicativo autenticador (2FA).</p>`;
        if (ST.senha) h += `<div class="ao-aviso ao-ok ir-senha" role="status"><b>Senha temporária de ${esc(ST.senha.nome)} (mostrada só agora):</b> <code>${esc(ST.senha.senha)}</code><br><small>Entregue por um canal seguro. Não fica registrada em lugar nenhum. No primeiro acesso, a pessoa cadastra o aplicativo autenticador.</small> <button type="button" data-a="okSenha">Entendi</button></div>`;
        h += `<div class="ir-contas">${d.contas.length ? d.contas.map(c => `<div class="ir-conta ${c.ativo ? '' : 'off'}"><div><b>${esc(c.nome)}</b><small>${esc(c.email)} · ${c.papel === 'investor_partner' ? 'Sócio' : 'Financeiro'} · 2FA ${c.totpAtivo ? 'ativo' : 'pendente'}${c.ativo ? '' : ' · inativa'}</small></div>${c.papel === 'investor_partner' ? `<label class="ir-pc"><span>%</span><input type="number" step="0.01" min="0.01" max="100" value="${c.percentual}" data-pc="${c.id}"></label><button type="button" data-a="pc" data-id="${c.id}">Salvar %</button>` : '<span></span><span></span>'}<button type="button" data-a="senha" data-id="${c.id}">Nova senha</button><button type="button" data-a="ativo" data-id="${c.id}" data-v="${c.ativo ? 0 : 1}">${c.ativo ? 'Desativar' : 'Ativar'}</button></div>`).join('') : '<p class="ao-vazio">Nenhuma conta ainda.</p>'}</div>
          <form class="ir-novo" id="irNovo"><input id="irNome" placeholder="Nome" required maxlength="80"><input id="irEmail" type="email" placeholder="E-mail" required><select id="irPapel"><option value="investor_partner">Sócio investidor</option><option value="financeiro">Financeiro</option></select><input id="irPct" type="number" step="0.01" min="0.01" max="100" placeholder="% (sócio)"><button type="submit" class="ao-prim">Cadastrar conta</button></form>`;
        hB = h; h = hAntes;
      }
      if (!f) h += `<h4 class="ao-h">${f ? '' : '1. '}Parâmetros de dedução <span class="ir-tag">a validar</span></h4><div class="ir-params">${d.parametros.map(p => `<div class="ir-par"><span>${esc(p.nome)}</span><label class="ir-pc"><input type="number" step="0.1" min="0" max="100" value="${p.pct}" data-pp="${p.id}" aria-label="${esc(p.nome)} %"><span>%</span></label><button type="button" data-a="pp" data-id="${p.id}">Salvar</button><button type="button" data-a="pv" data-id="${p.id}" ${p.status === 'validado' ? 'disabled' : ''}>${p.status === 'validado' ? 'Validado' : 'Validar'}</button><em class="${p.status === 'validado' ? 'ok' : 'ap'}">${p.status === 'validado' ? 'validado' : 'a validar'}</em></div>`).join('')}<p class="ao-param">Total de deduções: <b>${pct(d.pctTotal)}</b> da receita bruta (limite 100%). Cada fechamento guarda um retrato dos parâmetros usados.</p></div>`;
      h += `<h4 class="ao-h">${f ? '' : '2. '}Fechamento mensal</h4><div class="ir-meses">${d.meses.map(m => {
        const aberto = m.status === 'em_apuracao';
        return `<div class="ir-mes"><div class="ir-mes-h"><b>${mesRot(m.mes)}</b><span class="ir-st ${m.status === 'auditado' ? 'ok' : m.status === 'fechado' ? 'meio' : 'ap'}">${esc(rotulo[m.status])}</span><small>${m.registros} registro(s)</small></div>
          <div class="ir-mes-n"><div><small>Receita bruta</small><b>${usd(m.bruto)}</b></div><div><small>Resultado líquido / EBITDA</small><b>${usd(m.resultadoLiquido)}</b></div><div><small>Reservas de governança (CACC)</small><b>${usd(m.reservasGovernanca)}</b></div><div><small>Resultado distribuível</small><b>${usd(m.distribuivel)}</b></div></div>
          <div class="ao-linha"><label class="ir-pc"><span>Despesas fixas do mês (US$)</span><input type="number" step="0.01" min="0" value="${m.despesasFixas || 0}" data-df="${m.mes}" ${aberto ? '' : 'disabled'}></label>
          ${aberto ? `<button type="button" data-a="df" data-id="${m.mes}">Salvar despesas</button><button type="button" data-a="fechar" data-id="${m.mes}" class="ao-prim">Fechar mês</button>` : ''}
          ${f && m.status === 'fechado' ? `<button type="button" data-a="auditar" data-id="${m.mes}" class="ao-prim">Auditar (Fundador)</button>` : ''}${f && !aberto ? `<button type="button" data-a="reabrir" data-id="${m.mes}">Reabrir</button>` : ''}</div></div>`;
      }).join('')}</div>`;
      // no IR Admin do Fundador o registro de ações não aparece (continua gravado no servidor); o financeiro mantém o dele
      if (!f) h += `<h4 class="ao-h">${f ? '' : '3. '}Registro de ações</h4>${d.log.length ? `<ul class="ao-log">${d.log.slice(0, 25).map(x => `<li><time>${esc(new Date(x.em).toLocaleString('pt-BR'))}</time> ${esc(x.por)} · ${esc(x.acao)}</li>`).join('')}</ul>` : '<p class="ao-vazio">Sem ações ainda.</p>'}`;
      // no EXEC DESK, o bloco B (Contas) fica no topo da aba IR Admin, logo abaixo dos botões de aba
      const alvo = opts && opts.alvoContas ? $(opts.alvoContas) : null;
      if (alvo) { alvo.innerHTML = hB; el.innerHTML = h; } else el.innerHTML = hB + h;
      const val = q => { const n = el.querySelector(q) || (alvo && alvo.querySelector(q)); return n && n.value; };
      const cliqueAdmin = e => {
        const b = e.target.closest('[data-a]'); if (!b) return; const id = b.dataset.id, a = b.dataset.a;
        if (a === 'flag') acao('POST', '/api/irdesk/admin/config', { flag: !ST.d.flag }, ST.d.flag ? 'Flag desligada.' : 'Flag ligada: sócios cadastrados já podem entrar.');
        else if (a === 'modo') acao('POST', '/api/irdesk/admin/config', { modo: ST.d.modo === 'sandbox' ? 'real' : 'sandbox' }, 'Modo alterado.');
        else if (a === 'okSenha') { ST.senha = null; desenhar(); }
        else if (a === 'pc') acao('PUT', '/api/irdesk/admin/contas/' + id, { percentual: Number(val(`[data-pc="${id}"]`)) }, 'Participação salva.');
        else if (a === 'senha') { if (confirm('Gerar nova senha temporária? A pessoa terá de cadastrar o autenticador de novo.')) acao('POST', '/api/irdesk/admin/contas/' + id + '/senha', null, 'Nova senha gerada.'); }
        else if (a === 'ativo') acao('PUT', '/api/irdesk/admin/contas/' + id, { ativo: b.dataset.v === '1' }, 'Conta atualizada.');
        else if (a === 'pp') acao('PUT', fin('parametros/' + id), { pct: Number(val(`[data-pp="${id}"]`)) }, 'Parâmetro salvo (volta para “a validar”).');
        else if (a === 'pv') acao('POST', fin('parametros/' + id + '/validar'), null, 'Parâmetro validado.');
        else if (a === 'df') acao('PUT', fin('fechamento/' + id), { despesasFixas: Number(val(`[data-df="${id}"]`)) }, 'Despesas salvas.');
        else if (a === 'fechar') { if (confirm('Fechar ' + mesRot(id) + '? Os parâmetros atuais ficam gravados neste mês.')) acao('POST', fin('fechamento/' + id + '/fechar'), null, 'Mês fechado.'); }
        else if (a === 'auditar') acao('POST', fin('fechamento/' + id + '/auditar'), null, 'Mês auditado pelo Fundador.');
        else if (a === 'reabrir') { if (confirm('Reabrir ' + mesRot(id) + '?')) acao('POST', fin('fechamento/' + id + '/reabrir'), null, 'Mês reaberto.'); }
      };
      el.onclick = cliqueAdmin; if (alvo) alvo.onclick = cliqueAdmin;
      const nv = $('irNovo'); if (nv) nv.onsubmit = ev => { ev.preventDefault(); acao('POST', '/api/irdesk/admin/contas', { nome: val('#irNome'), email: val('#irEmail'), papel: val('#irPapel'), percentual: Number(val('#irPct')) || 0 }, 'Conta criada.'); };
    }
    el.innerHTML = '<p class="ao-vazio">Carregando…</p>'; carregar();
    return { recarregar: carregar };
  }
  function abrirFin() {
    const ov = janela('irFinOv', 'IR DESK · FINANCEIRO', 'irFinCorpo'); abrirJan(ov); montarAdmin($('irFinCorpo'), { papel: 'financeiro' });
  }

  // ======================= botões (desktop: topo direito · celular: topo do menu) =======================
  const ICONE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>';
  function criarBotoes() {
    if ($('irBtn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'irBtn'; b.className = 'ao-btn ir-btn'; b.hidden = true; b.addEventListener('click', abrirPorPerfil);
    const us = document.querySelector('.topo .usuario'); if (us) us.insertBefore(b, us.firstChild); else { const acoes = document.querySelector('.topo-acoes'); if (acoes) acoes.insertBefore(b, acoes.firstChild); }
    const m = document.createElement('button'); m.type = 'button'; m.id = 'irBtnMob'; m.className = 'ir-card-mob'; m.hidden = true;
    m.addEventListener('click', () => { const mb = $('btnMenu'); if (mb && mb.getAttribute('aria-expanded') === 'true') mb.click(); abrirPorPerfil(); });
    const nav = $('nav'); if (nav) nav.insertBefore(m, nav.firstChild);
  }
  const abrirPorPerfil = () => { const p = perfil(); if (p === 'investor_partner') abrirSocio(); else if (p === 'financeiro') abrirFin(); };
  function atualizar() {
    const p = perfil(), b = $('irBtn'), m = $('irBtnMob'); if (!b || !m) return;
    const v = p === 'investor_partner' || p === 'financeiro';
    b.hidden = !v; m.hidden = !v;
    if (v) {
      const soc = p === 'investor_partner';
      b.innerHTML = ICONE + '<span>' + esc(soc ? T('btn') : TFIN.financeiro[0]) + '</span>';
      m.innerHTML = ICONE + '<span><b>' + esc(soc ? T('btnMob') : TFIN.financeiro[1]) + '</b><small>' + esc(soc ? T('sub') : 'Parâmetros e fechamento') + '</small></span>';
    } else { ['irSocioOv', 'irFinOv'].forEach(i => { if ($(i) && !$(i).hidden) fecharJan($(i)); }); }
  }
  function iniciar() { criarBotoes(); atualizar(); setInterval(atualizar, 1200); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  window.IRDesk = { abrirSocio, abrirFin, montarAdmin, abrirPorPerfil };
})();

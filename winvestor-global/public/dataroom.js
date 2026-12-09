// =====================================================
// WINVESTOR.GLOBAL — DATA ROOM (acesso em camadas) + PROPOSTA (LOI)
// Ficha pública → login → KYC Nível 2 → NDA do imóvel → documentos, endereço exato, financeiro → LOI
// Depende de: formularios.js, anunciar.js (WinConta / Anunciar.acesso), script.js (WinVitrine)
// =====================================================
(function () {
  const $ = id => document.getElementById(id);
  const F = window.FORMULARIOS;
  const W = () => window.WinVitrine || {};
  const C = () => window.WinConta;
  const idi = () => W().idioma || 'pt';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LOC = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-AE' };
  const data = d => (d ? new Date(d).toLocaleString(LOC[idi()] || 'pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—');

  const UI = {
    pt: { area: 'Data Room · Acesso confidencial', entrarT: 'Acesso restrito', entrarTxt: 'Documentos, endereço exato e números completos ficam no Data Room. Para entrar: conta com qualificação Nível 2 (KYC) e aceite do termo de confidencialidade (NDA) deste imóvel.',
      entrarBtn: 'Entrar ou criar conta', qualBtn: 'Fazer a qualificação (Nível 2)', passo1: 'Conta', passo2: 'Qualificação Nível 2 (KYC)', passo3: 'Termo de confidencialidade (NDA)',
      ndaT: 'Termo de confidencialidade (NDA)', aceito: 'Li e aceito o termo de confidencialidade.', aceitarBtn: 'Aceitar e abrir o Data Room', precisaAceite: 'Marque o aceite para continuar.',
      ndaOk: 'NDA aceito em', docs: 'Documentos', conferido: 'Conferido pelo comitê', naoEnviado: 'Não enviado', auditoria: 'Auditoria do comitê', endereco: 'Endereço exato',
      carac: 'Características', fin: 'Financeiro', cond: 'Condições', sandbox: 'Sandbox · dados simulados para demonstração', loiT: 'Enviar proposta (LOI)',
      loiTxt: 'Carta de intenção não vinculante. O anunciante recebe a proposta e responde pela plataforma.', valor: 'Valor da proposta', moeda: 'Moeda', condicao: 'Condição', validade: 'Validade (dias)', msg: 'Mensagem ao anunciante',
      enviar: 'Enviar proposta', minhas: 'Suas propostas', loi_enviada: 'Enviada', loi_aceita: 'Aceita', loi_recusada: 'Recusada', fechar: 'Fechar', enviada: 'Proposta enviada ao anunciante.', pedido: 'Valor pedido', baixar: 'Ver',
      arquivoDemo: 'Os arquivos serão exibidos quando o cofre de documentos for ativado.' },
    en: { area: 'Data Room · Confidential access', entrarT: 'Restricted access', entrarTxt: 'Documents, exact address and full numbers are in the Data Room. To enter: an account with Level 2 qualification (KYC) and acceptance of this property\'s non-disclosure agreement (NDA).',
      entrarBtn: 'Sign in or create account', qualBtn: 'Complete qualification (Level 2)', passo1: 'Account', passo2: 'Level 2 qualification (KYC)', passo3: 'Non-disclosure agreement (NDA)',
      ndaT: 'Non-disclosure agreement (NDA)', aceito: 'I have read and accept the non-disclosure agreement.', aceitarBtn: 'Accept and open the Data Room', precisaAceite: 'Tick the acceptance box to continue.',
      ndaOk: 'NDA accepted on', docs: 'Documents', conferido: 'Checked by the committee', naoEnviado: 'Not submitted', auditoria: 'Committee audit', endereco: 'Exact address',
      carac: 'Features', fin: 'Financials', cond: 'Terms', sandbox: 'Sandbox · simulated data for demonstration', loiT: 'Send an offer (LOI)',
      loiTxt: 'Non-binding letter of intent. The advertiser receives it and replies through the platform.', valor: 'Offer amount', moeda: 'Currency', condicao: 'Terms', validade: 'Valid for (days)', msg: 'Message to the advertiser',
      enviar: 'Send offer', minhas: 'Your offers', loi_enviada: 'Sent', loi_aceita: 'Accepted', loi_recusada: 'Declined', fechar: 'Close', enviada: 'Offer sent to the advertiser.', pedido: 'Asking price', baixar: 'View',
      arquivoDemo: 'Files will be shown once the document vault is enabled.' },
    es: { area: 'Data Room · Acceso confidencial', entrarT: 'Acceso restringido', entrarTxt: 'Documentos, dirección exacta y números completos están en el Data Room. Para entrar: cuenta con calificación Nivel 2 (KYC) y aceptación del acuerdo de confidencialidad (NDA) de este inmueble.',
      entrarBtn: 'Entrar o crear cuenta', qualBtn: 'Hacer la calificación (Nivel 2)', passo1: 'Cuenta', passo2: 'Calificación Nivel 2 (KYC)', passo3: 'Acuerdo de confidencialidad (NDA)',
      ndaT: 'Acuerdo de confidencialidad (NDA)', aceito: 'He leído y acepto el acuerdo de confidencialidad.', aceitarBtn: 'Aceptar y abrir el Data Room', precisaAceite: 'Marque la aceptación para continuar.',
      ndaOk: 'NDA aceptado el', docs: 'Documentos', conferido: 'Verificado por el comité', naoEnviado: 'No enviado', auditoria: 'Auditoría del comité', endereco: 'Dirección exacta',
      carac: 'Características', fin: 'Financiero', cond: 'Condiciones', sandbox: 'Sandbox · datos simulados para demostración', loiT: 'Enviar propuesta (LOI)',
      loiTxt: 'Carta de intención no vinculante. El anunciante la recibe y responde por la plataforma.', valor: 'Valor de la propuesta', moeda: 'Moneda', condicao: 'Condición', validade: 'Validez (días)', msg: 'Mensaje al anunciante',
      enviar: 'Enviar propuesta', minhas: 'Sus propuestas', loi_enviada: 'Enviada', loi_aceita: 'Aceptada', loi_recusada: 'Rechazada', fechar: 'Cerrar', enviada: 'Propuesta enviada al anunciante.', pedido: 'Precio pedido', baixar: 'Ver',
      arquivoDemo: 'Los archivos se mostrarán cuando se active la bóveda de documentos.' },
    ar: { area: 'غرفة البيانات · وصول سري', entrarT: 'وصول مقيد', entrarTxt: 'المستندات والعنوان الدقيق والأرقام الكاملة في غرفة البيانات. للدخول: حساب بتأهيل المستوى 2 (KYC) وقبول اتفاقية السرية (NDA) لهذا العقار.',
      entrarBtn: 'دخول أو إنشاء حساب', qualBtn: 'إكمال التأهيل (المستوى 2)', passo1: 'الحساب', passo2: 'تأهيل المستوى 2 (KYC)', passo3: 'اتفاقية السرية (NDA)',
      ndaT: 'اتفاقية السرية (NDA)', aceito: 'قرأت وأوافق على اتفاقية السرية.', aceitarBtn: 'موافقة وفتح غرفة البيانات', precisaAceite: 'حدد الموافقة للمتابعة.',
      ndaOk: 'تم قبول الاتفاقية في', docs: 'المستندات', conferido: 'تحققت منه اللجنة', naoEnviado: 'لم يُرسل', auditoria: 'تدقيق اللجنة', endereco: 'العنوان الدقيق',
      carac: 'المواصفات', fin: 'المالية', cond: 'الشروط', sandbox: 'بيئة تجريبية · بيانات محاكاة للعرض', loiT: 'إرسال عرض (LOI)',
      loiTxt: 'خطاب نوايا غير ملزم. يستلمه المعلن ويرد عبر المنصة.', valor: 'قيمة العرض', moeda: 'العملة', condicao: 'الشرط', validade: 'الصلاحية (أيام)', msg: 'رسالة إلى المعلن',
      enviar: 'إرسال العرض', minhas: 'عروضك', loi_enviada: 'مُرسل', loi_aceita: 'مقبول', loi_recusada: 'مرفوض', fechar: 'إغلاق', enviada: 'تم إرسال العرض إلى المعلن.', pedido: 'السعر المطلوب', baixar: 'عرض',
      arquivoDemo: 'ستظهر الملفات عند تفعيل خزنة المستندات.' }
  };
  const u = k => (UI[idi()] || UI.pt)[k] || UI.pt[k] || k;

  // Texto do NDA (versão NDA-WG-v1). Revisão jurídica final com o jurídico da Winvestor.
  const NDA = [
    'As informações deste Data Room (documentos, endereço exato, dados financeiros e do anunciante) são confidenciais e fornecidas exclusivamente para avaliação de uma possível transação.',
    'O investidor se compromete a não divulgar, copiar ou usar as informações para outra finalidade, nem contatar o anunciante fora da plataforma para contornar a intermediação.',
    'O sigilo vale por 24 meses a partir do aceite, inclusive se a negociação não for concluída. Os acessos ficam registrados (data, hora e assinatura digital do aceite).',
    'Tratamento de dados pessoais conforme a LGPD (Lei 13.709/2018). Foro da comarca de São Paulo/SP.'
  ];

  const S = { im: null, dados: null, erro: '', aceite: false, loi: { moeda: 'BRL', condicao: 'À vista', validadeDias: 15 }, ocupado: false };

  async function abrir(im) {
    S.im = im; S.erro = ''; S.aceite = false; S.dados = null;
    S.t0 = Date.now();
    S.loi = { moeda: im.moeda || 'BRL', condicao: 'À vista', validadeDias: 15, valor: '', mensagem: '' };
    const ov = $('drOverlay'); ov.hidden = false;
    requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    await carregar();
  }
  function fechar() {
    if (S.t0 && window.Interesse) { Interesse.sinal('leitura', '', Date.now() - S.t0); S.t0 = 0; }
    const ov = $('drOverlay'); ov.classList.remove('aberto');
    setTimeout(() => { ov.hidden = true; }, 280);
    document.body.style.overflow = '';
  }
  async function carregar() {
    const B = C().backend();
    if (!B.usuario()) { S.dados = null; return render(); }
    try { S.dados = await B.dataroom(S.im.id); } catch (e) { S.dados = null; S.erro = e.status === 401 ? '' : (e.mensagem || ''); }
    render();
  }

  // ---------- telas ----------
  function render() {
    const im = S.im, us = C().backend().usuario();
    $('drArea').textContent = u('area');
    $('drTitulo').textContent = (im.titulo && (im.titulo[idi()] || im.titulo.pt)) || '';
    const corpo = $('drCorpo');
    let h = '';
    const ac = S.dados && S.dados.acesso;
    const a = $('drAcao');
    a.hidden = false; a.disabled = S.ocupado;
    if (!us || !ac || !ac.nivel2) {
      h += `<h3>${esc(u('entrarT'))}</h3><p class="j-txt">${esc(u('entrarTxt'))}</p>${trilha(us ? 1 : 0)}`;
      a.textContent = us ? u('qualBtn') : u('entrarBtn'); a.dataset.acao = 'acesso';
    } else if (!ac.nda) {
      h += trilha(2) + `<h3>${esc(u('ndaT'))}</h3><div class="dr-nda"><p class="dr-nda-v">NDA-WG-v1 · ${esc(im.cidade || '')}</p><ol>${NDA.map(p => `<li>${esc(p)}</li>`).join('')}</ol></div>
        <label class="an-aceite dr-aceite"><input type="checkbox" id="drAceite" ${S.aceite ? 'checked' : ''}><span>${esc(u('aceito'))}</span></label>`;
      a.textContent = u('aceitarBtn'); a.dataset.acao = 'nda';
    } else {
      h += conteudo();
      a.hidden = true;
    }
    if (S.erro) h += `<p class="j-erro an-erro" role="alert">${esc(S.erro)}</p>`;
    corpo.innerHTML = h;
    ligar();
  }

  function trilha(atual) {
    return `<ol class="dr-trilha">${[u('passo1'), u('passo2'), u('passo3')].map((n, i) => `<li class="${i < atual ? 'feito' : i === atual ? 'atual' : ''}"><span>${i < atual ? '✓' : i + 1}</span>${esc(n)}</li>`).join('')}</ol>`;
  }

  const rotuloDe = (lista, id) => { const c = lista.find(x => x.id === id); return c ? c.rotulo + (c.unidade ? ` (${c.unidade})` : '') : id; };
  const valorTxt = (v, moeda) => (Array.isArray(v) ? v.join(', ') : typeof v === 'number' && moeda ? W().moeda(v, moeda) : String(v));

  function conteudo() {
    const c = S.dados.conteudo, ac = S.dados.acesso, im = S.im;
    const g = F.grupoDe(im.subcategoria);
    let h = `<p class="dr-selo"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>${esc(u('ndaOk'))} ${esc(data(ac.ndaEm))}</p>`;
    if (c.simulado) h += `<p class="dr-sandbox">${esc(u('sandbox'))}</p>`;
    // documentos
    h += `<h3>${esc(u('docs'))}</h3><ul class="dr-docs">${c.documentos.map(d => `<li class="${d.status === 'conferido' ? 'ok' : ''}"><span class="dr-doc-ico">${d.status === 'conferido' ? '✓' : '–'}</span><span><b>${esc(d.rotulo)}</b><small>${esc(d.status === 'conferido' ? u('conferido') : u('naoEnviado'))}${d.arquivo ? ' · ' + esc(d.arquivo) : ''}</small></span>${d.status === 'conferido' ? `<button type="button" class="j-link" data-doc>${esc(u('baixar'))}</button>` : ''}</li>`).join('')}</ul>`;
    // auditoria
    h += `<h3 class="an-h3b">${esc(u('auditoria'))}</h3><ul class="dr-check">${c.auditoria.checklist.map(i => `<li class="${i.ok ? 'ok' : ''}">${i.ok ? '✓' : '–'} ${esc(i.rotulo)}</li>`).join('')}</ul>${c.auditoria.em ? `<p class="an-dica">${esc(data(c.auditoria.em))}</p>` : ''}`;
    // endereço exato
    const e = c.endereco;
    h += `<h3 class="an-h3b">${esc(u('endereco'))}</h3><dl class="j-resumo"><div class="larga"><dt>${esc(u('endereco'))}</dt><dd>${esc([e.endereco, e.bairro, e.cidade, e.uf, e.pais].filter(Boolean).join(', '))}${e.cep ? ' · CEP ' + esc(e.cep) : ''}</dd></div>
      <div class="larga"><dt>GPS</dt><dd class="dr-mono">${Number(e.lat).toFixed(6)}, ${Number(e.lng).toFixed(6)}</dd></div></dl>`;
    // US Market: USD e sq ft como principais, com m² e BRL como conversão
    if (c.us) {
      const x = c.us, usd = c.condicoes && c.condicoes.moeda === 'USD', nf = v => Number(v).toLocaleString(idi() === 'pt' ? 'pt-BR' : idi());
      const L = { pt: ['Mercado dos EUA', 'Tipo', 'Área (sq ft)', 'Terreno', 'Condado', 'Lavabos', 'Ano de construção', 'Garagem / vagas', 'HOA / Condomínio', 'Impostos (property taxes / ano)', 'Estratégia'], en: ['US Market', 'Property type', 'Area (sq ft)', 'Lot', 'County', 'Half baths', 'Year built', 'Garage / parking', 'HOA / Condo fee', 'Property taxes / year', 'Strategy'], es: ['Mercado EE. UU.', 'Tipo', 'Área (sq ft)', 'Lote', 'Condado', 'Medios baños', 'Año de construcción', 'Garaje / plazas', 'HOA / Condominio', 'Impuestos (property taxes / año)', 'Estrategia'], ar: ['سوق الولايات المتحدة', 'النوع', 'المساحة (قدم²)', 'القطعة', 'المقاطعة', 'دورات مياه صغيرة', 'سنة البناء', 'المرآب / المواقف', 'رسوم HOA / الاتحاد', 'ضرائب العقار / سنة', 'الاستراتيجية'] }[idi()] || [];
      const R = [[L[1], x.tipo], [L[2], x.sqft ? nf(x.sqft) + ' sq ft ≈ ' + nf(Math.round(x.m2)) + ' m²' : ''], [L[3], x.lotSqft ? nf(x.lotSqft) + ' sq ft' + (x.lotAcres ? ' (' + x.lotAcres + ' acres)' : '') + ' ≈ ' + nf(Math.round(x.lotM2)) + ' m²' : ''], [L[4], x.condado], [L[5], x.meiosBanhos], [L[6], x.ano], [L[7], x.garagem],
        [L[8], x.hoa ? W().moeda(x.hoa, 'USD') + (x.hoaPeriodo ? ' / ' + x.hoaPeriodo.toLowerCase() : '') : ''], [L[9], x.propertyTax ? W().moeda(x.propertyTax, 'USD') : ''], [L[10], x.estrategia.join(', ')]].filter(r => r[1] !== '' && r[1] != null);
      if (R.length) h += `<h3 class="an-h3b">${esc(L[0])}</h3><dl class="j-resumo">${R.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    }
    // características
    const esp = Object.entries(c.caracteristicas || {}).filter(([, v]) => v !== '' && v !== null && !(Array.isArray(v) && !v.length));
    if (esp.length && g) h += `<h3 class="an-h3b">${esc(u('carac'))}</h3><dl class="j-resumo">${esp.map(([k, v]) => `<div><dt>${esc(rotuloDe(F.GRUPOS[g], k))}</dt><dd>${esc(valorTxt(v, ['aluguelAtual', 'diariaMedia', 'noi', 'ebitda'].includes(k) ? (c.condicoes && c.condicoes.moeda) : null))}</dd></div>`).join('')}</dl>`;
    // financeiro
    const fin = Object.entries(c.financeiro || {}).filter(([, v]) => v !== '' && v !== null && v !== undefined);
    if (fin.length) {
      const moedaFin = (c.condicoes && c.condicoes.moeda) || 'BRL';
      h += `<h3 class="an-h3b">${esc(u('fin'))}</h3><dl class="j-resumo">${fin.map(([k, v]) => { const def = F.FINANCEIRO.find(x => x.id === k) || {}; return `<div><dt>${esc(rotuloDe(F.FINANCEIRO, k))}</dt><dd>${esc(def.tipo === 'moeda' ? W().moeda(Number(v), moedaFin) : def.tipo === 'pct' || k === 'yield' ? v + '%' : valorTxt(v))}</dd></div>`; }).join('')}</dl>`;
    }
    // condições
    if (c.condicoes) {
      const k = c.condicoes, linhas = [[u('pedido'), k.valor ? W().moeda(Number(k.valor), k.moeda || 'BRL') : ''], ['IPTU / ITR', k.iptu ? W().moeda(Number(k.iptu), k.moeda || 'BRL') : ''], ['Condomínio', k.condominio ? W().moeda(Number(k.condominio), k.moeda || 'BRL') : ''],
        ['Permuta', k.permuta ? k.permuta + (k.permutaPerfil ? ' — ' + k.permutaPerfil : '') : ''], ['Financiamento', k.financiamento || ''], ['Posse', k.posse || '']].filter(x => x[1]);
      if (linhas.length) h += `<h3 class="an-h3b">${esc(u('cond'))}</h3><dl class="j-resumo">${linhas.map(([r, v]) => `<div><dt>${esc(r)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
    }
    if (c.descricao) h += `<p class="j-txt dr-desc">${esc(c.descricao)}</p>`;
    if (c.fotos && c.fotos.length > 1) h += `<div class="an-fotos dr-fotos">${c.fotos.map(f => `<figure><img src="${esc(f)}" alt=""></figure>`).join('')}</div>`;
    // proposta (LOI)
    const L = S.loi;
    h += `<div class="dr-loi"><h3>${esc(u('loiT'))}</h3><p class="j-txt">${esc(u('loiTxt'))}</p><form class="j-form an-form" id="drLoi" novalidate>
      <div class="an-campo"><span>${esc(u('moeda'))}</span><div class="an-chips">${['BRL', 'USD', 'EUR'].map(m => `<button type="button" data-loimoeda="${m}" class="${L.moeda === m ? 'ativo' : ''}">${m}</button>`).join('')}</div></div>
      <label><span>${esc(u('valor'))}</span><span class="an-moeda"><i>${esc(L.moeda)}</i><input id="drValor" inputmode="numeric" autocomplete="off" value="${L.valor ? Number(L.valor).toLocaleString('pt-BR') : ''}"></span></label>
      <div class="an-campo larga"><span>${esc(u('condicao'))}</span><div class="an-chips">${F.CONDICOES_LOI.map(m => `<button type="button" data-loicond="${esc(m)}" class="${L.condicao === m ? 'ativo' : ''}">${esc(m)}</button>`).join('')}</div></div>
      <label><span>${esc(u('validade'))}</span><input id="drValidade" type="number" min="1" max="90" value="${esc(L.validadeDias)}"></label>
      <label class="larga"><span>${esc(u('msg'))}</span><textarea id="drMsg" rows="3">${esc(L.mensagem || '')}</textarea></label>
      <button type="submit" class="j-acao" ${S.ocupado ? 'disabled' : ''}>${esc(u('enviar'))}</button></form>`;
    if (S.dados.lois && S.dados.lois.length) {
      h += `<p class="an-sub">${esc(u('minhas'))}</p><ul class="an-lois">${S.dados.lois.map(l => `<li><div><b>${esc(W().moeda(l.valor, l.moeda))}</b> · ${esc(l.condicao)} · ${esc(l.validadeDias)}d<br><small>${esc(data(l.em))}</small></div><em class="an-st loi-${l.status}">${esc(u('loi_' + l.status))}</em></li>`).join('')}</ul>`;
    }
    return h + '</div>';
  }

  // ---------- eventos ----------
  function ligar() {
    const corpo = $('drCorpo');
    const ck = $('drAceite'); if (ck) ck.onchange = () => { S.aceite = ck.checked; S.erro = ''; };
    corpo.querySelectorAll('[data-doc]').forEach(b => b.onclick = () => W().toast && W().toast(u('arquivoDemo')));
    corpo.querySelectorAll('[data-loimoeda]').forEach(b => b.onclick = () => { lerLoi(); S.loi.moeda = b.dataset.loimoeda; render(); });
    corpo.querySelectorAll('[data-loicond]').forEach(b => b.onclick = () => { lerLoi(); S.loi.condicao = b.dataset.loicond; render(); });
    const v = $('drValor'); if (v) v.oninput = () => { const d = v.value.replace(/\D/g, ''); v.value = d ? Number(d).toLocaleString('pt-BR') : ''; };
    const f = $('drLoi'); if (f) f.onsubmit = async e => {
      e.preventDefault(); lerLoi(); S.erro = '';
      if (!(Number(S.loi.valor) > 0)) { S.erro = 'Informe o valor da proposta.'; return render(); }
      S.ocupado = true;
      try { await C().backend().loi(S.im.id, S.loi); S.loi.valor = ''; S.loi.mensagem = ''; W().toast && W().toast(u('enviada')); S.dados = await C().backend().dataroom(S.im.id); }
      catch (err) { S.erro = err.mensagem || 'Erro'; }
      S.ocupado = false; render();
      const ul = $('drCorpo').querySelector('.an-lois'); if (ul && ul.scrollIntoView) ul.scrollIntoView({ block: 'center' });
    };
  }
  function lerLoi() {
    const v = $('drValor'), d = $('drValidade'), m = $('drMsg');
    if (v) S.loi.valor = Number(v.value.replace(/\D/g, '')) || '';
    if (d) S.loi.validadeDias = Number(d.value) || 15;
    if (m) S.loi.mensagem = m.value;
  }

  async function acao() {
    const a = $('drAcao').dataset.acao;
    if (a === 'acesso') {
      const im = S.im;
      fechar();
      setTimeout(() => window.Anunciar && Anunciar.acesso(() => abrir(im)), 300);
      return;
    }
    if (a === 'nda') {
      if (!S.aceite) { S.erro = u('precisaAceite'); return render(); }
      S.ocupado = true; render();
      try { await C().backend().nda(S.im.id); S.dados = await C().backend().dataroom(S.im.id); S.erro = ''; }
      catch (e) { S.erro = e.mensagem || 'Erro'; }
      S.ocupado = false; render(); $('drCorpo').scrollTop = 0;
    }
  }

  function iniciar() {
    const ov = $('drOverlay'); if (!ov) return;
    $('drFechar').onclick = fechar;
    $('drFecharRod').onclick = fechar;
    $('drAcao').onclick = acao;
    ov.addEventListener('click', e => { if (e.target === ov) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) fechar(); });
    new MutationObserver(() => { if (!ov.hidden && S.im) { render(); $('drFecharRod').textContent = u('fechar'); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();

  window.DataRoom = { abrir, fechar };
})();

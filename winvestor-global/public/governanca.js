// =====================================================
// WINVESTOR.GLOBAL — PAINEL DE GOVERNANÇA (comitê de auditoria)
// Fila de auditoria → dossiê (anunciante + imóvel + lastro) → checklist do comitê → Aprovar e publicar / Solicitar ajuste
// + propostas (LOI) e termos de confidencialidade (NDA) registrados
// Depende de: formularios.js, taxonomia.js, anunciar.js (WinConta), script.js (WinVitrine)
// =====================================================
(function () {
  const $ = id => document.getElementById(id);
  const F = window.FORMULARIOS, TX = window.TAXONOMIA;
  const W = () => window.WinVitrine || {};
  const C = () => window.WinConta;
  const idi = () => W().idioma || 'pt';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LOC = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-AE' };
  const data = d => (d ? new Date(d).toLocaleString(LOC[idi()] || 'pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—');

  const SOL = {"pt": {"solic": "Solicitações", "sNada": "Nenhuma solicitação por aqui.", "sAlterar": "Pediu alteração", "sRemover": "Pediu remoção", "sAberta": "Aberta", "sAtendida": "Atendida", "sEditar": "Editar anúncio", "sTirar": "Tirar do ar", "sMarcar": "Marcar como atendida", "sNota": "Anotação para o anunciante (opcional)", "sMsg": "Pedido do anunciante", "sTit": "Título", "sDesc": "Descrição", "sValor": "Valor", "sFotos": "Fotos (a primeira é a capa)", "sAddFoto": "+ Adicionar foto", "sSalvar": "Salvar alterações e publicar", "sCancelar": "Cancelar", "sFeito": "Solicitação atendida", "sConf": "Tirar este anúncio do ar? Ele sai da vitrine.", "sAcaoEditar": "Alterado", "sAcaoRetirar": "Tirado do ar", "sAcaoAtendida": "Atendida", "sAplicar": "Aprovar e aplicar", "sMud": "Alterações pedidas", "sAntes": "antes", "sDepois": "depois", "sDevolver": "Devolver sem aplicar", "sAcaoAplicar": "Alterações aplicadas", "sFotosN": "foto(s)", "sConfAp": "Aplicar estas alterações e republicar o anúncio?"}, "en": {"solic": "Requests", "sNada": "No requests here.", "sAlterar": "Requested a change", "sRemover": "Requested removal", "sAberta": "Open", "sAtendida": "Handled", "sEditar": "Edit listing", "sTirar": "Take offline", "sMarcar": "Mark as handled", "sNota": "Note for the advertiser (optional)", "sMsg": "Advertiser request", "sTit": "Title", "sDesc": "Description", "sValor": "Price", "sFotos": "Photos (first is the cover)", "sAddFoto": "+ Add photo", "sSalvar": "Save changes and publish", "sCancelar": "Cancel", "sFeito": "Request handled", "sConf": "Take this listing offline? It leaves the showcase.", "sAcaoEditar": "Changed", "sAcaoRetirar": "Taken offline", "sAcaoAtendida": "Handled", "sAplicar": "Approve and apply", "sMud": "Requested changes", "sAntes": "before", "sDepois": "after", "sDevolver": "Return without applying", "sAcaoAplicar": "Changes applied", "sFotosN": "photo(s)", "sConfAp": "Apply these changes and republish the listing?"}, "es": {"solic": "Solicitudes", "sNada": "No hay solicitudes.", "sAlterar": "Pidió cambio", "sRemover": "Pidió retiro", "sAberta": "Abierta", "sAtendida": "Atendida", "sEditar": "Editar anuncio", "sTirar": "Retirar de la vitrina", "sMarcar": "Marcar como atendida", "sNota": "Nota para el anunciante (opcional)", "sMsg": "Pedido del anunciante", "sTit": "Título", "sDesc": "Descripción", "sValor": "Valor", "sFotos": "Fotos (la primera es la portada)", "sAddFoto": "+ Añadir foto", "sSalvar": "Guardar cambios y publicar", "sCancelar": "Cancelar", "sFeito": "Solicitud atendida", "sConf": "¿Retirar este anuncio? Sale de la vitrina.", "sAcaoEditar": "Modificado", "sAcaoRetirar": "Retirado", "sAcaoAtendida": "Atendida", "sAplicar": "Aprobar y aplicar", "sMud": "Cambios pedidos", "sAntes": "antes", "sDepois": "después", "sDevolver": "Devolver sin aplicar", "sAcaoAplicar": "Cambios aplicados", "sFotosN": "fotos", "sConfAp": "¿Aplicar estos cambios y republicar el anuncio?"}, "ar": {"solic": "الطلبات", "sNada": "لا توجد طلبات.", "sAlterar": "طلب تعديل", "sRemover": "طلب إزالة", "sAberta": "مفتوح", "sAtendida": "تمت معالجته", "sEditar": "تعديل الإعلان", "sTirar": "إزالة من الواجهة", "sMarcar": "وضع علامة تمت المعالجة", "sNota": "ملاحظة للمعلن (اختيارية)", "sMsg": "طلب المعلن", "sTit": "العنوان", "sDesc": "الوصف", "sValor": "السعر", "sFotos": "الصور (الأولى هي الغلاف)", "sAddFoto": "+ إضافة صورة", "sSalvar": "حفظ التعديلات والنشر", "sCancelar": "إلغاء", "sFeito": "تمت معالجة الطلب", "sConf": "إزالة هذا الإعلان من الواجهة؟", "sAcaoEditar": "عُدّل", "sAcaoRetirar": "أُزيل", "sAcaoAtendida": "تمت المعالجة", "sAplicar": "الموافقة والتطبيق", "sMud": "التغييرات المطلوبة", "sAntes": "قبل", "sDepois": "بعد", "sDevolver": "إرجاع دون تطبيق", "sAcaoAplicar": "تم تطبيق التغييرات", "sFotosN": "صور", "sConfAp": "تطبيق هذه التغييرات وإعادة نشر الإعلان؟"}};
  const UI = {
    pt: { ...SOL.pt, area: 'Painel de Governança', titulo: 'Comitê de auditoria', loginT: 'Acesso restrito ao comitê', loginTxt: 'Entre com a conta do comitê de auditoria.', email: 'E-mail', senha: 'Senha', entrar: 'Entrar',
      demoBtn: 'Entrar como comitê (demonstração)', demoTxt: 'Na demonstração, o comitê audita os anúncios criados neste navegador.', sair: 'Sair do comitê', fechar: 'Fechar',
      demandas: 'Demandas', corredor: 'Corredor em expansão', mora: 'mora em', fx_ate1: 'até 1 mi', fx_1a5: '1 a 5 mi', fx_5a20: '5 a 20 mi', fx_20mais: 'acima de 20 mi', ob_renda: 'Objetivo: renda', ob_valorizacao: 'Objetivo: valorização', ob_moradia: 'Objetivo: moradia', fila: 'Fila de auditoria', ajustes: 'Em ajuste', publicados: 'Publicados', propostas: 'Propostas (LOI)', ndas: 'NDAs', vazio: 'Nada por aqui.', abrir: 'Auditar', voltar: '← Voltar à fila',
      enviado: 'Enviado em', anunciante: 'Anunciante', imovel: 'Imóvel', carac: 'Características', fin: 'Financeiro', lastro: 'Lastro documental', marcado: 'Informado pelo anunciante', naoMarcado: 'Não informado',
      checklist: 'Checklist do comitê', nota: 'Parecer / orientação ao anunciante', aprovar: 'Aprovar e publicar', ajuste: 'Solicitar ajuste', precisaTudo: 'Para aprovar, confira todos os itens do checklist.',
      precisaNota: 'Escreva o que o anunciante precisa ajustar.', aprovado: 'Anúncio aprovado: apto para ativação. Será publicado como Validado quando o anunciante ativar o plano.', ajustado: 'Ajuste solicitado ao anunciante.', semKyc: 'Anunciante sem Nível 2 — não pode ser aprovado.',
      nivel: 'Nível', investidor: 'Investidor', valor: 'Valor', condicao: 'Condição', status: 'Status', aceiteEm: 'Aceite', parecerAnterior: 'Parecer anterior', faltam: 'Campos obrigatórios em aberto',
      st_rascunho: 'Rascunho', st_em_auditoria: 'Em auditoria', st_ajuste_solicitado: 'Ajuste documental necessário', st_apto_ativacao: 'Apto para ativação', st_publicado: 'Publicado', st_concluido: 'Concluído', loi_enviada: 'Enviada', loi_aceita: 'Aceita', loi_recusada: 'Recusada' },
    en: { ...SOL.en, area: 'Governance Panel', titulo: 'Audit committee', loginT: 'Committee-only access', loginTxt: 'Sign in with the audit committee account.', email: 'E-mail', senha: 'Password', entrar: 'Sign in',
      demoBtn: 'Enter as committee (demo)', demoTxt: 'In the demo, the committee audits listings created in this browser.', sair: 'Leave committee', fechar: 'Close',
      demandas: 'Demands', corredor: 'Expansion corridor', mora: 'lives in', fx_ate1: 'up to 1M', fx_1a5: '1 to 5M', fx_5a20: '5 to 20M', fx_20mais: 'over 20M', ob_renda: 'Goal: income', ob_valorizacao: 'Goal: appreciation', ob_moradia: 'Goal: home', fila: 'Audit queue', ajustes: 'Changes requested', publicados: 'Published', propostas: 'Offers (LOI)', ndas: 'NDAs', vazio: 'Nothing here.', abrir: 'Audit', voltar: '← Back to queue',
      enviado: 'Submitted on', anunciante: 'Advertiser', imovel: 'Property', carac: 'Features', fin: 'Financials', lastro: 'Title documents', marcado: 'Provided by advertiser', naoMarcado: 'Not provided',
      checklist: 'Committee checklist', nota: 'Opinion / guidance to the advertiser', aprovar: 'Approve and publish', ajuste: 'Request changes', precisaTudo: 'To approve, check every checklist item.',
      precisaNota: 'Write what the advertiser needs to fix.', aprovado: 'Listing approved: ready to activate. It will be published as Validated once the advertiser activates the plan.', ajustado: 'Changes requested from the advertiser.', semKyc: 'Advertiser without Level 2 — cannot be approved.',
      nivel: 'Level', investidor: 'Investor', valor: 'Amount', condicao: 'Terms', status: 'Status', aceiteEm: 'Accepted', parecerAnterior: 'Previous opinion', faltam: 'Required fields missing',
      st_rascunho: 'Draft', st_em_auditoria: 'In audit', st_ajuste_solicitado: 'Document adjustment required', st_apto_ativacao: 'Ready to activate', st_publicado: 'Published', st_concluido: 'Closed', loi_enviada: 'Sent', loi_aceita: 'Accepted', loi_recusada: 'Declined' },
    es: { ...SOL.es, area: 'Panel de Gobernanza', titulo: 'Comité de auditoría', loginT: 'Acceso exclusivo del comité', loginTxt: 'Entre con la cuenta del comité de auditoría.', email: 'Correo', senha: 'Contraseña', entrar: 'Entrar',
      demoBtn: 'Entrar como comité (demostración)', demoTxt: 'En la demostración, el comité audita los anuncios creados en este navegador.', sair: 'Salir del comité', fechar: 'Cerrar',
      demandas: 'Demandas', corredor: 'Corredor en expansión', mora: 'vive en', fx_ate1: 'hasta 1 M', fx_1a5: '1 a 5 M', fx_5a20: '5 a 20 M', fx_20mais: 'más de 20 M', ob_renda: 'Objetivo: renta', ob_valorizacao: 'Objetivo: valorización', ob_moradia: 'Objetivo: vivienda', fila: 'Cola de auditoría', ajustes: 'En ajuste', publicados: 'Publicados', propostas: 'Propuestas (LOI)', ndas: 'NDAs', vazio: 'Nada por aquí.', abrir: 'Auditar', voltar: '← Volver a la cola',
      enviado: 'Enviado el', anunciante: 'Anunciante', imovel: 'Inmueble', carac: 'Características', fin: 'Financiero', lastro: 'Respaldo documental', marcado: 'Informado por el anunciante', naoMarcado: 'No informado',
      checklist: 'Checklist del comité', nota: 'Dictamen / orientación al anunciante', aprovar: 'Aprobar y publicar', ajuste: 'Solicitar ajuste', precisaTudo: 'Para aprobar, verifique todos los ítems.',
      precisaNota: 'Escriba lo que el anunciante debe ajustar.', aprovado: 'Anuncio aprobado: apto para activación. Se publicará como Validado cuando el anunciante active el plan.', ajustado: 'Ajuste solicitado al anunciante.', semKyc: 'Anunciante sin Nivel 2 — no puede aprobarse.',
      nivel: 'Nivel', investidor: 'Inversor', valor: 'Valor', condicao: 'Condición', status: 'Estado', aceiteEm: 'Aceptado', parecerAnterior: 'Dictamen anterior', faltam: 'Campos obligatorios pendientes',
      st_rascunho: 'Borrador', st_em_auditoria: 'En auditoría', st_ajuste_solicitado: 'Ajuste documental necesario', st_apto_ativacao: 'Apto para activación', st_publicado: 'Publicado', st_concluido: 'Concluido', loi_enviada: 'Enviada', loi_aceita: 'Aceptada', loi_recusada: 'Rechazada' },
    ar: { ...SOL.ar, area: 'لوحة الحوكمة', titulo: 'لجنة التدقيق', loginT: 'وصول مخصص للجنة', loginTxt: 'ادخل بحساب لجنة التدقيق.', email: 'البريد الإلكتروني', senha: 'كلمة المرور', entrar: 'دخول',
      demoBtn: 'الدخول كلجنة (عرض تجريبي)', demoTxt: 'في العرض التجريبي، تدقق اللجنة الإعلانات المنشأة في هذا المتصفح.', sair: 'الخروج من اللجنة', fechar: 'إغلاق',
      demandas: 'الطلبات', corredor: 'ممر قيد التوسع', mora: 'يقيم في', fx_ate1: 'حتى مليون', fx_1a5: '1 إلى 5 ملايين', fx_5a20: '5 إلى 20 مليونًا', fx_20mais: 'أكثر من 20 مليونًا', ob_renda: 'الهدف: دخل', ob_valorizacao: 'الهدف: ارتفاع القيمة', ob_moradia: 'الهدف: سكن', fila: 'قائمة التدقيق', ajustes: 'قيد التعديل', publicados: 'منشورة', propostas: 'العروض (LOI)', ndas: 'اتفاقيات السرية', vazio: 'لا يوجد شيء هنا.', abrir: 'تدقيق', voltar: '→ العودة إلى القائمة',
      enviado: 'أُرسل في', anunciante: 'المعلن', imovel: 'العقار', carac: 'المواصفات', fin: 'المالية', lastro: 'المستندات', marcado: 'قدّمه المعلن', naoMarcado: 'غير مقدّم',
      checklist: 'قائمة تحقق اللجنة', nota: 'الرأي / توجيه المعلن', aprovar: 'موافقة ونشر', ajuste: 'طلب تعديل', precisaTudo: 'للموافقة، تحقق من جميع البنود.',
      precisaNota: 'اكتب ما يجب على المعلن تعديله.', aprovado: 'تمت الموافقة على الإعلان ونشره كـ "موثّق".', ajustado: 'تم طلب التعديل من المعلن.', semKyc: 'المعلن بلا المستوى 2 — لا يمكن الموافقة.',
      nivel: 'المستوى', investidor: 'المستثمر', valor: 'القيمة', condicao: 'الشرط', status: 'الحالة', aceiteEm: 'القبول', parecerAnterior: 'الرأي السابق', faltam: 'حقول إلزامية ناقصة',
      st_rascunho: 'مسودة', st_em_auditoria: 'قيد التدقيق', st_ajuste_solicitado: 'مطلوب تعديل المستندات', st_apto_ativacao: 'جاهز للتفعيل', st_publicado: 'منشور', st_concluido: 'مكتمل', loi_enviada: 'مُرسل', loi_aceita: 'مقبول', loi_recusada: 'مرفوض' }
  };
  const INT_ABA = {"pt": "Interesse", "en": "Interest", "es": "Interés", "ar": "الاهتمام"};
  Object.keys(INT_ABA).forEach(l => { if (UI[l]) UI[l].interesse = INT_ABA[l]; });
  const PARC_ABA = {"pt": "Leads B2B2C & Family Offices", "en": "B2B2C & Family Office leads", "es": "Leads B2B2C y Family Offices", "ar": "عملاء B2B2C والمكاتب العائلية"};
  Object.keys(PARC_ABA).forEach(l => { if (UI[l]) UI[l].parceiros = PARC_ABA[l]; });
  const u = k => (UI[idi()] || UI.pt)[k] || UI.pt[k] || k;
  const nomeTx = o => (TX && o ? TX.nome(o, idi()) : '');
  const ABAS = [['fila', 'em_auditoria'], ['ajustes', 'ajuste_solicitado'], ['publicados', 'apto_ativacao,publicado,concluido'], ['propostas'], ['ndas'], ['demandas'], ['solic'], ['interesse'], ['parceiros']];

  const S = { aba: 'fila', lista: [], resumo: null, dossie: null, check: {}, nota: '', erro: '', ocupado: false, login: {} };
  const G = () => C().backend().comite;

  async function abrir() {
    const ov = $('govOverlay'); ov.hidden = false;
    requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    S.dossie = null; S.erro = '';
    await carregar();
  }
  function fechar() {
    window.__apAdmin = false;
    const ov = $('govOverlay'); ov.classList.remove('aberto');
    setTimeout(() => { ov.hidden = true; }, 280);
    document.body.style.overflow = '';
  }
  async function carregar() {
    if (!G().logado()) return render();
    try {
      S.resumo = await G().resumo();
      const aba = ABAS.find(a => a[0] === S.aba);
      S.lista = S.aba === 'interesse' ? [] : S.aba === 'parceiros' ? await G().parceiros() : S.aba === 'propostas' ? await G().lois() : S.aba === 'ndas' ? await G().ndas() : S.aba === 'demandas' ? await G().demandas() : S.aba === 'solic' ? await G().solicitacoes() : await G().anuncios(aba[1]);
    } catch (e) { S.erro = e.mensagem || 'Erro'; if (e.status === 401 || e.status === 403) G().sair(); }
    render();
  }

  // ---------- telas ----------
  function render() {
    $('govArea').textContent = u('area');
    $('govTitulo').textContent = u('titulo');
    const logado = G().logado();
    if ($('govAdmin')) $('govAdmin').hidden = true;   // EXEC DESK · IA é só do Fundador (PDF): o comitê não vê o acesso
    $('govSair').hidden = !logado; $('govSair').textContent = u('sair');
    $('govFecharRod').textContent = u('fechar');
    const abas = $('govAbas');
    abas.hidden = !logado || !!S.dossie;
    if (logado) {
      const r = S.resumo || { anuncios: {} }, n = r.anuncios || {};
      const cont = { fila: n.em_auditoria || 0, ajustes: n.ajuste_solicitado || 0, publicados: (n.apto_ativacao || 0) + (n.publicado || 0) + (n.concluido || 0), propostas: r.lois || 0, ndas: r.ndas || 0, demandas: r.demandas || 0, solic: r.solicitacoes || 0, interesse: window.Interesse ? Interesse.total() : 0, parceiros: r.parceiros || 0 };
      abas.innerHTML = ABAS.map(([k]) => `<button type="button" role="tab" data-aba="${k}" class="${S.aba === k ? 'ativo' : ''}" aria-selected="${S.aba === k}">${esc(u(k))} <i>${cont[k]}</i></button>`).join('');
    }
    const corpo = $('govCorpo');
    corpo.innerHTML = (!logado ? htmlLogin() : S.dossie ? htmlDossie() : htmlLista()) + (S.erro ? `<p class="j-erro an-erro" role="alert">${esc(S.erro)}</p>` : '');
    ligar();
  }

  function htmlLogin() {
    if (!C().online()) return `<h3>${esc(u('loginT'))}</h3><p class="j-txt">${esc(u('demoTxt'))}</p><button type="button" class="j-acao" data-g="demo">${esc(u('demoBtn'))}</button>`;
    return `<h3>${esc(u('loginT'))}</h3><p class="j-txt">${esc(u('loginTxt'))}</p><form class="j-form an-form" id="govLogin" novalidate>
      <label><span>${esc(u('email'))}</span><input id="govEmail" type="email" autocomplete="username" value="${esc(S.login.email || '')}"></label>
      <label><span>${esc(u('senha'))}</span><input id="govSenha" type="password" autocomplete="current-password"></label>
      <button type="submit" class="j-acao">${esc(u('entrar'))}</button></form>`;
  }

  const stBadge = st => `<em class="an-st st-${st}">${esc(u('st_' + st))}</em>`;
  function htmlLista() {
    if (S.aba === 'interesse') return window.Interesse ? Interesse.painel(idi()) : '';
    if (S.aba === 'parceiros') return window.ParceirosPainel ? ParceirosPainel.html(S.lista, idi(), S) : '';
    if (!S.lista.length) return `<p class="j-txt">${esc(u('vazio'))}</p>`;
    if (S.aba === 'propostas') {
      return `<ul class="an-lista">${S.lista.map(l => `<li class="an-item"><div class="an-item-topo"><span class="an-cod">LOI #${l.id} · ${esc(data(l.em))}</span><em class="an-st loi-${l.status}">${esc(u('loi_' + l.status))}</em></div>
        <b class="an-item-t">${esc(W().moeda(l.valor, l.moeda))} · ${esc(l.condicao)}</b>
        <span class="an-item-s">${esc(l.imovel.titulo || '')}${l.imovel.cidade ? ' · ' + esc(l.imovel.cidade) : ''}</span>
        <span class="an-item-s">${esc(u('investidor'))}: ${esc(l.investidor.nome || '')} · ${esc(l.investidor.email || '')}</span>${l.mensagem ? `<p class="an-dica">“${esc(l.mensagem)}”</p>` : ''}</li>`).join('')}</ul>`;
    }
    if (S.aba === 'demandas') {
      const DM = window.DEMANDA, nomeP = id => (DM ? DM.nomePais(id, idi()) : id);
      return `<ul class="an-lista">${S.lista.map(d => `<li class="an-item"><div class="an-item-topo"><span class="an-cod">#${esc(d.id)} · ${esc(data(d.criadoEm))}</span>${d.corredor ? `<em class="an-st md-corr">${esc(u('corredor'))}</em>` : ''}</div>
        <b class="an-item-t">${esc(nomeP(d.destino))} · ${esc(W().t ? W().t(d.tipo) : d.tipo)} · ${esc(d.moeda)} ${esc(u('fx_' + d.faixa))}</b>
        <span class="an-item-s">${esc(d.nome || '—')} · ${esc(d.contato)}${d.origem ? ' · ' + esc(u('mora')) + ' ' + esc(nomeP(d.origem)) : ''}</span>
        ${d.objetivo ? `<span class="an-item-s">${esc(u('ob_' + d.objetivo))}</span>` : ''}</li>`).join('')}</ul>`;
    }
    if (S.aba === 'solic') {
      const mo = (v, m) => (W().moeda ? W().moeda(Number(v), m || 'BRL') : v);
      return `<ul class="an-lista">${S.lista.map(x => {
        const ab = x.status === 'aberta', an = x.anunciante || {}, ad = x.anuncio || {};
        return `<li class="an-item"><div class="an-item-topo"><span class="an-cod">${esc(x.codigo || '')} · ${esc(data(x.criadaEm))}</span><em class="an-st ${ab ? 'st-em_auditoria' : 'st-concluido'}">${esc(u(ab ? 'sAberta' : 'sAtendida'))}</em></div>
        <b class="an-item-t">${esc(u(x.tipo === 'remover' ? 'sRemover' : 'sAlterar'))} · ${esc(ad.titulo || '—')}</b>
        <span class="an-item-s">${ad.cidade ? esc(ad.cidade) : ''}${Number(ad.valor) ? ' · ' + esc(mo(ad.valor, ad.moeda)) : ''}</span>
        <span class="an-item-s">${esc(u('anunciante'))}: ${esc(an.nome || '—')} · ${esc(an.email || '')}${an.telefone ? ' · ' + esc(an.telefone) : ''}</span>
        ${(x.mudancas || []).length ? `<p class="an-sub">${esc(u('sMud'))}</p><ul class="an-difs">${x.mudancas.map(c => `<li><b>${esc(c.rotulo)}</b><span class="an-dif-a">${esc(u('sAntes'))}: ${esc(fmtMud(c.campo, c.antes, ad.moeda))}</span><span class="an-dif-d">${esc(u('sDepois'))}: ${esc(fmtMud(c.campo, c.depois, ad.moeda))}</span>${c.campo === 'fotos' ? `<span class="an-dif-f">${(c.depois || []).map(f => `<img src="${esc(f)}" alt="">`).join('')}</span>` : ''}</li>`).join('')}</ul>` : ''}
        ${x.mudancas && x.mudancas.length && x.mensagem === 'Alteração pelo formulário' ? '' : `<p class="an-dica"><b>${esc(u('sMsg'))}:</b> “${esc(x.mensagem)}”</p>`}
        ${ab ? `<label class="larga"><span>${esc(u('sNota'))}</span><textarea rows="2" data-snota="${x.id}" maxlength="600">${esc((S.snota || {})[x.id] || '')}</textarea></label>
          <div class="an-item-acoes">${(x.mudancas || []).length ? `<button type="button" class="j-nav principal" data-sacao="aplicar" data-sid="${x.id}">${esc(u('sAplicar'))}</button>` : `<button type="button" class="j-nav principal" data-sedit="${x.id}" data-aid="${esc(ad.id)}">${esc(u('sEditar'))}</button>`}<button type="button" class="j-nav" data-sacao="retirar" data-sid="${x.id}">${esc(u('sTirar'))}</button><button type="button" class="j-nav" data-sacao="atendida" data-sid="${x.id}">${esc(u((x.mudancas || []).length ? 'sDevolver' : 'sMarcar'))}</button></div>`
          : `<p class="an-dica">${esc(u({ editar: 'sAcaoEditar', aplicar: 'sAcaoAplicar', retirar: 'sAcaoRetirar' }[x.acao] || 'sAcaoAtendida'))} · ${esc(data(x.atendidaEm))}${x.resposta ? ' — ' + esc(x.resposta) : ''}</p>`}
        ${S.edit && S.edit.sid === x.id ? htmlEdicao() : ''}</li>`; }).join('')}</ul>`;
    }
    if (S.aba === 'ndas') {
      return `<ul class="an-lista">${S.lista.map(n => `<li class="an-item"><div class="an-item-topo"><span class="an-cod">${esc(n.versao)} · ${esc(data(n.em))}</span></div>
        <b class="an-item-t">${esc(n.investidor.nome || '')}</b><span class="an-item-s">${esc(n.investidor.email || '')}</span>
        <span class="an-item-s">${esc(n.imovel.titulo || '')}${n.imovel.cidade ? ' · ' + esc(n.imovel.cidade) : ''}</span><code class="gov-hash">${esc(n.hash || '')}</code></li>`).join('')}</ul>`;
    }
    return `<ul class="an-lista">${S.lista.map(a => {
      const cam = TX.caminho(a.subcategoria);
      return `<li class="an-item"><div class="an-item-topo"><span class="an-cod">${esc(a.codigo)}${a.enviadoEm ? ' · ' + esc(u('enviado')) + ' ' + esc(data(a.enviadoEm)) : ''}</span>${stBadge(a.status)}</div>
        <b class="an-item-t">${esc(a.titulo || '—')}</b>
        <span class="an-item-s">${cam ? esc(nomeTx(cam.subcategoria)) : ''}${a.cidade ? ' · ' + esc(a.cidade) : ''}${Number(a.valor) ? ' · ' + esc(W().moeda(Number(a.valor), a.moeda || 'BRL')) : ''}</span>
        <span class="an-item-s">${esc(u('anunciante'))}: ${esc((a.anunciante && a.anunciante.nome) || '—')} · ${esc(u('nivel'))} ${(a.anunciante && a.anunciante.nivel) || 1}</span>
        <div class="an-barra"><span>Completude</span><i><b style="width:${a.completude}%"></b></i><em>${a.completude}%</em></div>
        ${a.nota && a.status === 'ajuste_solicitado' ? `<p class="an-nota">${esc(a.nota)}</p>` : ''}
        <div class="an-item-acoes"><button type="button" class="j-nav ${a.status === 'em_auditoria' ? 'principal' : ''}" data-dossie="${a.id}">${esc(a.status === 'em_auditoria' ? u('abrir') : u('imovel'))}</button></div></li>`;
    }).join('')}</ul>`;
  }

  function dl(linhas) { const l = linhas.filter(x => x[1] !== undefined && x[1] !== null && x[1] !== '' && !(Array.isArray(x[1]) && !x[1].length)); return l.length ? `<dl class="j-resumo">${l.map(([r, v, larga]) => `<div class="${larga ? 'larga' : ''}"><dt>${esc(r)}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : v)}</dd></div>`).join('')}</dl>` : ''; }

  function htmlDossie() {
    const a = S.dossie.anuncio, d = a.dados, an = a.anunciante || {}, q = an.qualificacao || {};
    const cam = TX.caminho(d.subcategoria), g = F.grupoDe(d.subcategoria), moedaD = d.moeda || 'BRL';
    const emAuditoria = a.status === 'em_auditoria';
    const fmt = (c, v) => (c && c.tipo === 'moeda' ? W().moeda(Number(v), moedaD) : c && c.tipo === 'pct' ? v + '%' : Array.isArray(v) ? v.join(', ') : String(v) + (c && c.unidade ? ' ' + c.unidade : ''));
    let h = `<p><button type="button" class="j-link" data-g="voltar">${esc(u('voltar'))}</button></p>
      <div class="an-item-topo gov-topo"><span class="an-cod">${esc(a.codigo)}</span>${stBadge(a.status)}</div>
      <h3>${esc(d.titulo || '—')}</h3><p class="an-item-s">${cam ? esc(nomeTx(TX.frente(d.frente)) + ' › ' + nomeTx(cam.categoria) + ' › ' + nomeTx(cam.grupo) + ' › ' + nomeTx(cam.subcategoria)) : ''}</p>
      <div class="an-barra"><span>Completude</span><i><b style="width:${a.completude}%"></b></i><em>${a.completude}%</em></div>`;
    if (a.faltam && a.faltam.faltamObrig.length) h += `<p class="an-nota">${esc(u('faltam'))}: ${esc(a.faltam.faltamObrig.map(f => f.rotulo).join(', '))}</p>`;
    if (a.auditoria && a.auditoria.nota) h += `<p class="an-nota"><b>${esc(u('parecerAnterior'))}:</b> ${esc(a.auditoria.nota)}</p>`;
    // anunciante
    h += `<p class="an-sub">${esc(u('anunciante'))}</p>` + dl([['Nome', an.nome], ['E-mail', an.email], ['Tipo', an.tipoPessoa === 'pj' ? 'Pessoa jurídica' : 'Pessoa física'], [u('nivel'), String(an.nivel || 1) + (an.nivel >= 2 ? ' ✓' : ' — pendente')],
      ['Perfis', (an.perfis || []).join(', ')], [an.tipoPessoa === 'pj' ? 'CNPJ' : 'CPF', q.documento], ['Razão social', q.razaoSocial], ['Representante', q.representante], ['Beneficiários finais', q.beneficiarios, true],
      ['Cidade', [q.cidade, q.uf].filter(Boolean).join(' / ')], ['CRECI', q.creci], ['PEP', q.pep], ['Origem dos recursos', q.origemRecursos]]);
    // perfil do anúncio (contratos separados) e mandato do proprietário
    const nomeP = { proprietario: 'Proprietário', corretor: 'Corretor de imóveis', imobiliaria: 'Imobiliária', incorporador: 'Incorporadora', empreendedor: 'Empreendedor / projeto' };
    h += `<p class="an-sub">Perfil e contrato</p>` + dl([['Anunciar como', nomeP[d.perfilAnuncio] || '— não informado'], ['Modalidade', F.ehEmpreendedor(d) ? ((F.MODALIDADES.find(m => m.id === d.modalidade) || {}).rotulo || '— não informada') : ''],
      ['Proprietário na matrícula', F.intermediado(d) ? d.donoMatricula || '—' : ''], ['Assina o mandato', F.intermediado(d) ? d.donoMandato || '—' : ''],
      ['Conferência do mandato', F.intermediado(d) ? (F.nomesConferem(d.donoMatricula, d.donoMandato) ? '✓ Nomes conferem' : '✗ Nomes não conferem') : '']]);
    const ac = a.contratoAceite;
    h += ac ? dl([['Contrato aceito', `${ac.versao} · ${new Date(ac.em).toLocaleString('pt-BR')}`], ['IP do aceite', ac.ip], ['Usuário', ac.usuarioEmail || ac.usuarioId], ['Hash (SHA-256)', ac.hash, true]])
      : `<p class="an-nota">Contrato ainda não aceito pelo anunciante.</p>`;
    // imóvel
    h += `<p class="an-sub">${esc(u('imovel'))}</p>` + dl([['Endereço', [d.endereco, d.bairro, d.cidade, d.uf, d.pais].filter(Boolean).join(', '), true], ['CEP', d.cep], ['GPS', d.lat !== undefined && d.lat !== '' ? `${Number(d.lat).toFixed(5)}, ${Number(d.lng).toFixed(5)} · ${d.pino || ''}` : ''],
      ['Valor pedido', d.valor ? W().moeda(Number(d.valor), moedaD) : ''], ['IPTU / ITR', d.iptu ? W().moeda(Number(d.iptu), moedaD) : ''], ['Condomínio', d.condominio ? W().moeda(Number(d.condominio), moedaD) : ''],
      ['Estágio de obra', nomeTx(TX.status(d.situacao))], ['Mobiliário', nomeTx(TX.mobiliario(d.mobiliario))], ['Posse', d.posse], ['Permuta', d.permuta], ['Financiamento', d.financiamento], ['Descrição', d.descricao, true]]);
    if (g) h += `<p class="an-sub">${esc(u('carac'))}</p>` + dl(F.GRUPOS[g].map(c => [c.rotulo, (d.esp || {})[c.id] !== undefined && (d.esp || {})[c.id] !== '' ? fmt(c, d.esp[c.id]) : '']));
    if (d.frente === 'investimento') h += `<p class="an-sub">${esc(u('fin'))}</p>` + dl(F.FINANCEIRO.map(c => [c.rotulo, (d.fin || {})[c.id] !== undefined && (d.fin || {})[c.id] !== '' ? fmt(c, d.fin[c.id]) : '']));
    // lastro
    h += `<p class="an-sub">${esc(u('lastro'))}</p><ul class="dr-docs">${F.LASTRO.filter(c => !c.quando || c.quando(d)).map(c => { const v = (d.lastro || {})[c.id]; return `<li class="${v ? 'ok' : ''}"><span class="dr-doc-ico">${v ? '✓' : '–'}</span><span><b>${esc(c.rotulo)}${c.obrig ? ' *' : ''}</b><small>${esc(v ? u('marcado') : u('naoMarcado'))}${v && v.arquivo ? ' · ' + esc(v.arquivo) : ''}</small></span></li>`; }).join('')}</ul>`;
    if ((d.fotos || []).length) h += `<div class="an-fotos dr-fotos">${d.fotos.map(f => `<figure><img src="${esc(f)}" alt=""></figure>`).join('')}</div>`;
    if (d.video) h += `<p class="an-dica">Vídeo: ${esc(d.video)}</p>`;
    // decisão
    if (emAuditoria) {
      const kycOk = (an.nivel || 1) >= 2;
      h += `<div class="gov-decisao"><h3>${esc(u('checklist'))}</h3><ul class="gov-check">${S.dossie.checklist.map(i => {
        const bloq = i.id === 'kyc' && !kycOk;
        return `<li><label class="an-ck"><input type="checkbox" data-ck="${i.id}" ${S.check[i.id] ? 'checked' : ''} ${bloq ? 'disabled' : ''}><span>${esc(i.rotulo)}${bloq ? ` <small class="gov-alerta">${esc(u('semKyc'))}</small>` : ''}</span></label></li>`;
      }).join('')}</ul>
        <label class="gov-nota"><span>${esc(u('nota'))}</span><textarea id="govNota" rows="3">${esc(S.nota)}</textarea></label>
        <div class="an-item-acoes"><button type="button" class="j-nav" data-g="ajuste" ${S.ocupado ? 'disabled' : ''}>${esc(u('ajuste'))}</button><button type="button" class="j-acao verde" data-g="aprovar" ${S.ocupado ? 'disabled' : ''}>${esc(u('aprovar'))}</button></div></div>`;
    } else if (a.auditoria && a.auditoria.checklist) {
      h += `<p class="an-sub">${esc(u('checklist'))} · ${esc(data(a.auditoria.em))}</p><ul class="dr-check">${S.dossie.checklist.map(i => `<li class="${a.auditoria.checklist[i.id] ? 'ok' : ''}">${a.auditoria.checklist[i.id] ? '✓' : '–'} ${esc(i.rotulo)}</li>`).join('')}</ul>`;
    }
    return h;
  }

  function fmtMud(k, v, moeda) {
    if (k === 'fotos') return (v || []).length + ' ' + u('sFotosN');
    if (v === '' || v === undefined || v === null) return '—';
    if (['valor', 'iptu', 'condominio'].includes(k) && Number(v) && W().moeda) return W().moeda(Number(v), moeda || 'BRL');
    return typeof v === 'object' ? JSON.stringify(v) : String(v);
  }
  function htmlEdicao() {
    const e = S.edit;
    return `<form class="an-solic" id="govEdicao" novalidate>
      <label class="larga"><span>${esc(u('sTit'))}</span><input id="geTit" value="${esc(e.titulo)}" maxlength="140"></label>
      <label class="larga"><span>${esc(u('sDesc'))}</span><textarea id="geDesc" rows="5">${esc(e.descricao)}</textarea></label>
      <label><span>${esc(u('sValor'))} (${esc(e.moeda || 'BRL')})</span><input id="geVal" type="number" inputmode="decimal" min="0" value="${esc(e.valor)}"></label>
      <p class="an-sub larga">${esc(u('sFotos'))}</p>
      <div class="an-fotos">${e.fotos.map((f, i) => `<figure>${i === 0 ? '<em>★</em>' : ''}<img src="${esc(f)}" alt=""><button type="button" data-gefoto="${i}" aria-label="×">×</button></figure>`).join('')}
        ${e.fotos.length < 6 ? `<label class="an-addfoto"><input type="file" id="geFotos" accept="image/*" multiple><span>${esc(u('sAddFoto'))}</span></label>` : ''}</div>
      <div class="an-item-acoes"><button type="submit" class="j-nav principal">${esc(u('sSalvar'))}</button><button type="button" class="j-nav" data-gecancel>${esc(u('sCancelar'))}</button></div></form>`;
  }
  const comprimir = file => new Promise((ok, no) => {
    const fr = new FileReader(); fr.onerror = no;
    fr.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => {
      const k = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.82)); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  });

  // ---------- eventos ----------
  function ligar() {
    const corpo = $('govCorpo');
    $('govAbas').querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { S.aba = b.dataset.aba; S.erro = ''; carregar(); });
    if (window.ParceirosPainel && ParceirosPainel.ligar) ParceirosPainel.ligar(corpo, idi(), carregar);
    corpo.querySelectorAll('[data-pfiltro]').forEach(b => b.onclick = () => { S.pfiltro = b.dataset.pfiltro; render(); });
    corpo.querySelectorAll('[data-dossie]').forEach(b => b.onclick = () => abrirDossie(Number(b.dataset.dossie)));
    corpo.querySelectorAll('[data-ck]').forEach(c => c.onchange = () => { S.check[c.dataset.ck] = c.checked; S.erro = ''; });
    const nota = $('govNota'); if (nota) nota.oninput = () => { S.nota = nota.value; };
    S.snota = S.snota || {};
    corpo.querySelectorAll('[data-snota]').forEach(t => t.oninput = () => { S.snota[t.dataset.snota] = t.value; });
    corpo.querySelectorAll('[data-sacao]').forEach(b => b.onclick = async () => {
      const sid = Number(b.dataset.sid), ac = b.dataset.sacao;
      if (ac === 'retirar' && !confirm(u('sConf'))) return;
      if (ac === 'aplicar' && !confirm(u('sConfAp'))) return;
      try { await G().atender(sid, ac, (S.snota[sid] || '').trim()); W().toast && W().toast(u('sFeito')); S.erro = ''; S.edit = null; } catch (e) { S.erro = e.mensagem || 'Erro'; }
      carregar();
    });
    corpo.querySelectorAll('[data-sedit]').forEach(b => b.onclick = async () => {
      const sid = Number(b.dataset.sedit);
      if (S.edit && S.edit.sid === sid) { S.edit = null; return render(); }
      try { const d = (await G().dossie(Number(b.dataset.aid))).anuncio.dados;
        S.edit = { sid, titulo: typeof d.titulo === 'string' ? d.titulo : ((d.titulo || {}).pt || ''), descricao: d.descricao || '', valor: d.valor || '', moeda: d.moeda, fotos: (d.fotos || []).slice() }; S.erro = '';
      } catch (e) { S.erro = e.mensagem || 'Erro'; }
      render();
    });
    const fe = $('govEdicao');
    if (fe) {
      const ler = () => { S.edit.titulo = $('geTit').value; S.edit.descricao = $('geDesc').value; S.edit.valor = $('geVal').value; };
      fe.querySelectorAll('[data-gefoto]').forEach(b => b.onclick = () => { ler(); S.edit.fotos.splice(Number(b.dataset.gefoto), 1); render(); });
      const gf = $('geFotos'); if (gf) gf.onchange = async () => { ler(); for (const f of [...gf.files].slice(0, 6 - S.edit.fotos.length)) { try { S.edit.fotos.push(await comprimir(f)); } catch (_) { /* ignora */ } } render(); };
      fe.querySelector('[data-gecancel]').onclick = () => { S.edit = null; render(); };
      fe.onsubmit = async ev => {
        ev.preventDefault(); ler(); const e = S.edit, sid = e.sid;
        try { await G().atender(sid, 'editar', (S.snota[sid] || '').trim(), { titulo: e.titulo, descricao: e.descricao, valor: e.valor, fotos: e.fotos }); W().toast && W().toast(u('sFeito')); S.erro = ''; S.edit = null; } catch (er) { S.erro = er.mensagem || 'Erro'; }
        carregar();
      };
    }
    corpo.querySelectorAll('[data-g]').forEach(b => b.onclick = () => acao(b.dataset.g));
    const f = $('govLogin'); if (f) f.onsubmit = async e => {
      e.preventDefault(); S.login.email = $('govEmail').value.trim();
      try { await G().entrar(S.login.email, $('govSenha').value); S.erro = ''; } catch (err) { S.erro = err.mensagem || 'Erro'; }
      if (window.__apAdmin) window.__apAdmin = false;   // veio de ADMIN / PARCERIAS: depois da senha, vai direto à Originação IA
      carregar();
    };
  }

  async function abrirDossie(id) {
    try { S.dossie = await G().dossie(id); } catch (e) { S.erro = e.mensagem || 'Erro'; return render(); }
    S.check = {}; S.nota = ''; S.erro = '';
    render(); $('govCorpo').scrollTop = 0;
  }

  async function acao(nome) {
    if (nome === 'demo') { await G().entrar(); S.erro = ''; return carregar(); }
    if (nome === 'voltar') { S.dossie = null; S.erro = ''; return carregar(); }
    const id = S.dossie && S.dossie.anuncio.id;
    if (nome === 'aprovar') {
      if (!F.checklistCompleto(S.check)) { S.erro = u('precisaTudo'); return render(); }
      S.ocupado = true; render();
      try { await G().aprovar(id, S.check, S.nota); W().toast && W().toast(u('aprovado')); S.dossie = null; S.erro = ''; } catch (e) { S.erro = e.mensagem || 'Erro'; }
      S.ocupado = false; return carregar();
    }
    if (nome === 'ajuste') {
      if (!S.nota || S.nota.trim().length < 5) { S.erro = u('precisaNota'); render(); const n = $('govNota'); if (n) n.focus(); return; }
      S.ocupado = true; render();
      try { await G().ajuste(id, S.nota, S.check); W().toast && W().toast(u('ajustado')); S.dossie = null; S.erro = ''; } catch (e) { S.erro = e.mensagem || 'Erro'; }
      S.ocupado = false; return carregar();
    }
  }

  function iniciar() {
    const ov = $('govOverlay'); if (!ov) return;
    $('govFechar').onclick = fechar; $('govFecharRod').onclick = fechar;
    if ($('govAdmin')) $('govAdmin').onclick = () => { fechar(); if (window.AdminOrigem) AdminOrigem.abrir(); };
    $('govSair').onclick = () => { G().sair(); S.dossie = null; S.resumo = null; render(); };
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) fechar(); });
    document.querySelectorAll('[data-governanca]').forEach(b => b.addEventListener('click', abrir));
    new MutationObserver(() => { if (!ov.hidden) render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();

  window.Governanca = { abrir, fechar };
})();

// =====================================================
// WINVESTOR.GLOBAL — ÁREA JURÍDICA (rodapé) + renderização dos contratos
// Guia do Desenvolvedor, item 3.1: textos integrais dos contratos disponíveis para consulta pública.
// Também usada pelo passo Revisão do ANUNCIAR (contrato do perfil + Quadro Resumo).
// =====================================================
(function () {
  const $ = id => document.getElementById(id);
  const CT = () => window.CONTRATOS;
  const idi = () => (window.WinVitrine && WinVitrine.idioma) || 'pt';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UI = {
    pt: { area: 'Área jurídica', titulo: 'Contratos e políticas', anunciantes: 'Contrato de Anunciantes', empreendedores: 'Contrato de Empreendedores', privacidade: 'Política de Privacidade',
      versao: 'Versão', oficial: '', quadroT: 'Quadro Resumo', quadroPub: 'O Quadro Resumo é preenchido automaticamente com os dados do seu cadastro (KYC) e do anúncio na hora do aceite.',
      privT: 'Política de Privacidade em revisão', privTxt: 'A nova Política de Privacidade da Winvestor.Global (LGPD — Lei nº 13.709/2018) está em revisão pelo jurídico e será publicada aqui. Enquanto isso, seus dados seguem protegidos: documentos ficam no cofre de verificação e só são liberados no Data Room, sob NDA.', fechar: 'Fechar' },
    en: { area: 'Legal', titulo: 'Contracts and policies', anunciantes: 'Advertiser Agreement', empreendedores: 'Entrepreneur Agreement', privacidade: 'Privacy Policy',
      versao: 'Version', oficial: 'The official version is in Portuguese.', quadroT: 'Summary Table', quadroPub: 'The Summary Table is filled in automatically with your sign-up (KYC) and listing data at the moment of acceptance.',
      privT: 'Privacy Policy under review', privTxt: 'The new Winvestor.Global Privacy Policy (LGPD — Law 13,709/2018) is being reviewed by our legal team and will be published here. Meanwhile your data stays protected: documents stay in the verification vault and are only released in the Data Room under NDA.', fechar: 'Close' },
    es: { area: 'Área jurídica', titulo: 'Contratos y políticas', anunciantes: 'Contrato de Anunciantes', empreendedores: 'Contrato de Emprendedores', privacidade: 'Política de Privacidad',
      versao: 'Versión', oficial: 'La versión oficial está en portugués.', quadroT: 'Cuadro Resumen', quadroPub: 'El Cuadro Resumen se completa automáticamente con los datos de su registro (KYC) y del anuncio en el momento de la aceptación.',
      privT: 'Política de Privacidad en revisión', privTxt: 'La nueva Política de Privacidad de Winvestor.Global (LGPD — Ley 13.709/2018) está en revisión por el equipo jurídico y se publicará aquí. Mientras tanto, sus datos siguen protegidos: los documentos quedan en la bóveda de verificación y solo se liberan en el Data Room, bajo NDA.', fechar: 'Cerrar' },
    ar: { area: 'الشؤون القانونية', titulo: 'العقود والسياسات', anunciantes: 'عقد المعلنين', empreendedores: 'عقد روّاد الأعمال', privacidade: 'سياسة الخصوصية',
      versao: 'الإصدار', oficial: 'النسخة الرسمية باللغة البرتغالية.', quadroT: 'جدول الملخص', quadroPub: 'يُملأ جدول الملخص تلقائيًا ببيانات تسجيلك (KYC) والإعلان لحظة القبول.',
      privT: 'سياسة الخصوصية قيد المراجعة', privTxt: 'سياسة الخصوصية الجديدة لـ Winvestor.Global (قانون LGPD رقم 13.709/2018) قيد المراجعة القانونية وستُنشر هنا. وفي الأثناء تبقى بياناتك محمية: المستندات في خزنة التحقق ولا تُتاح إلا في غرفة البيانات بموجب اتفاقية سرية.', fechar: 'إغلاق' }
  };
  const u = k => (UI[idi()] || UI.pt)[k] || UI.pt[k];

  // contrato completo em HTML. quadro: linhas [[campo, valor]] (opcional; sem ele mostra os campos do modelo)
  function html(tipo, quadro) {
    const C = CT(); if (!C) return '';
    const T = C.TEXTOS[tipo];
    const q = quadro || C.quadro({}, { dados: { perfilAnuncio: tipo === 'empreendedores' ? 'empreendedor' : '' } }).map(([k]) => [k, '[preenchido automaticamente no aceite]']);
    let h = `<article class="ct-doc" lang="pt"><p class="ct-ver">${esc(u('versao'))} ${esc(C.VERSOES[tipo])}${u('oficial') ? ' · ' + esc(u('oficial')) : ''}</p>
      <h3 class="ct-tit">${esc(T.titulo)}</h3><p class="ct-sub">${esc(T.subtitulo)}</p><p class="ct-pre">${esc(T.preambulo)}</p>`;
    T.clausulas.forEach(c => {
      h += `<h4>${esc(c.t)}</h4>` + c.p.map(p => `<p>${esc(p)}</p>`).join('');
      if (c.quadro) h += `<div class="ct-quadro"><b>${esc(u('quadroT'))}</b><dl>${q.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${quadro ? '' : `<small>${esc(u('quadroPub'))}</small>`}</div>`;
      if (c.tabela) h += `<div class="ct-tabela">${c.tabela.map(r => `<div><b>${esc(r[0])}</b><p>${esc(r[1])}</p><small>${esc(r[2])}</small></div>`).join('')}</div>`;
    });
    return h + `<p class="ct-aceite">☐ ${esc(T.aceite)}</p></article>`;
  }

  let aba = 'anunciantes', focoAntes = null;
  function render() {
    $('jrArea').textContent = u('area'); $('jrTitulo').textContent = u('titulo'); $('jrFecharRod').textContent = u('fechar');
    $('jrAbas').innerHTML = ['anunciantes', 'empreendedores', 'privacidade'].map(k => `<button type="button" role="tab" data-jr="${k}" class="${aba === k ? 'ativo' : ''}" aria-selected="${aba === k}">${esc(u(k))}</button>`).join('');
    $('jrAbas').querySelectorAll('[data-jr]').forEach(b => b.onclick = () => { aba = b.dataset.jr; render(); $('jrCorpo').scrollTop = 0; });
    $('jrCorpo').innerHTML = aba === 'privacidade' ? `<div class="ct-priv"><h3>${esc(u('privT'))}</h3><p>${esc(u('privTxt'))}</p></div>` : html(aba);
  }
  function abrir(qual) {
    focoAntes = document.activeElement; aba = qual || 'anunciantes';
    const ov = $('jrOverlay'); ov.hidden = false; requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden'; render();
    setTimeout(() => $('jrFechar') && $('jrFechar').focus(), 60);
  }
  function fechar() {
    const ov = $('jrOverlay'); ov.classList.remove('aberto'); setTimeout(() => { ov.hidden = true; }, 280);
    document.body.style.overflow = ''; if (focoAntes && focoAntes.focus) focoAntes.focus();
  }
  function iniciar() {
    const ov = $('jrOverlay'); if (!ov) return;
    $('jrFechar').onclick = fechar; $('jrFecharRod').onclick = fechar;
    ov.addEventListener('click', e => { if (e.target === ov) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) fechar(); });
    document.addEventListener('click', e => { const b = e.target.closest('[data-juridico]'); if (b) { e.preventDefault(); abrir(b.dataset.juridico); } });
  }
  window.Juridico = { abrir, fechar, html };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

/* Ecossistema 360° — linhas do tempo (diretoria 29/12): Comprador/Investidor e Vendedor/Anunciante.
   5 etapas, sem 6ª etapa (o pagamento é estado do painel do anunciante, não etapa). Só adiciona uma seção. */
(function () {
  'use strict';
  const T = {
    pt: {
      abas: ['Compradores & Investidores', 'Vendedores & Anunciantes'], aria: 'Perfil da linha do tempo', etapa: 'Etapa',
      c: { sel: 'Perfil Compradores & Investidores', tit: 'Da Tese à Escrituração Global', sub: 'Uma jornada institucional, automatizada e auditada de ponta a ponta.', nota: 'Integrado ao Ecossistema 360° para auditoria em tempo real.',
        e: [['Perfil & Match Inteligente', 'Defina país, tipologia, moeda e ticket. Nossa IA cruza sua tese com ativos validados.', 'IA Preditiva'],
            ['Curadoria & Pré-Validação', 'Acesso a ativos públicos e off-market com checagem prévia de matrícula e ônus.', 'APIs Cartórios / ONR'],
            ['Data Room & Sigilo (NDA)', 'Assinatura digital de confidencialidade para liberar coordenadas, certidões e laudos.', 'KYC / AML + Cofre Digital'],
            ['Estruturação & Negociação', 'Intermediação técnica, simulação cambial e enquadramento jurídico/bancário.', 'Compliance Bancário'],
            ['Fechamento & Governança', 'Liquidação segura, registro imobiliário e rastreabilidade contratual.', 'Smart Contracts / Blockchain']] },
      v: { sel: 'Perfil Vendedores & Anunciantes', tit: 'Da Origem à Liquidez Global', sub: 'Para proprietários, incorporadoras e family offices, integrada ao Ecossistema 360°.', nota: 'Integrado ao Ecossistema 360° para auditoria em tempo real.',
        e: [['Submissão & Dossiê', 'Envio estruturado do ativo, tipologia, moeda-alvo e dados técnicos em ambiente seguro. Gatilho opcional de taxa de submissão / pré-análise.', 'Cofre Documental'],
            ['Auditoria & Validação', 'Conferência de matrícula, ônus, regularidade registral e enquadramento institucional. Gatilho principal de taxa de auditoria / due diligence.', 'APIs Cartórios / ONR'],
            ['Exposição & Sigilo (NDA)', 'Publicação com raio aproximado no mapa e liberação do Data Room apenas após KYC e NDA. Checkout / ativação do plano de publicação.', 'KYC / AML + Raio Pré-NDA'],
            ['Match & Estruturação', 'Conexão qualificada com investidores internacionais, simulação cambial e termos da operação.', 'Demanda Global IA'],
            ['Escrituração & Liquidez', 'Fechamento assistido, registro da transferência e rastreabilidade contratual até a liquidação.', 'Smart Contracts / Escrow']] }
    },
    en: {
      abas: ['Buyers & Investors', 'Sellers & Advertisers'], aria: 'Timeline profile', etapa: 'Step',
      c: { sel: 'Buyers & Investors profile', tit: 'From Thesis to Global Closing', sub: 'An institutional, automated journey, audited end to end.', nota: 'Integrated with the 360° Ecosystem for real-time auditing.',
        e: [['Profile & Smart Match', 'Set country, property type, currency and ticket. Our AI matches your thesis with validated assets.', 'Predictive AI'],
            ['Curation & Pre-Validation', 'Access to public and off-market assets with a prior check of title and encumbrances.', 'Registry APIs / ONR'],
            ['Data Room & Confidentiality (NDA)', 'Digital confidentiality signature to release coordinates, certificates and reports.', 'KYC / AML + Digital Vault'],
            ['Structuring & Negotiation', 'Technical intermediation, currency simulation and legal/banking framework.', 'Banking Compliance'],
            ['Closing & Governance', 'Secure settlement, property registration and contractual traceability.', 'Smart Contracts / Blockchain']] },
      v: { sel: 'Sellers & Advertisers profile', tit: 'From Origin to Global Liquidity', sub: 'For owners, developers and family offices, integrated with the 360° Ecosystem.', nota: 'Integrated with the 360° Ecosystem for real-time auditing.',
        e: [['Submission & Dossier', 'Structured submission of the asset, property type, target currency and technical data in a secure environment. Optional submission / pre-analysis fee trigger.', 'Document Vault'],
            ['Audit & Validation', 'Check of title, encumbrances, registry regularity and institutional fit. Main audit / due diligence fee trigger.', 'Registry APIs / ONR'],
            ['Exposure & Confidentiality (NDA)', 'Publication with an approximate radius on the map; Data Room released only after KYC and NDA. Checkout / activation of the listing plan.', 'KYC / AML + Pre-NDA Radius'],
            ['Match & Structuring', 'Qualified connection with international investors, currency simulation and deal terms.', 'Global Demand AI'],
            ['Closing & Liquidity', 'Assisted closing, transfer registration and contractual traceability through settlement.', 'Smart Contracts / Escrow']] }
    },
    es: {
      abas: ['Compradores e Inversores', 'Vendedores y Anunciantes'], aria: 'Perfil de la línea de tiempo', etapa: 'Etapa',
      c: { sel: 'Perfil Compradores e Inversores', tit: 'De la Tesis a la Escrituración Global', sub: 'Un recorrido institucional, automatizado y auditado de punta a punta.', nota: 'Integrado al Ecosistema 360° para auditoría en tiempo real.',
        e: [['Perfil y Match Inteligente', 'Defina país, tipología, moneda y ticket. Nuestra IA cruza su tesis con activos validados.', 'IA Predictiva'],
            ['Curaduría y Pre-Validación', 'Acceso a activos públicos y off-market con verificación previa de matrícula y gravámenes.', 'APIs Registros / ONR'],
            ['Data Room y Confidencialidad (NDA)', 'Firma digital de confidencialidad para liberar coordenadas, certificados e informes.', 'KYC / AML + Bóveda Digital'],
            ['Estructuración y Negociación', 'Intermediación técnica, simulación cambiaria y encuadre jurídico/bancario.', 'Compliance Bancario'],
            ['Cierre y Gobernanza', 'Liquidación segura, registro inmobiliario y trazabilidad contractual.', 'Smart Contracts / Blockchain']] },
      v: { sel: 'Perfil Vendedores y Anunciantes', tit: 'Del Origen a la Liquidez Global', sub: 'Para propietarios, desarrolladoras y family offices, integrada al Ecosistema 360°.', nota: 'Integrado al Ecosistema 360° para auditoría en tiempo real.',
        e: [['Envío y Dossier', 'Envío estructurado del activo, tipología, moneda objetivo y datos técnicos en un entorno seguro. Disparador opcional de tasa de envío / preanálisis.', 'Bóveda Documental'],
            ['Auditoría y Validación', 'Verificación de matrícula, gravámenes, regularidad registral y encuadre institucional. Disparador principal de tasa de auditoría / due diligence.', 'APIs Registros / ONR'],
            ['Exposición y Confidencialidad (NDA)', 'Publicación con radio aproximado en el mapa y liberación del Data Room solo tras KYC y NDA. Checkout / activación del plan de publicación.', 'KYC / AML + Radio Pre-NDA'],
            ['Match y Estructuración', 'Conexión calificada con inversores internacionales, simulación cambiaria y términos de la operación.', 'Demanda Global IA'],
            ['Escrituración y Liquidez', 'Cierre asistido, registro de la transferencia y trazabilidad contractual hasta la liquidación.', 'Smart Contracts / Escrow']] }
    },
    ar: {
      abas: ['المشترون والمستثمرون', 'البائعون والمعلنون'], aria: 'ملف الخط الزمني', etapa: 'المرحلة',
      c: { sel: 'ملف المشترين والمستثمرين', tit: 'من الفكرة الاستثمارية إلى التوثيق العالمي', sub: 'رحلة مؤسسية مؤتمتة ومدققة من البداية إلى النهاية.', nota: 'متكامل مع منظومة 360° للتدقيق في الوقت الفعلي.',
        e: [['الملف والمطابقة الذكية', 'حدّد الدولة ونوع العقار والعملة وحجم الاستثمار. يطابق ذكاؤنا فكرتك مع أصول موثّقة.', 'ذكاء تنبؤي'],
            ['الانتقاء والتحقق المسبق', 'وصول إلى أصول عامة وخارج السوق مع فحص مسبق للملكية والرهون.', 'واجهات السجلات / ONR'],
            ['غرفة البيانات والسرية (NDA)', 'توقيع رقمي لاتفاقية السرية لإتاحة الإحداثيات والشهادات والتقارير.', 'KYC / AML + خزنة رقمية'],
            ['الهيكلة والتفاوض', 'وساطة فنية ومحاكاة العملات والإطار القانوني والمصرفي.', 'امتثال مصرفي'],
            ['الإغلاق والحوكمة', 'تسوية آمنة وتسجيل عقاري وتتبّع تعاقدي.', 'عقود ذكية / بلوكتشين']] },
      v: { sel: 'ملف البائعين والمعلنين', tit: 'من المصدر إلى السيولة العالمية', sub: 'للملّاك والمطوّرين والمكاتب العائلية، ومتكاملة مع منظومة 360°.', nota: 'متكامل مع منظومة 360° للتدقيق في الوقت الفعلي.',
        e: [['التقديم والملف', 'إرسال منظم للأصل ونوعه والعملة المستهدفة والبيانات الفنية في بيئة آمنة. رسوم تقديم / تحليل أولي اختيارية.', 'خزنة المستندات'],
            ['التدقيق والتحقق', 'فحص الملكية والرهون وسلامة التسجيل والملاءمة المؤسسية. المحفّز الرئيسي لرسوم التدقيق / العناية الواجبة.', 'واجهات السجلات / ONR'],
            ['العرض والسرية (NDA)', 'نشر بنطاق تقريبي على الخريطة، وإتاحة غرفة البيانات بعد KYC وNDA فقط. الدفع / تفعيل خطة النشر.', 'KYC / AML + نطاق ما قبل NDA'],
            ['المطابقة والهيكلة', 'ربط مؤهَّل بمستثمرين دوليين ومحاكاة العملات وشروط الصفقة.', 'ذكاء الطلب العالمي'],
            ['التوثيق والسيولة', 'إغلاق بمساعدة وتسجيل النقل وتتبّع تعاقدي حتى التسوية.', 'عقود ذكية / ضمان (Escrow)']] }
    }
  };
  let modo = 'c';
  const idioma = () => { const l = (document.documentElement.lang || 'pt').slice(0, 2).toLowerCase(); return T[l] ? l : 'pt'; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function desenhar() {
    const el = document.getElementById('linhaTempo'); if (!el) return;
    const L = T[idioma()], D = L[modo];
    el.innerHTML = `
      <div class="lt-abas" role="tablist" aria-label="${esc(L.aria)}">
        <button type="button" role="tab" class="lt-aba${modo === 'c' ? ' ativa' : ''}" data-lt="c" aria-selected="${modo === 'c'}">${esc(L.abas[0])}</button>
        <button type="button" role="tab" class="lt-aba${modo === 'v' ? ' ativa' : ''}" data-lt="v" aria-selected="${modo === 'v'}">${esc(L.abas[1])}</button>
      </div>
      <div class="lt-cab"><span class="lt-sel">WINVESTOR.GLOBAL · ${esc(D.sel)}</span><h3>${esc(D.tit)}</h3><p>${esc(D.sub)}</p></div>
      <ol class="lt-etapas">${D.e.map((x, i) => `
        <li class="lt-etapa"><span class="lt-num" aria-label="${esc(L.etapa)} ${i + 1}">0${i + 1}</span>
          <div class="lt-cartao"><h4>${esc(x[0])}</h4><p>${esc(x[1])}</p><span class="lt-selo">${esc(x[2])}</span></div></li>`).join('')}
      </ol>
      <p class="lt-nota"><i></i>${esc(D.nota)}</p>`;
    el.querySelectorAll('[data-lt]').forEach(b => b.addEventListener('click', () => definir(b.dataset.lt)));
  }
  function definir(m) { if (m === modo) return; modo = m; desenhar(); }
  // padrão: Comprador/Investidor; vira Vendedor ao entrar por ANUNCIAR · com Demanda Global (ou Mapear Demanda); volta a Comprador ao entrar por Comprar/Investir
  document.addEventListener('click', e => {
    if (e.target.closest('[data-demo="anunciar"], [data-demo="mapear"]')) definir('v');
    else if (e.target.closest('[data-modo], [data-abrir]')) definir('c');
  }, true);
  new MutationObserver(desenhar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', desenhar); else desenhar();
})();

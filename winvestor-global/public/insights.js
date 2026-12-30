// =====================================================
// WINVESTOR.GLOBAL — INSIGHTS (Research & Insights) · briefing da diretoria, 22/12
// Item de menu "INSIGHTS" (depois de PARCERIAS) e no rodapé. A página tem 3 blocos:
//  1) Macro Snapshot (dólar do topo + Selic, CDI e IPCA do Banco Central — complementa o dólar e o ticker, sem duplicar);
//  2) Tempo médio de venda por mercado (faixas indicativas, linguagem defensável);
//  3) Market Briefs (sínteses próprias com fonte e link; chegam por webhook como rascunho e só aparecem depois de aprovados).
// Título interno: PT/ES "Análises & Insights"; EN/AR "Research & Insights". Sem misturar idiomas na listagem.
// Moderação (rascunhos, publicar em lote, brief manual) aparece só para Founder e Comitê logados.
// Para retirar: apague <script src="insights.js"> e os botões data-ins-open.
// =====================================================
(function () {
  const L = (pt, en, es, ar) => ({ pt, en, es, ar });
  const TX = {
    titulo: L('Análises & Insights', 'Research & Insights', 'Análisis & Insights', 'Research & Insights'),
    sub: L('Inteligência de mercado e liquidez imobiliária global, em sínteses curtas com fonte e link.', 'Global real estate market and liquidity intelligence, in short summaries with source and link.', 'Inteligencia de mercado y liquidez inmobiliaria global, en síntesis breves con fuente y enlace.', 'ذكاء السوق والسيولة العقارية العالمية في ملخصات قصيرة مع المصدر والرابط.'),
    macro: L('Macro Snapshot', 'Macro Snapshot', 'Macro Snapshot', 'Macro Snapshot'),
    macroNota: L('Complementa o dólar e o ticker do topo do site. Fonte: Banco Central do Brasil.', 'Complements the dollar rate and ticker at the top of the site. Source: Central Bank of Brazil.', 'Complementa el dólar y el ticker de la parte superior del sitio. Fuente: Banco Central de Brasil.', 'يكمّل سعر الدولار والشريط في أعلى الموقع. المصدر: البنك المركزي البرازيلي.'),
    dolar: L('Dólar (USD/BRL)', 'US dollar (USD/BRL)', 'Dólar (USD/BRL)', 'الدولار (USD/BRL)'),
    selic: L('Meta Selic', 'Selic target', 'Meta Selic', 'هدف سيليك'),
    cdi: L('CDI', 'CDI rate', 'CDI', 'CDI'),
    ipca12: L('IPCA 12 meses', 'IPCA 12 months', 'IPCA 12 meses', 'IPCA 12 شهراً'),
    aa: L('% a.a.', '% p.a.', '% a.a.', '% سنوياً'),
    tempoT: L('Tempo médio de venda de imóveis por mercado', 'Average time to sell property by market', 'Tiempo medio de venta de inmuebles por mercado', 'متوسط مدة بيع العقارات حسب السوق'),
    tempoNota: L('Faixas indicativas de liquidez. As métricas variam conforme a metodologia local (dias em vitrine × fechamento notarial/registro) e não são promessa de prazo de revenda. Veja sempre o status documental do ativo.', 'Indicative liquidity ranges. Metrics vary with local methodology (days on market × notarial/registry closing) and are not a promise of resale time. Always check the asset’s documentation status.', 'Rangos indicativos de liquidez. Las métricas varían según la metodología local (días en vitrina × cierre notarial/registral) y no son promesa de plazo de reventa. Consulte siempre el estado documental del activo.', 'نطاقات إرشادية للسيولة. تختلف المقاييس بحسب المنهجية المحلية (أيام العرض × الإغلاق لدى الموثّق/السجل) وليست وعداً بمدة إعادة البيع. راجع دائماً حالة وثائق الأصل.'),
    cM: L('Mercado', 'Market', 'Mercado', 'السوق'), cT: L('Tempo médio estimado', 'Estimated average time', 'Tiempo medio estimado', 'المدة المتوسطة التقديرية'),
    cC: L('Como costuma se comportar', 'Typical behavior', 'Comportamiento habitual', 'السلوك المعتاد'), cP: L('O que pesa (prazo e liquidez)', 'What weighs (time and liquidity)', 'Qué pesa (plazo y liquidez)', 'ما يؤثر (المدة والسيولة)'),
    briefs: L('Market Briefs', 'Market Briefs', 'Market Briefs', 'Market Briefs'),
    vazio: L('Os próximos Market Briefs aparecem aqui após aprovação editorial.', 'The next Market Briefs appear here after editorial approval.', 'Los próximos Market Briefs aparecen aquí tras la aprobación editorial.', 'ستظهر هنا ملخصات السوق القادمة بعد الموافقة التحريرية.'),
    fonte: L('Fonte', 'Source', 'Fuente', 'المصدر'), ler: L('Ler na fonte original', 'Read at the original source', 'Leer en la fuente original', 'القراءة في المصدر الأصلي'),
    cta: L('Falar com Relações com Investidores', 'Talk to Investor Relations', 'Hablar con Relaciones con Inversores', 'التحدث مع علاقات المستثمرين'),
    voltar: L('Voltar', 'Back', 'Volver', 'رجوع'), fechar: L('Fechar', 'Close', 'Cerrar', 'إغلاق'),
    mod: L('Moderação (Founder / Comitê)', 'Moderation (Founder / Committee)', 'Moderación (Founder / Comité)', 'الإشراف (المؤسس / اللجنة)'),
    modVazio: L('Nenhum item na fila.', 'Nothing in the queue.', 'Nada en la cola.', 'لا يوجد شيء في القائمة.'),
    modWeb: L('Webhook ativo (Make / Zapier).', 'Webhook active (Make / Zapier).', 'Webhook activo (Make / Zapier).', 'الويب هوك مفعّل (Make / Zapier).'),
    modWebOff: L('Webhook desligado: defina INSIGHTS_WEBHOOK_CHAVE na Vercel.', 'Webhook off: set INSIGHTS_WEBHOOK_CHAVE on Vercel.', 'Webhook apagado: defina INSIGHTS_WEBHOOK_CHAVE en Vercel.', 'الويب هوك متوقف: عرّف INSIGHTS_WEBHOOK_CHAVE في Vercel.'),
    pub: L('Publicar selecionados', 'Publish selected', 'Publicar seleccionados', 'نشر المحدد'), desc: L('Descartar selecionados', 'Discard selected', 'Descartar seleccionados', 'تجاهل المحدد'),
    novo: L('Novo brief manual', 'New manual brief', 'Nuevo brief manual', 'ملخص يدوي جديد'),
    fTitulo: L('Título', 'Title', 'Título', 'العنوان'), fResumo: L('Resumo (2 parágrafos, síntese própria)', 'Summary (2 paragraphs, own synthesis)', 'Resumen (2 párrafos, síntesis propia)', 'الملخص (فقرتان، صياغة خاصة)'),
    fFonte: L('Fonte', 'Source', 'Fuente', 'المصدر'), fUrl: L('Link da fonte (https://…)', 'Source link (https://…)', 'Enlace de la fuente (https://…)', 'رابط المصدر (https://…)'),
    salvar: L('Salvar como rascunho', 'Save as draft', 'Guardar como borrador', 'حفظ كمسودة'), ok: L('Salvo como rascunho.', 'Saved as draft.', 'Guardado como borrador.', 'تم الحفظ كمسودة.'),
    st: { rascunho: L('rascunho', 'draft', 'borrador', 'مسودة'), publicado: L('publicado', 'published', 'publicado', 'منشور'), descartado: L('descartado', 'discarded', 'descartado', 'مُتجاهل') }
  };
  // Quadro do PDF "Tempo Médio de Venda de Imóveis por Mercado" (faixas indicativas)
  const MERCADOS = [
    [L('Brasil (referência)', 'Brazil (benchmark)', 'Brasil (referencia)', 'البرازيل (مرجع)'), L('~16 meses (referência interna)', '~16 months (internal benchmark)', '~16 meses (referencia interna)', '~16 شهراً (مرجع داخلي)'),
      L('Ciclo mais longo em média, com negociações cadenciadas e forte dispersão entre imóveis prontos e ativos de maior tíquete.', 'Longest cycle on average, with paced negotiations and wide dispersion between ready properties and higher-ticket assets.', 'Ciclo más largo en promedio, con negociaciones pausadas y gran dispersión entre inmuebles listos y activos de mayor ticket.', 'أطول دورة في المتوسط، مع مفاوضات متأنية وتباين كبير بين العقارات الجاهزة والأصول الأعلى قيمة.'),
      L('Precificação inicial acima da liquidez, aprovação de crédito, trâmites cartoriais e pendências documentais.', 'Initial pricing above liquidity, credit approval, notary procedures and documentation issues.', 'Precio inicial por encima de la liquidez, aprobación de crédito, trámites notariales y pendientes documentales.', 'تسعير أولي أعلى من السيولة، وموافقة الائتمان، والإجراءات الموثّقة والنواقص الوثائقية.')],
    [L('Emirados Árabes Unidos (ex.: Dubai)', 'United Arab Emirates (e.g. Dubai)', 'Emiratos Árabes Unidos (ej.: Dubái)', 'الإمارات العربية المتحدة (مثل دبي)'), L('~30 a 90 dias (faixa indicativa)', '~30 to 90 days (indicative range)', '~30 a 90 días (rango indicativo)', '~30 إلى 90 يوماً (نطاق إرشادي)'),
      L('Mercado freehold dinâmico, com forte tração de capital estrangeiro e giro acelerado em polos consolidados.', 'Dynamic freehold market, strong foreign-capital traction and fast turnover in established hubs.', 'Mercado freehold dinámico, con fuerte tracción de capital extranjero y rotación acelerada en polos consolidados.', 'سوق تملّك حر نشط، مع جذب قوي لرأس المال الأجنبي ودوران سريع في المراكز الراسخة.'),
      L('Regra de posse por tipologia, cronograma de entrega (na planta), taxas de transferência e verificação AML/KYC.', 'Ownership rules by property type, delivery schedule (off-plan), transfer fees and AML/KYC checks.', 'Regla de posesión por tipología, cronograma de entrega (sobre plano), tasas de transferencia y verificación AML/KYC.', 'قواعد التملك حسب النوع، وجدول التسليم (على الخارطة)، ورسوم النقل، والتحقق AML/KYC.')],
    [L('Estados Unidos', 'United States', 'Estados Unidos', 'الولايات المتحدة'), L('~50 a 66 dias (vitrine) / ~95 dias (fechamento)', '~50 to 66 days (on market) / ~95 days (closing)', '~50 a 66 días (vitrina) / ~95 días (cierre)', '~50 إلى 66 يوماً (العرض) / ~95 يوماً (الإغلاق)'),
      L('Alta padronização de dados (MLS) e liquidez consistente, porém com diferenças marcantes por região e faixa de preço.', 'Highly standardized data (MLS) and consistent liquidity, with marked differences by region and price band.', 'Alta estandarización de datos (MLS) y liquidez consistente, aunque con diferencias marcadas por región y rango de precio.', 'بيانات موحّدة جداً (MLS) وسيولة ثابتة، مع فروق واضحة بحسب المنطقة وفئة السعر.'),
      L('Financiamento do comprador, vistoria, análise de title, escrow e eventuais retenções fiscais (ex.: FIRPTA).', 'Buyer financing, inspection, title review, escrow and possible tax withholding (e.g. FIRPTA).', 'Financiamiento del comprador, inspección, análisis de title, escrow y posibles retenciones fiscales (ej.: FIRPTA).', 'تمويل المشتري، والفحص، ومراجعة سند الملكية (title)، والضمان (escrow)، وأي استقطاعات ضريبية (مثل FIRPTA).')],
    [L('Japão', 'Japan', 'Japón', 'اليابان'), L('~30 a 90 dias (praças líquidas)', '~30 to 90 days (liquid markets)', '~30 a 90 días (plazas líquidas)', '~30 إلى 90 يوماً (الأسواق السائلة)'),
      L('Eixos metropolitanos (Tóquio, Osaka) absorvem rápido imóveis bem precificados; regiões periféricas têm giro mais lento.', 'Metropolitan axes (Tokyo, Osaka) quickly absorb well-priced property; peripheral regions turn over more slowly.', 'Los ejes metropolitanos (Tokio, Osaka) absorben rápido inmuebles bien preciados; las regiones periféricas rotan más lento.', 'المحاور الحضرية (طوكيو، أوساكا) تمتص العقارات حسنة التسعير بسرعة؛ والمناطق الطرفية أبطأ دوراناً.'),
      L('Idade do edifício, conformidade sísmica, encargos de condomínio (kanrihi), averbações e remessa cambial.', 'Building age, seismic compliance, condominium charges (kanrihi), registry annotations and currency remittance.', 'Antigüedad del edificio, conformidad sísmica, gastos de comunidad (kanrihi), anotaciones registrales y remesa cambiaria.', 'عمر المبنى، والامتثال الزلزالي، ورسوم الملكية المشتركة (kanrihi)، والتأشيرات، وتحويل العملة.')],
    [L('Europa (UE / UK)', 'Europe (EU / UK)', 'Europa (UE / Reino Unido)', 'أوروبا (الاتحاد الأوروبي / المملكة المتحدة)'), L('~3 a 6 meses (varia por país)', '~3 to 6 months (varies by country)', '~3 a 6 meses (varía por país)', '~3 إلى 6 أشهر (يختلف حسب البلد)'),
      L('Sem média única: ativos prontos em grandes centros giram com mais fluidez do que imóveis históricos ou rurais.', 'No single average: ready assets in large centres move more fluidly than historic or rural property.', 'Sin media única: los activos listos en grandes centros rotan con más fluidez que los inmuebles históricos o rurales.', 'لا متوسط موحّد: الأصول الجاهزة في المراكز الكبرى أسلس دوراناً من العقارات التاريخية أو الريفية.'),
      L('Checagens urbanísticas, licenças locais, eficiência energética, rito notarial e exigências fiscais por país.', 'Urban-planning checks, local licences, energy efficiency, notarial process and tax requirements by country.', 'Comprobaciones urbanísticas, licencias locales, eficiencia energética, rito notarial y exigencias fiscales por país.', 'فحوص التخطيط العمراني، والتراخيص المحلية، وكفاءة الطاقة، والإجراءات الموثّقة، والمتطلبات الضريبية لكل بلد.')],
    [L('Arábia Saudita', 'Saudi Arabia', 'Arabia Saudita', 'المملكة العربية السعودية'), L('Faixa ampla (sem série única comparável)', 'Wide range (no single comparable series)', 'Rango amplio (sin serie única comparable)', 'نطاق واسع (بلا سلسلة موحّدة قابلة للمقارنة)'),
      L('Comportamento segmentado entre polos urbanos/projetos estruturados e ativos sob regimes especiais de abertura.', 'Segmented behavior between urban hubs/structured projects and assets under special opening regimes.', 'Comportamiento segmentado entre polos urbanos/proyectos estructurados y activos bajo regímenes especiales de apertura.', 'سلوك مجزّأ بين المراكز الحضرية/المشاريع المهيكلة والأصول الخاضعة لأنظمة انفتاح خاصة.'),
      L('Enquadramento de posse estrangeira, licenciamento/aprovações oficiais, validade documental e conformidade AML.', 'Foreign-ownership framework, official licensing/approvals, document validity and AML compliance.', 'Marco de posesión extranjera, licencias/aprobaciones oficiales, vigencia documental y cumplimiento AML.', 'إطار التملك الأجنبي، والتراخيص/الموافقات الرسمية، وصلاحية الوثائق، والامتثال AML.')],
    [L('Índia', 'India', 'India', 'الهند'), L('Faixa ampla (sem série única comparável)', 'Wide range (no single comparable series)', 'Rango amplio (sin serie única comparable)', 'نطاق واسع (بلا سلسلة موحّدة قابلة للمقارنة)'),
      L('Liquidez muito desigual entre micro-mercados, com forte concentração em empreendimentos regularizados.', 'Very uneven liquidity across micro-markets, concentrated in regularized developments.', 'Liquidez muy desigual entre micromercados, con fuerte concentración en desarrollos regularizados.', 'سيولة متفاوتة جداً بين الأسواق الصغيرة، مع تركّز قوي في المشاريع المرخّصة.'),
      L('Cadeia dominial (chain of title), registro/RERA (quando aplicável), partilha/herdeiros e regras cambiais.', 'Chain of title, registration/RERA (where applicable), partition/heirs and currency rules.', 'Cadena dominial (chain of title), registro/RERA (cuando aplica), partición/herederos y reglas cambiarias.', 'سلسلة الملكية (chain of title)، والتسجيل/RERA (عند الانطباق)، والقسمة/الورثة، وقواعد الصرف.')]
  ];

  const lang = () => { const l = (document.documentElement.lang || 'pt').slice(0, 2); return TX.titulo[l] ? l : 'pt'; };
  const t = k => (TX[k] || {})[lang()] || (TX[k] || {}).pt || '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const api = () => window.WinAPI;
  const ehMod = () => { const u = api() && api().usuario; return !!u && [u.perfil].concat(u.perfis || []).some(p => p === 'founder_admin' || p === 'auditor'); };
  const fmt = (v, d) => (v == null ? '—' : Number(v).toLocaleString(lang() === 'pt' ? 'pt-BR' : lang() === 'es' ? 'es-ES' : lang() === 'ar' ? 'ar' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));

  const CSS = `
#insightsOverlay{position:fixed;inset:0;z-index:99990;background:#04060c;overflow-y:auto;-webkit-overflow-scrolling:touch;color:#f8fafc;font-family:Inter,system-ui,sans-serif}
#insightsOverlay[hidden]{display:none}
#insightsOverlay .in-caixa{max-width:1200px;margin:0 auto;padding:24px 24px calc(56px + env(safe-area-inset-bottom,0px))}
#insightsOverlay .in-topo{display:flex;align-items:center;gap:12px;margin-bottom:8px}
#insightsOverlay .in-voltar,#insightsOverlay .in-x{box-sizing:border-box;min-height:44px;background:transparent;border:1px solid rgba(148,163,184,.4);color:#f8fafc;border-radius:999px;cursor:pointer;font:500 14px Inter,system-ui,sans-serif;padding:0 18px;display:inline-flex;align-items:center;gap:8px}
#insightsOverlay .in-voltar:hover,#insightsOverlay .in-x:hover{border-color:#d9ae62}
#insightsOverlay .in-voltar svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#insightsOverlay .in-x{margin-inline-start:auto;width:44px;padding:0;justify-content:center;border-radius:50%}
#insightsOverlay :is(button,a):focus-visible{outline:2px solid #f2cd84;outline-offset:3px}
#insightsOverlay h2{margin:16px 0 8px;font:700 40px/48px Montserrat,system-ui,sans-serif;letter-spacing:0;color:#f8fafc}
#insightsOverlay .in-sub{color:#cbd5e1;margin:0 0 28px;font-size:16px;line-height:26px}
#insightsOverlay h3{margin:40px 0 14px;font:600 14px/20px Montserrat,system-ui,sans-serif;letter-spacing:0;text-transform:uppercase;color:#f2cd84;border-inline-start:3px solid #d9ae62;padding-inline-start:12px}
#insightsOverlay .in-nota{color:#94a3b8;font-size:13px;line-height:20px;margin:12px 0 0}
#insightsOverlay .in-macro{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
#insightsOverlay .in-kpi{background:var(--w-cartao,#111722);border:1px solid rgba(148,163,184,.28);border-radius:16px;padding:20px}
#insightsOverlay .in-kpi small{display:block;color:#cbd5e1;font-size:14px;line-height:20px}
#insightsOverlay .in-kpi strong{display:block;font:700 28px/36px Montserrat,system-ui,sans-serif;margin-top:6px;color:#f2cd84}
#insightsOverlay .in-kpi em{font-style:normal;color:#94a3b8;font-size:13px}
#insightsOverlay .in-ins-wrap{overflow-x:auto;background:var(--w-cartao,#111722);border:1px solid rgba(148,163,184,.28);border-radius:16px}
#insightsOverlay .in-tab{width:100%;border-collapse:collapse;font-size:15px}
#insightsOverlay .in-tab th{background:var(--w-quadro,#04060c);color:#f2cd84;text-align:start;padding:14px 16px;font:600 13px/18px Inter,system-ui,sans-serif}
#insightsOverlay .in-tab td{padding:14px 16px;border-bottom:1px solid rgba(148,163,184,.2);vertical-align:top;line-height:1.5;color:#cbd5e1}
#insightsOverlay .in-tab tr:last-child td{border-bottom:0}
#insightsOverlay .in-tab td:first-child{font-weight:700;color:#f8fafc}
#insightsOverlay .in-tab td:nth-child(2){color:#f2cd84;font-weight:600}
#insightsOverlay .in-brief{background:var(--w-cartao,#111722);border:1px solid rgba(148,163,184,.28);border-radius:16px;padding:20px;margin-bottom:12px}
#insightsOverlay .in-brief h4{margin:0 0 8px;font:600 17px/24px Montserrat,system-ui,sans-serif;color:#f8fafc}
#insightsOverlay .in-brief p{margin:0 0 10px;color:#cbd5e1;font-size:15px;line-height:24px}
#insightsOverlay .in-brief a{color:#f2cd84}
#insightsOverlay .in-brief small{color:#94a3b8;font-size:13px}
#insightsOverlay .in-cta{margin-top:32px;text-align:center}
#insightsOverlay .in-cta button{box-sizing:border-box;min-height:48px;background:transparent;border:1px solid #d9ae62;border-radius:12px;color:#f2cd84;font:600 15px Montserrat,system-ui,sans-serif;cursor:pointer;padding:0 28px}
#insightsOverlay .in-cta button:hover{background:var(--w-sel,rgba(255,255,255,.07))}
#insightsOverlay .in-mod{margin-top:36px;border:1px dashed rgba(217,174,98,.5);border-radius:16px;padding:20px}
#insightsOverlay .in-mod label{display:flex;gap:10px;align-items:flex-start;font-size:14px;padding:8px 0;border-bottom:1px solid rgba(148,163,184,.2)}
#insightsOverlay .in-mod button.in-b{min-height:44px;background:#d9ae62;border:0;color:#1a1306;font:700 14px Montserrat,system-ui,sans-serif;border-radius:12px;padding:0 18px;cursor:pointer;margin:12px 8px 0 0}
#insightsOverlay .in-mod button.in-b.sec{background:none;border:1px solid rgba(148,163,184,.4);color:#f8fafc}
#insightsOverlay .in-mod input,#insightsOverlay .in-mod textarea{width:100%;box-sizing:border-box;background:var(--w-quadro,#04060c);color:#f8fafc;border:1px solid rgba(148,163,184,.35);border-radius:12px;padding:10px 12px;font:inherit;font-size:14px}
.ins-btn svg{stroke:var(--ouro-claro,#e6c27a)}
@media (max-width:760px){#insightsOverlay .in-macro{grid-template-columns:repeat(2,1fr);gap:12px}#insightsOverlay h2{font-size:28px;line-height:36px}#insightsOverlay .in-kpi strong{font-size:22px;line-height:30px}#insightsOverlay .in-caixa{padding:16px 16px calc(40px + env(safe-area-inset-bottom,0px))}}
@media (max-width:640px){
  #insightsOverlay .in-tab,#insightsOverlay .in-tab tbody,#insightsOverlay .in-tab tr,#insightsOverlay .in-tab td{display:block;width:100%}
  #insightsOverlay .in-tab thead{display:none}
  #insightsOverlay .in-ins-wrap{background:transparent;border:0}
  #insightsOverlay .in-tab tr{border:1px solid rgba(148,163,184,.28);border-radius:16px;margin-bottom:12px;padding:8px 4px;background:var(--w-cartao,#111722)}
  #insightsOverlay .in-tab td{border:0;padding:6px 14px}
  #insightsOverlay .in-tab td[data-r]::before{content:attr(data-r);display:block;color:#94a3b8;font-size:13px;text-transform:uppercase}
}`;

  let ov = null, macro = null, briefs = null, mod = null, abertoDe = null;
  const SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

  function montar() {
    if (ov) return ov;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    ov = document.createElement('div'); ov.id = 'insightsOverlay'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'inTitulo');
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      if (e.target.closest('.in-voltar,.in-x')) return fechar();
      if (e.target.closest('[data-in-cta]')) { fechar(); if (window.Parceiros && Parceiros.abrirTrilha) setTimeout(() => Parceiros.abrirTrilha('investidor_capital'), 60); else { const b = document.querySelector('[data-parceiro]'); if (b) setTimeout(() => b.click(), 60); } return; }
      if (e.target.closest('[data-in-acao]')) return decidir(e.target.closest('[data-in-acao]').dataset.inAcao);
      if (e.target.closest('[data-in-novo]')) return novoBrief();
    });
    return ov;
  }

  function desenhar() {
    const ml = macro || [];
    const val = id => ml.find(x => x.id === id);
    const dolar = (document.getElementById('dolarValor') || {}).textContent || '—';
    const dvar = (document.getElementById('dolarVar') || {}).textContent || '';
    const kpi = (nome, v, un, sub) => `<div class="in-kpi"><small>${esc(nome)}</small><strong dir="ltr">${v}</strong><em>${esc(un)}${sub ? ' · ' + esc(sub) : ''}</em></div>`;
    const m = id => { const x = val(id); return x ? fmt(x.valor, 2) : '—'; };
    const dt = id => { const x = val(id); return x && x.data ? x.data : ''; };
    const tabela = `<div class="in-ins-wrap"><table class="in-tab"><thead><tr><th>${esc(t('cM'))}</th><th>${esc(t('cT'))}</th><th>${esc(t('cC'))}</th><th>${esc(t('cP'))}</th></tr></thead><tbody>${MERCADOS.map(r => `<tr>${r.map((c, i) => `<td data-r="${esc([t('cM'), t('cT'), t('cC'), t('cP')][i])}">${esc(c[lang()] || c.pt)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    const lista = briefs && briefs.length ? briefs.map(b => `<article class="in-brief"><h4>${esc(b.titulo)}</h4><p>${esc(b.resumo)}</p><small>${esc(t('fonte'))}: ${esc(b.fonte)}${b.fonteUrl ? ` · <a href="${esc(b.fonteUrl)}" target="_blank" rel="noopener noreferrer">${esc(t('ler'))}</a>` : ''}${b.publicadoEm ? ' · ' + esc(String(b.publicadoEm).slice(0, 10)) : ''}</small></article>`).join('') : `<p class="in-nota">${esc(t('vazio'))}</p>`;
    ov.setAttribute('lang', lang()); ov.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    ov.innerHTML = `<div class="in-caixa">
      <div class="in-topo"><button type="button" class="in-voltar" aria-label="${esc(t('voltar'))}">${SETA}<span>${esc(t('voltar'))}</span></button><button type="button" class="in-x" aria-label="${esc(t('fechar'))}">✕</button></div>
      <h2 id="inTitulo">${esc(t('titulo'))}</h2><p class="in-sub">${esc(t('sub'))}</p>
      <h3>${esc(t('macro'))}</h3>
      <div class="in-macro">${kpi(t('dolar'), esc(dolar), 'USD/BRL', dvar)}${kpi(t('selic'), m('selic'), t('aa'), dt('selic'))}${kpi(t('cdi'), m('cdi'), t('aa'), dt('cdi'))}${kpi(t('ipca12'), m('ipca12'), '%', dt('ipca12'))}</div>
      <p class="in-nota">${esc(t('macroNota'))}</p>
      <h3>${esc(t('tempoT'))}</h3>${tabela}<p class="in-nota">${esc(t('tempoNota'))}</p>
      <h3>${esc(t('briefs'))}</h3>${lista}
      <div class="in-cta"><button type="button" data-in-cta>${esc(t('cta'))} ›</button></div>
      ${ehMod() ? '<div class="in-mod" id="inMod"></div>' : ''}
    </div>`;
    if (ehMod()) desenharMod();
  }

  function desenharMod() {
    const box = document.getElementById('inMod'); if (!box) return;
    const itens = mod ? mod.itens : [];
    box.innerHTML = `<b>${esc(t('mod'))}</b><p class="in-nota">${esc(mod && mod.webhookAtivo ? t('modWeb') : t('modWebOff'))}</p>
      ${itens.length ? itens.map(i => `<label><input type="checkbox" data-in-id="${i.id}"><span><b>${esc(i.titulo)}</b> <small>(${esc(i.idioma.toUpperCase())} · ${esc((TX.st[i.status] || {})[lang()] || i.status)}${i.nota ? ' · ' + i.nota : ''})</small><br><small>${esc(i.fonte)}</small></span></label>`).join('') : `<p class="in-nota">${esc(t('modVazio'))}</p>`}
      <button type="button" class="in-b" data-in-acao="publicar">${esc(t('pub'))}</button><button type="button" class="in-b sec" data-in-acao="descartar">${esc(t('desc'))}</button>
      <details style="margin-top:12px"><summary>${esc(t('novo'))}</summary>
        <label style="display:block;border:0">${esc(t('fTitulo'))}<input id="inFT"></label><label style="display:block;border:0">${esc(t('fResumo'))}<textarea id="inFR" rows="5"></textarea></label>
        <label style="display:block;border:0">${esc(t('fFonte'))}<input id="inFF"></label><label style="display:block;border:0">${esc(t('fUrl'))}<input id="inFU" dir="ltr"></label>
        <button type="button" class="in-b" data-in-novo>${esc(t('salvar'))}</button><span class="in-nota" id="inFM"></span></details>`;
  }

  async function carregar() {
    const a = api(); const idioma = lang();
    try { macro = (await a.req('GET', '/api/insights/macro')).itens; } catch (_) { macro = []; }
    try { briefs = (await a.req('GET', '/api/insights?idioma=' + idioma)).itens; } catch (_) { briefs = []; }
    if (ehMod()) { try { mod = await a.req('GET', '/api/insights/moderacao'); } catch (_) { mod = null; } }
    if (ov && !ov.hidden) desenhar();
  }
  async function decidir(acao) {
    const ids = Array.from(ov.querySelectorAll('[data-in-id]:checked')).map(x => Number(x.dataset.inId)); if (!ids.length) return;
    try { await api().req('POST', '/api/insights/decidir', { ids, acao }); } catch (_) { /* mantém a tela */ }
    await carregar();
  }
  async function novoBrief() {
    const v = id => (document.getElementById(id) || {}).value || '', msg = document.getElementById('inFM');
    try {
      await api().req('POST', '/api/insights', { titulo: v('inFT'), resumo: v('inFR'), fonte: v('inFF'), fonteUrl: v('inFU'), idioma: lang(), nota: 10 });
      await carregar(); const d = ov.querySelector('details'); if (d) d.open = true; const m2 = document.getElementById('inFM'); if (m2) m2.textContent = t('ok');
    } catch (e) { if (msg) msg.textContent = (e && e.mensagem) || ''; }
  }

  function abrir() {
    montar(); abertoDe = document.activeElement;
    desenhar(); ov.hidden = false; ov.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    const b = ov.querySelector('.in-voltar'); if (b) b.focus({ preventScroll: true });
    carregar();
  }
  function fechar() {
    if (!ov || ov.hidden) return; ov.hidden = true; document.documentElement.style.overflow = '';
    if (abertoDe && abertoDe.focus) try { abertoDe.focus({ preventScroll: true }); } catch (_) { /* ok */ }
  }

  document.addEventListener('click', e => { const b = e.target.closest('[data-ins-open]'); if (b) { e.preventDefault(); abrir(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov && !ov.hidden) fechar(); });
  new MutationObserver(() => { if (ov && !ov.hidden) { desenhar(); carregar(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  window.WinInsights = { abrir, fechar };
})();

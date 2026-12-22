// =====================================================
// WINVESTOR.GLOBAL — REGRAS DE NEGÓCIO DO ANUNCIANTE (mostradas ao clicar em "Anunciar")
// Fonte: Contrato de Anunciantes (Proprietários, Corretores, Imobiliárias e Incorporadoras),
// Contrato Específico de Empreendedores e Projetos e Guia do Desenvolvedor (diretoria, nov/2026).
// Percentuais são referências contratuais; o valor final de cada caso vai no Quadro Resumo do contrato.
// =====================================================
(function (raiz) {
  const R = {
    pt: {
      area: 'Antes de anunciar', titulo: 'Regras da Winvestor.Global',
      pergunta: 'Você compraria um imóvel à distância sem documentação apresentada?',
      alerta: 'Nossos investidores estão no Brasil e no exterior: ganham em dólar e euro e compram à distância. Eles só fecham negócio com segurança jurídica. Por isso, sem os campos obrigatórios e os documentos exigidos, o anúncio não recebe chancela e não vai ao ar. Sem exceção.',
      alertaFim: 'Preferimos não publicar a expor um investidor a risco. Quem anuncia com a documentação em dia ganha a confiança de quem compra.',
      fluxoT: 'Como funciona',
      fluxo: [['Pacote e regras', 'Perfil, pacote ou modalidade, prazo e Aceleração opcional. Você confirma as regras com um OK.'], ['Dados e varredura KYC', 'Cadastro completo, campos do imóvel ou projeto e verificação de identidade e regularidade.'], ['Resumo e pagamento', 'Demonstrativo do valor e formas de pagamento: PIX, cartão, boleto ou TED.'], ['Chancela e vitrine', 'O comitê confere tudo; só então o anúncio vai ao ar como Validado.']],
      emBreve: 'em breve',
      perfilT: 'Escolha o seu perfil', remT: 'Taxa de Plataforma & Tecnologia (no êxito)', docsT: 'Documentos obrigatórios',
      todosT: 'Vale para todos os perfis',
      todos: [
        'Vitrine ativa com busca inteligente no Brasil e nos polos internacionais, sem promessa de venda em prazo certo.',
        'Busca ativa inclusa: não existe taxa básica para ligar o motor da plataforma. A Aceleração é opcional (15 dias, 1 mês ou até 3 meses), cobrada à parte e sem duplicar taxas de fechamento nem os 0,5% do VGV.',
        'Não-circunvenção de 24 meses: fechar por fora com quem a plataforma apresentou gera a remuneração integral, mais multa de 10%.',
        'Sigilo (LGPD): matrícula e mandato ficam no cofre de verificação e nunca aparecem abertos na internet. A matrícula só é liberada no Data Room, para investidor qualificado e sob NDA. O mandato do proprietário é sempre confidencial.'
      ],
      pacotesT: 'Pacotes', pacotes: 'Proprietário: R$ 250/mês por imóvel. Corretor: de R$ 380 a R$ 2.200/mês conforme a faixa de imóveis. Imobiliária / Incorporadora: de R$ 3.450 a partir de R$ 33.750/mês. Empreendedor: entrada a partir de R$ 3.000 + mensalidade. O pacote é escolhido na Etapa 1 do Anunciar.',
      botao: 'Entendi, quero anunciar', voltarRegras: 'Regras de negócio',
      perfis: {
        proprietario: { nome: 'Proprietário', rem: ['1% no Brasil ou 0,5% nos demais países (inclusive EUA) sobre a venda concluída', '+ 1% sobre o valor financiado, quando houver financiamento bancário'], docs: ['Matrícula atualizada do imóvel', 'Certidão de ônus reais', 'Documento pessoal (KYC)'] },
        corretor: { nome: 'Corretor de imóveis', rem: ['1% no Brasil ou 0,5% nos demais países (inclusive EUA) sobre a venda concluída', '+ 1% sobre o financiamento bancário, quando houver'], docs: ['CRECI ativo e regular (checagem COFECI)', 'Mandato ou autorização ESCRITA do proprietário. Autorização verbal não vale.', 'Matrícula atualizada e certidão de ônus'], nota: 'CRECI irregular, suspenso ou falso: anúncios bloqueados, rescisão sem reembolso e multa de 20% sobre o pacote.' },
        imobiliaria: { nome: 'Imobiliária', rem: ['1% no Brasil ou 0,5% nos demais países (inclusive EUA) sobre a venda concluída', '+ 1% sobre o financiamento bancário, quando houver'], docs: ['CRECI jurídico ativo e regular (checagem COFECI)', 'CNPJ e contrato social (KYB)', 'Mandato ou autorização ESCRITA do proprietário. Autorização verbal não vale.', 'Matrícula atualizada e certidão de ônus'], nota: 'CRECI irregular, suspenso ou falso: anúncios bloqueados, rescisão sem reembolso e multa de 20% sobre o pacote.' },
        incorporador: { nome: 'Incorporadora', rem: ['1% (Brasil) ou 0,5% (demais países) por unidade vendida (referência, ajustável no Quadro Resumo)', '+ 1% sobre o financiamento bancário, quando houver', 'Sem cobrança em duplicidade sobre o mesmo fechamento'], docs: ['Matrícula do empreendimento ou de cada unidade', 'Certidão de ônus reais', 'CNPJ e documentação da empresa (KYB)'] },
        empreendedor: { nome: 'Empreendedor / projeto', rem: ['CRI (ativo existente): 1,5% sobre o capital captado (referência), sem cobrança sobre o VGV', 'Projeto inicial: 1% a 5% sobre o capital captado + 0,5% sobre o VGV', 'Sociedade / Cotas: êxito sobre a cota ou participação + 0,5% sobre o VGV', 'Comercialização de unidades: êxito por unidade vendida (Quadro Resumo)', 'Entrada / curadoria a partir de R$ 3.000'], docs: ['Lastro: matrícula do terreno ou do ativo (no CRI, do ativo-lastro)', 'Societário: contrato social, CNPJ, quadro societário ou SPE', 'Técnico / regulatório compatível com o estágio. Projeto em fase inicial deve informar o seu estágio real, sem ser apresentado como projeto já aprovado.', 'Econômico-financeiro: orçamento / CAPEX, cronograma e VGV'] }
      }
    },
    en: {
      area: 'Before you list', titulo: 'Winvestor.Global rules',
      pergunta: 'Would you buy a property from abroad without seeing its documents?',
      alerta: 'Our investors are in Brazil and abroad: they earn in dollars and euros and buy from a distance. They only close deals with legal certainty. That is why, without the required fields and documents, a listing gets no seal and does not go live. No exceptions.',
      alertaFim: 'We would rather not publish than put an investor at risk. Advertisers with documents in order earn buyers’ trust.',
      fluxoT: 'How it works',
      fluxo: [['Package and rules', 'Profile, package or model, term and optional Acceleration. You confirm the rules with an OK.'], ['Details and KYC screening', 'Full sign-up, property or project fields and identity and compliance check.'], ['Summary and payment', 'Price breakdown and payment methods: PIX, card, bank slip or transfer.'], ['Seal and showcase', 'The committee checks everything; only then does the listing go live as Validated.']],
      emBreve: 'coming soon',
      perfilT: 'Choose your profile', remT: 'Platform & Technology Fee (on success)', docsT: 'Required documents',
      todosT: 'Applies to every profile',
      todos: [
        'Active showcase with smart search in Brazil and the international hubs, with no promise of a sale within a set time.',
        'Active search included: there is no basic fee to switch the platform engine on. Acceleration is optional (15 days, 1 month or up to 3 months), charged separately, without duplicating fees or the 0.5% of GDV.',
        '24-month non-circumvention: closing directly with someone the platform introduced triggers the full fee plus a 10% penalty.',
        'Confidentiality (LGPD): the title deed and the owner’s mandate stay in the verification vault and are never open on the internet. The deed is released only in the Data Room, to qualified investors under NDA. The owner’s mandate is always confidential.'
      ],
      pacotesT: 'Packages', pacotes: 'Owner: R$ 250/month per property. Broker: R$ 380 to R$ 2,200/month by number of properties. Agency / Developer: R$ 3,450 up to from R$ 33,750/month. Entrepreneur: entry from R$ 3,000 + monthly fee. The package is chosen in Stage 1 of listing.',
      botao: 'Got it, I want to list', voltarRegras: 'Business rules',
      perfis: {
        proprietario: { nome: 'Owner', rem: ['1% in Brazil or 0.5% in other countries (incl. the US) of the completed sale', '+ 1% of the financed amount, when there is bank financing'], docs: ['Updated title deed (matrícula)', 'Liens certificate', 'Personal ID (KYC)'] },
        corretor: { nome: 'Real estate broker', rem: ['1% in Brazil or 0.5% in other countries (incl. the US) of the completed sale', '+ 1% of bank financing, when applicable'], docs: ['Active, regular CRECI (COFECI check)', 'WRITTEN mandate or authorization from the owner. Verbal authorization is not accepted.', 'Updated title deed and liens certificate'], nota: 'Irregular, suspended or false CRECI: listings blocked, termination without refund and a 20% penalty on the package.' },
        imobiliaria: { nome: 'Real estate agency', rem: ['1% in Brazil or 0.5% in other countries (incl. the US) of the completed sale', '+ 1% of bank financing, when applicable'], docs: ['Active, regular corporate CRECI (COFECI check)', 'Company ID and articles (KYB)', 'WRITTEN mandate or authorization from the owner. Verbal authorization is not accepted.', 'Updated title deed and liens certificate'], nota: 'Irregular, suspended or false CRECI: listings blocked, termination without refund and a 20% penalty on the package.' },
        incorporador: { nome: 'Developer', rem: ['1% (Brazil) or 0.5% (other countries) per unit sold (reference, adjustable in the Summary Table)', '+ 1% of bank financing, when applicable', 'Never charged twice on the same closing'], docs: ['Title deed of the development or of each unit', 'Liens certificate', 'Company ID and documents (KYB)'] },
        empreendedor: { nome: 'Entrepreneur / project', rem: ['CRI (existing asset): 1.5% of capital raised (reference), no fee on GDV', 'Initial project: 1% to 5% of capital raised + 0.5% of GDV', 'Partnership / Shares: success fee on the share sold + 0.5% of GDV', 'Unit sales: success fee per unit sold (Summary Table)', 'Entry / curation fee from R$ 3,000'], docs: ['Backing: title deed of the land or asset (for a CRI, of the backing asset)', 'Corporate: articles, company ID, shareholders or SPV', 'Technical / regulatory documents matching the stage. An early-stage project must state its real stage and must not be presented as already approved.', 'Financials: budget / CAPEX, schedule and GDV'] }
      }
    },
    es: {
      area: 'Antes de anunciar', titulo: 'Reglas de Winvestor.Global',
      pergunta: '¿Compraría un inmueble a distancia sin ver su documentación?',
      alerta: 'Nuestros inversores están en Brasil y en el exterior: ganan en dólares y euros y compran a distancia. Solo cierran negocios con seguridad jurídica. Por eso, sin los campos obligatorios y los documentos exigidos, el anuncio no recibe el sello y no se publica. Sin excepciones.',
      alertaFim: 'Preferimos no publicar antes que exponer a un inversor a riesgos. Quien anuncia con la documentación al día gana la confianza de quien compra.',
      fluxoT: 'Cómo funciona',
      fluxo: [['Paquete y reglas', 'Perfil, paquete o modalidad, plazo y Aceleración opcional. Usted confirma las reglas con un OK.'], ['Datos y verificación KYC', 'Registro completo, campos del inmueble o proyecto y verificación de identidad y regularidad.'], ['Resumen y pago', 'Detalle del valor y formas de pago: PIX, tarjeta, boleto o TED.'], ['Validación y vitrina', 'El comité revisa todo; solo entonces el anuncio sale al aire como Validado.']],
      emBreve: 'próximamente',
      perfilT: 'Elija su perfil', remT: 'Tasa de Plataforma & Tecnología (en el éxito)', docsT: 'Documentos obligatorios',
      todosT: 'Vale para todos los perfiles',
      todos: [
        'Vitrina activa con búsqueda inteligente en Brasil y en los polos internacionales, sin promesa de venta en un plazo determinado.',
        'Búsqueda activa incluida: no existe tarifa básica para encender el motor de la plataforma. La Aceleración es opcional (15 días, 1 mes o hasta 3 meses), se cobra aparte y no duplica tasas de cierre ni el 0,5% del VGV.',
        'No elusión de 24 meses: cerrar por fuera con quien la plataforma presentó genera la remuneración íntegra más una multa del 10%.',
        'Confidencialidad (LGPD): la escritura registral y el mandato quedan en la bóveda de verificación y nunca se publican abiertos en internet. La escritura solo se libera en el Data Room, a inversores calificados y bajo NDA. El mandato del propietario es siempre confidencial.'
      ],
      pacotesT: 'Paquetes', pacotes: 'Propietario: R$ 250/mes por inmueble. Corredor: de R$ 380 a R$ 2.200/mes según el rango de inmuebles. Inmobiliaria / Promotora: de R$ 3.450 a desde R$ 33.750/mes. Emprendedor: entrada desde R$ 3.000 + mensualidad. El paquete se elige en la Etapa 1 del anuncio.',
      botao: 'Entendido, quiero anunciar', voltarRegras: 'Reglas de negocio',
      perfis: {
        proprietario: { nome: 'Propietario', rem: ['1% en Brasil o 0,5% en los demás países (incl. EE. UU.) sobre la venta concluida', '+ 1% sobre el monto financiado, cuando haya financiación bancaria'], docs: ['Matrícula registral actualizada', 'Certificado de gravámenes', 'Documento personal (KYC)'] },
        corretor: { nome: 'Corredor de inmuebles', rem: ['1% en Brasil o 0,5% en los demás países (incl. EE. UU.) sobre la venta concluida', '+ 1% sobre la financiación bancaria, cuando la haya'], docs: ['CRECI activo y regular (verificación COFECI)', 'Mandato o autorización ESCRITA del propietario. La autorización verbal no vale.', 'Matrícula actualizada y certificado de gravámenes'], nota: 'CRECI irregular, suspendido o falso: anuncios bloqueados, rescisión sin reembolso y multa del 20% sobre el paquete.' },
        imobiliaria: { nome: 'Inmobiliaria', rem: ['1% en Brasil o 0,5% en los demás países (incl. EE. UU.) sobre la venta concluida', '+ 1% sobre la financiación bancaria, cuando la haya'], docs: ['CRECI jurídico activo y regular (verificación COFECI)', 'CNPJ y contrato social (KYB)', 'Mandato o autorización ESCRITA del propietario. La autorización verbal no vale.', 'Matrícula actualizada y certificado de gravámenes'], nota: 'CRECI irregular, suspendido o falso: anuncios bloqueados, rescisión sin reembolso y multa del 20% sobre el paquete.' },
        incorporador: { nome: 'Promotora', rem: ['1% (Brasil) o 0,5% (demás países) por unidad vendida (referencia, ajustable en el Cuadro Resumen)', '+ 1% sobre la financiación bancaria, cuando la haya', 'Sin cobro duplicado sobre el mismo cierre'], docs: ['Matrícula del emprendimiento o de cada unidad', 'Certificado de gravámenes', 'CNPJ y documentación de la empresa (KYB)'] },
        empreendedor: { nome: 'Emprendedor / proyecto', rem: ['CRI (activo existente): 1,5% sobre el capital captado (referencia), sin cobro sobre el VGV', 'Proyecto inicial: 1% a 5% sobre el capital captado + 0,5% sobre el VGV', 'Sociedad / Cuotas: éxito sobre la cuota o participación + 0,5% sobre el VGV', 'Venta de unidades: éxito por unidad vendida (Cuadro Resumen)', 'Entrada / curaduría desde R$ 3.000'], docs: ['Respaldo: matrícula del terreno o del activo (en el CRI, del activo respaldo)', 'Societario: contrato social, CNPJ, cuadro societario o SPE', 'Técnico / regulatorio compatible con la etapa. Un proyecto en fase inicial debe informar su etapa real, sin presentarse como proyecto ya aprobado.', 'Económico-financiero: presupuesto / CAPEX, cronograma y VGV'] }
      }
    },
    ar: {
      area: 'قبل الإعلان', titulo: 'قواعد Winvestor.Global',
      pergunta: 'هل تشتري عقارًا عن بُعد دون الاطلاع على مستنداته؟',
      alerta: 'مستثمرونا في البرازيل وخارجها: يكسبون بالدولار واليورو ويشترون عن بُعد، ولا يُتمّون الصفقات إلا مع أمان قانوني. لذلك، دون الحقول الإلزامية والمستندات المطلوبة لا يحصل الإعلان على الختم ولا يُنشر. بلا استثناء.',
      alertaFim: 'نفضّل عدم النشر على تعريض المستثمر للمخاطر. من يعلن بمستندات مكتملة يكسب ثقة المشترين.',
      fluxoT: 'كيف تعمل',
      fluxo: [['الباقة والقواعد', 'الملف والباقة أو النموذج والمدة والتسريع الاختياري. تؤكد القواعد بالموافقة.'], ['البيانات وفحص اعرف عميلك', 'التسجيل الكامل وحقول العقار أو المشروع والتحقق من الهوية والانتظام.'], ['الملخص والدفع', 'تفصيل القيمة وطرق الدفع: PIX أو البطاقة أو القسيمة أو التحويل.'], ['الاعتماد والواجهة', 'تراجع اللجنة كل شيء؛ وعندها فقط يُنشر الإعلان كـ "موثّق".']],
      emBreve: 'قريبًا',
      perfilT: 'اختر ملفك', remT: 'رسوم المنصة والتكنولوجيا (عند النجاح)', docsT: 'المستندات الإلزامية',
      todosT: 'تسري على جميع الملفات',
      todos: [
        'واجهة نشطة مع بحث ذكي في البرازيل والمراكز الدولية، دون وعد بالبيع في مدة محددة.',
        'البحث النشط مشمول: لا توجد رسوم أساسية لتشغيل محرك المنصة. التسريع اختياري (15 يوماً أو شهر أو حتى 3 أشهر)، يُحتسب منفصلاً دون تكرار العمولات أو نسبة 0.5% من إجمالي المبيعات.',
        'عدم الالتفاف لمدة 24 شهرًا: الإغلاق المباشر مع من قدّمته المنصة يوجب الرسوم كاملة مع غرامة 10%.',
        'السرية (LGPD): سند الملكية وتفويض المالك يبقيان في خزنة التحقق ولا يُعرضان علنًا على الإنترنت. يُتاح السند فقط في غرفة البيانات لمستثمر مؤهل بموجب اتفاقية سرية، ويبقى تفويض المالك سريًا دائمًا.'
      ],
      pacotesT: 'الباقات', pacotes: 'المالك: 250 ريال برازيلي شهرياً لكل عقار. الوسيط: من 380 إلى 2,200 شهرياً حسب عدد العقارات. الوكالة / المطوّر: من 3,450 إلى ابتداءً من 33,750 شهرياً. رائد الأعمال: دفعة أولى من 3,000 + اشتراك شهري. تُختار الباقة في المرحلة 1 من الإعلان.',
      botao: 'فهمت، أريد الإعلان', voltarRegras: 'قواعد العمل',
      perfis: {
        proprietario: { nome: 'مالك', rem: ['1% في البرازيل أو 0.5% في سائر الدول (بما فيها الولايات المتحدة) من البيع المكتمل', '+ 1% من المبلغ المموَّل عند وجود تمويل بنكي'], docs: ['سند ملكية محدّث', 'شهادة الرهون', 'وثيقة شخصية (KYC)'] },
        corretor: { nome: 'وسيط عقاري', rem: ['1% في البرازيل أو 0.5% في سائر الدول (بما فيها الولايات المتحدة) من البيع المكتمل', '+ 1% من التمويل البنكي عند وجوده'], docs: ['CRECI ساري ونظامي (تحقق COFECI)', 'تفويض أو إذن مكتوب من المالك. الإذن الشفهي غير مقبول.', 'سند ملكية محدّث وشهادة الرهون'], nota: 'CRECI غير نظامي أو موقوف أو مزوّر: حظر الإعلانات وفسخ دون استرداد وغرامة 20% من الباقة.' },
        imobiliaria: { nome: 'وكالة عقارية', rem: ['1% في البرازيل أو 0.5% في سائر الدول (بما فيها الولايات المتحدة) من البيع المكتمل', '+ 1% من التمويل البنكي عند وجوده'], docs: ['CRECI للشركة ساري ونظامي (تحقق COFECI)', 'السجل التجاري وعقد التأسيس (KYB)', 'تفويض أو إذن مكتوب من المالك. الإذن الشفهي غير مقبول.', 'سند ملكية محدّث وشهادة الرهون'], nota: 'CRECI غير نظامي أو موقوف أو مزوّر: حظر الإعلانات وفسخ دون استرداد وغرامة 20% من الباقة.' },
        incorporador: { nome: 'مطوّر عقاري', rem: ['1% (البرازيل) أو 0.5% (سائر الدول) لكل وحدة مباعة (مرجعي، قابل للتعديل في جدول الملخص)', '+ 1% من التمويل البنكي عند وجوده', 'دون احتساب مزدوج على نفس الصفقة'], docs: ['سند ملكية المشروع أو كل وحدة', 'شهادة الرهون', 'السجل التجاري ومستندات الشركة (KYB)'] },
        empreendedor: { nome: 'رائد أعمال / مشروع', rem: ['CRI (أصل قائم): 1.5% من رأس المال المُجمَّع (مرجعي) دون رسوم على VGV', 'مشروع أولي: 1% إلى 5% من رأس المال المُجمَّع + 0.5% من VGV', 'شراكة / حصص: رسوم نجاح على الحصة + 0.5% من VGV', 'بيع الوحدات: رسوم نجاح لكل وحدة (جدول الملخص)', 'رسوم دخول / تقييم من 3,000 ريال برازيلي'], docs: ['الضمان: سند الأرض أو الأصل (في CRI، الأصل الضامن)', 'المستندات المؤسسية: عقد التأسيس والسجل والمساهمون أو SPE', 'مستندات فنية / تنظيمية تناسب المرحلة. على المشروع في مرحلته الأولى أن يذكر مرحلته الفعلية دون تقديمه كمشروع معتمد بالفعل.', 'مالية: الميزانية / CAPEX والجدول الزمني و VGV'] }
      }
    }
  };
  raiz.REGRAS_ANUNCIO = R;
})(typeof window !== 'undefined' ? window : globalThis);

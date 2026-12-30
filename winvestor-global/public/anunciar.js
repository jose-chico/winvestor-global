// =====================================================
// WINVESTOR.GLOBAL — ÁREA DO ANUNCIANTE (cadastro Nível 1/2 + ANUNCIAR + Meus anúncios)
// Esteira: Rascunho → Em Auditoria → Ajuste Solicitado → Publicado (Validado) → Concluído
// Com o servidor: usa a API. Sem ele (arquivo/prévia): simula tudo neste navegador.
// Depende de: taxonomia.js, validacao.js, formularios.js, api.js, script.js (WinVitrine)
// =====================================================
(function () {
  const $ = id => document.getElementById(id);
  const V = window.VALIDACAO, F = window.FORMULARIOS, TX = window.TAXONOMIA;
  const W = () => window.WinVitrine || {};
  const idi = () => W().idioma || 'pt';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = m => (W().toast ? W().toast(m) : alert(m));
  const online = () => !!(window.WinAPI && WinAPI.online);

  // ---------- textos da tela (4 idiomas; os rótulos técnicos dos campos ficam em português) ----------
  const UI = {
    pt: {
      solicBtn: "Solicitar alteração ou remoção",
      solicT: "O que você precisa?",
      solicAlt: "Alterar dados, fotos ou preço",
      solicRem: "Remover o anúncio",
      solicMsg: "Descreva o que deve mudar (ex.: o valor correto é R$ 900.000) ou o motivo da remoção.",
      solicEnv: "Enviar ao comitê",
      solicCanc: "Cancelar",
      solicOk: "Solicitação enviada ao comitê",
      solicAb: "Solicitação enviada ao comitê, aguardando atendimento.",
      solicAt: "Atendida pelo comitê",
      solicNota: "O comitê faz a alteração ou a remoção por você e entra em contato se precisar de algo. Seu anúncio continua no ar até lá.",
      st_solicitacao_alterar: "Pediu alteração",
      st_solicitacao_remover: "Pediu remoção",
      st_removido_pelo_comite: "Removido pelo comitê",
      st_alterado_pelo_comite: "Alterado pelo comitê",
      aguardando: 'Aguardando decisão do comitê de auditoria.', propostas: 'Propostas (LOI)', semPropostas: 'Nenhuma proposta ainda.', aceitar: 'Aceitar', recusar: 'Recusar', loi_enviada: 'Nova', loi_aceita: 'Aceita', loi_recusada: 'Recusada', acessoT: 'Acesso do investidor', acessoTxt: 'Crie sua conta (Nível 1) e faça a qualificação (Nível 2) para abrir o Data Room.', 
      area: 'Área do anunciante', titulo: 'Anunciar imóvel', meus: 'Meus anúncios', novo: 'Novo anúncio',
      passos: ['Conta', 'Qualificação', 'Tipo', 'Dados', 'Detalhes', 'Lastro e mídia', 'Revisão'],
      voltar: 'Voltar', continuar: 'Continuar', salvar: 'Salvar rascunho', enviar: 'Enviar para auditoria', fechar: 'Fechar', passoDe: 'Passo {a} de {b}',
      salvo: 'Rascunho salvo', demo: 'Demonstração: os dados ficam só neste navegador.',
      contaT: 'Sua conta', contaTxt: 'Crie sua conta de anunciante (Nível 1). A qualificação completa (Nível 2) vem no próximo passo.',
      criar: 'Criar conta', entrar: 'Já tenho conta', pf: 'Pessoa física', pj: 'Pessoa jurídica', perfis: 'Perfis (pode marcar mais de um)',
      p_investidor: 'Investidor', p_proprietario: 'Proprietário', p_incorporador: 'Incorporadora', p_corretor: 'Corretor de imóveis', p_imobiliaria: 'Imobiliária', p_empreendedor: 'Empreendedor / projeto',
      ctT: 'Contrato do seu perfil', ctQuadro: 'Quadro Resumo (preenchido automaticamente com o seu cadastro)', ctLer: 'Ler o contrato completo', ctAceite: 'Li e concordo com este contrato e com a Política de Privacidade.', ctBtn: 'Aceitar e assinar eletronicamente',
      ctOk: 'Contrato aceito em {d}', ctReg: 'Registro', ctPend: 'Falta o aceite eletrônico do contrato do seu perfil para enviar à chancela.', ctKyc: 'O contrato é apresentado depois da qualificação (KYC).', ctPerfil: 'Escolha "Anunciar como" (e a modalidade, se for projeto) para ver o contrato.',
      ctLei: 'O aceite fica registrado com data, hora, IP e ID do usuário (MP nº 2.200-2/2001 e Lei nº 14.063/2020).', ctMarque: 'Marque o aceite do contrato.',
      anunciarComo: 'Anunciar como', anunciarComoTxt: 'O perfil define o contrato, a remuneração no êxito e os documentos exigidos.', modalidadeT: 'Modalidade do projeto',
      chancelaPend: 'Sem chancela por enquanto: faltam {n} itens obrigatórios (*). Sem eles o anúncio não vai ao ar.', chancelaOk: 'Itens obrigatórios completos: pronto para a chancela do comitê.',
      docPergunta: 'Você compraria um imóvel à distância sem documentação?', docAlerta: 'Investidores no Brasil e no exterior só compram com segurança jurídica. Sem os documentos obrigatórios (*), o anúncio não recebe chancela. Os arquivos ficam no cofre: a matrícula só é liberada no Data Room, sob NDA, e o mandato nunca é exibido.',
      mandatoT: 'Mandato do proprietário', mandatoTxt: 'Obrigatório e por escrito para corretores e imobiliárias. Autorização verbal não é aceita. Confira se o nome de quem assina o mandato é o mesmo proprietário da matrícula.',
      donoMat: 'Proprietário que consta na matrícula *', donoMand: 'Quem assina o mandato *', confere: 'Nomes conferem: mandato compatível com a matrícula.', naoConfere: 'Os nomes não conferem. O mandato precisa ser assinado pelo proprietário da matrícula (ou procurador com poderes, enviado junto).', fase2: 'Na Fase 2, a IA lê o mandato e a matrícula e faz esta conferência automaticamente.',
      ddi: 'País / DDI', telInvalido: 'Confira o telefone: escolha o país e digite o número com DDD.', nasc: 'Data de nascimento', nDia: 'Dia', nMes: 'Mês', nAno: 'Ano', nome: 'Nome completo', razao: 'Razão social', email: 'E-mail', tel: 'Telefone com DDI', pais: 'País', senha: 'Senha (mín. 8)',
      criarBtn: 'Criar conta e continuar', entrarBtn: 'Entrar', conectado: 'Conectado como', sair: 'Sair', trocar: 'Usar outra conta',
      soInvestidor: 'Sua conta é só de investidor. Escolha um perfil de anunciante para continuar:', addPerfil: 'Adicionar perfil',
      precisaAnunciante: 'Para anunciar, marque ao menos um perfil de anunciante.',
      qualT: 'Qualificação (Nível 2)', qualTxt: 'Exigida para enviar anúncios à auditoria e para acessar o Data Room. CPF/CNPJ conferidos pelo dígito verificador; a consulta na Receita entra na Fase 2.',
      qualOk: 'Qualificação concluída — Nível 2', qualBtn: 'Validar e salvar', depois: 'Fazer depois',
      cepBusca: 'Buscando CEP…', cepOk: 'Endereço preenchido pelo CEP', cepFalha: 'CEP não encontrado — preencha manualmente.',
      tipoT: 'Que tipo de oportunidade?', trilhaA: 'Trilha A', trilhaB: 'Trilha B', categoria: 'Categoria', subcategoria: 'Subtipo', escolhaCat: 'Escolha a categoria principal', mobiliarioT: 'Mobiliário', estagioT: 'Estágio de obra', faltaSub: 'Escolha o subtipo do imóvel.', faltaMob: 'Escolha a condição de mobiliário.', faltaEst: 'Escolha o estágio de obra.',
      dadosT: 'Dados do imóvel', local: 'Localização', valores: 'Valores', situacao: 'Posse',
      mapaDica: 'Toque no mapa ou arraste o pino até o imóvel.', localizar: 'Localizar no mapa', localizando: 'Localizando…', naoAchou: 'Não encontrei esse endereço. Ajuste no mapa.',
      aprox: 'No modo aproximado, a vitrine mostra a região (~1 km), não o endereço exato.',
      detT: 'Características', finT: 'Bloco financeiro (Trilha B)',
      lastroT: 'Lastro documental', lastroTxt: 'Marque o que você já tem. Os anexos ficam registrados como referência; o cofre de documentos entra na próxima fase.',
      tenho: 'Tenho', anexar: 'Anexar', midiaT: 'Fotos e vídeo', fotosTxt: 'Até 6 fotos. A primeira é a capa. As imagens são reduzidas automaticamente.', addFotos: 'Adicionar fotos', capa: 'Capa', remover: 'Remover',
      revT: 'Revisão', completude: 'Índice de completude', faltam: 'Falta para enviar', compl: 'Complementares em aberto', tudoOk: 'Tudo pronto para a auditoria.',
      nivelPend: 'Qualificação Nível 2 pendente — necessária para enviar.', irPara: 'Ir', codigo: 'Código',
      enviado: 'Enviado para auditoria', st_rascunho: 'Rascunho', st_em_auditoria: 'Em auditoria', st_ajuste_solicitado: 'Ajuste solicitado', st_publicado: 'Publicado', st_concluido: 'Concluído',
      editar: 'Continuar editando', corrigir: 'Corrigir e reenviar', descartar: 'Descartar', verVitrine: 'Ver na vitrine', concluir: 'Marcar como concluído',
      simAprovar: 'Simular aprovação', simAjuste: 'Simular pedido de ajuste', simNota: 'Demonstração: simula a decisão do comitê de auditoria.',
      vazio: 'Você ainda não tem anúncios.', publicadoOk: 'Anúncio publicado na vitrine como Validado.', descartado: 'Rascunho descartado.', concluidoOk: 'Anúncio concluído e retirado da vitrine.',
      notaAjuste: 'Envie a matrícula atualizada (emitida há menos de 30 dias).', sim: 'Sim', nao: 'Não', selecione: 'Selecione…', obrig: 'obrigatório'
    },
    en: {
      solicBtn: "Request a change or removal",
      solicT: "What do you need?",
      solicAlt: "Change data, photos or price",
      solicRem: "Remove the listing",
      solicMsg: "Describe what should change (e.g. the correct price is R$ 900,000) or the reason for removal.",
      solicEnv: "Send to the committee",
      solicCanc: "Cancel",
      solicOk: "Request sent to the committee",
      solicAb: "Request sent to the committee, awaiting action.",
      solicAt: "Handled by the committee",
      solicNota: "The committee makes the change or removal for you and will contact you if needed. Your listing stays live until then.",
      st_solicitacao_alterar: "Change requested",
      st_solicitacao_remover: "Removal requested",
      st_removido_pelo_comite: "Removed by the committee",
      st_alterado_pelo_comite: "Changed by the committee",
      aguardando: 'Awaiting the audit committee decision.', propostas: 'Offers (LOI)', semPropostas: 'No offers yet.', aceitar: 'Accept', recusar: 'Decline', loi_enviada: 'New', loi_aceita: 'Accepted', loi_recusada: 'Declined', acessoT: 'Investor access', acessoTxt: 'Create your account (Level 1) and complete qualification (Level 2) to open the Data Room.', 
      area: 'Advertiser area', titulo: 'List a property', meus: 'My listings', novo: 'New listing',
      passos: ['Account', 'Qualification', 'Type', 'Details', 'Features', 'Documents & media', 'Review'],
      voltar: 'Back', continuar: 'Continue', salvar: 'Save draft', enviar: 'Submit for audit', fechar: 'Close', passoDe: 'Step {a} of {b}',
      salvo: 'Draft saved', demo: 'Demo: data stays in this browser only.',
      contaT: 'Your account', contaTxt: 'Create your advertiser account (Level 1). Full qualification (Level 2) is the next step.',
      criar: 'Create account', entrar: 'I have an account', pf: 'Individual', pj: 'Company', perfis: 'Profiles (choose one or more)',
      p_investidor: 'Investor', p_proprietario: 'Owner', p_incorporador: 'Developer', p_corretor: 'Real estate broker', p_imobiliaria: 'Real estate agency', p_empreendedor: 'Entrepreneur / project',
      ctT: 'Contract for your profile', ctQuadro: 'Summary Table (filled in automatically from your sign-up)', ctLer: 'Read the full contract', ctAceite: 'I have read and agree to this contract and the Privacy Policy.', ctBtn: 'Accept and sign electronically',
      ctOk: 'Contract accepted on {d}', ctReg: 'Record', ctPend: 'Electronic acceptance of your profile’s contract is required before sending for the seal.', ctKyc: 'The contract is shown after qualification (KYC).', ctPerfil: 'Choose "List as" (and the project type, for projects) to see the contract.',
      ctLei: 'Acceptance is recorded with date, time, IP and user ID (MP 2.200-2/2001 and Law 14.063/2020).', ctMarque: 'Tick the contract acceptance.',
      anunciarComo: 'List as', anunciarComoTxt: 'Your profile sets the contract, the success fee and the required documents.', modalidadeT: 'Project type',
      chancelaPend: 'No seal yet: {n} required items (*) are missing. Without them the listing does not go live.', chancelaOk: 'Required items complete: ready for the committee seal.',
      docPergunta: 'Would you buy a property from abroad without its documents?', docAlerta: 'Investors in Brazil and abroad only buy with legal certainty. Without the required documents (*), the listing gets no seal. Files stay in the vault: the deed is released only in the Data Room under NDA, and the mandate is never shown.',
      mandatoT: 'Owner’s mandate', mandatoTxt: 'Required, in writing, for brokers and agencies. Verbal authorization is not accepted. Check that the person signing the mandate is the owner on the title deed.',
      donoMat: 'Owner named on the title deed *', donoMand: 'Person signing the mandate *', confere: 'Names match: mandate consistent with the title deed.', naoConfere: 'Names do not match. The mandate must be signed by the owner on the deed (or an attorney-in-fact, with the power of attorney attached).', fase2: 'In Phase 2, AI reads the mandate and the deed and runs this check automatically.',
      ddi: 'Country / code', telInvalido: 'Check the phone: choose the country and type the number with area code.', nasc: 'Date of birth', nDia: 'Day', nMes: 'Month', nAno: 'Year', nome: 'Full name', razao: 'Company name', email: 'E-mail', tel: 'Phone with country code', pais: 'Country', senha: 'Password (min. 8)',
      criarBtn: 'Create account and continue', entrarBtn: 'Sign in', conectado: 'Signed in as', sair: 'Sign out', trocar: 'Use another account',
      soInvestidor: 'Your account is investor-only. Choose an advertiser profile to continue:', addPerfil: 'Add profile',
      precisaAnunciante: 'To advertise, select at least one advertiser profile.',
      qualT: 'Qualification (Level 2)', qualTxt: 'Required to submit listings for audit and to access the Data Room. CPF/CNPJ are checked by check digit; registry lookup comes in Phase 2.',
      qualOk: 'Qualification complete — Level 2', qualBtn: 'Validate and save', depois: 'Do it later',
      cepBusca: 'Looking up postcode…', cepOk: 'Address filled from postcode', cepFalha: 'Postcode not found — fill in manually.',
      tipoT: 'What kind of opportunity?', trilhaA: 'Track A', trilhaB: 'Track B', categoria: 'Category', subcategoria: 'Property type', escolhaCat: 'Choose the main category', mobiliarioT: 'Furnishing', estagioT: 'Construction stage', faltaSub: 'Choose the property type.', faltaMob: 'Choose the furnishing condition.', faltaEst: 'Choose the construction stage.',
      dadosT: 'Property details', local: 'Location', valores: 'Pricing', situacao: 'Possession',
      mapaDica: 'Tap the map or drag the pin to the property.', localizar: 'Find on map', localizando: 'Locating…', naoAchou: 'Address not found. Adjust on the map.',
      aprox: 'In approximate mode, the showcase shows the area (~1 km), not the exact address.',
      detT: 'Features', finT: 'Financial block (Track B)',
      lastroT: 'Title documents', lastroTxt: 'Tick what you already have. Attachments are recorded as references; the document vault comes next phase.',
      tenho: 'I have it', anexar: 'Attach', midiaT: 'Photos and video', fotosTxt: 'Up to 6 photos. The first is the cover. Images are resized automatically.', addFotos: 'Add photos', capa: 'Cover', remover: 'Remove',
      revT: 'Review', completude: 'Completeness index', faltam: 'Missing to submit', compl: 'Optional fields open', tudoOk: 'Ready for audit.',
      nivelPend: 'Level 2 qualification pending — required to submit.', irPara: 'Go', codigo: 'Code',
      enviado: 'Submitted for audit', st_rascunho: 'Draft', st_em_auditoria: 'In audit', st_ajuste_solicitado: 'Changes requested', st_publicado: 'Published', st_concluido: 'Closed',
      editar: 'Keep editing', corrigir: 'Fix and resubmit', descartar: 'Discard', verVitrine: 'View in showcase', concluir: 'Mark as closed',
      simAprovar: 'Simulate approval', simAjuste: 'Simulate change request', simNota: 'Demo: simulates the audit committee decision.',
      vazio: 'You have no listings yet.', publicadoOk: 'Listing published as Validated.', descartado: 'Draft discarded.', concluidoOk: 'Listing closed and removed from the showcase.',
      notaAjuste: 'Send the updated title deed (issued less than 30 days ago).', sim: 'Yes', nao: 'No', selecione: 'Select…', obrig: 'required'
    },
    es: {
      solicBtn: "Solicitar cambio o retiro",
      solicT: "¿Qué necesita?",
      solicAlt: "Cambiar datos, fotos o precio",
      solicRem: "Retirar el anuncio",
      solicMsg: "Describa qué debe cambiar (p. ej., el valor correcto es R$ 900.000) o el motivo del retiro.",
      solicEnv: "Enviar al comité",
      solicCanc: "Cancelar",
      solicOk: "Solicitud enviada al comité",
      solicAb: "Solicitud enviada al comité, en espera de atención.",
      solicAt: "Atendida por el comité",
      solicNota: "El comité hace el cambio o el retiro por usted y le contactará si necesita algo. Su anuncio sigue publicado hasta entonces.",
      st_solicitacao_alterar: "Pidió cambio",
      st_solicitacao_remover: "Pidió retiro",
      st_removido_pelo_comite: "Retirado por el comité",
      st_alterado_pelo_comite: "Modificado por el comité",
      aguardando: 'Esperando la decisión del comité de auditoría.', propostas: 'Propuestas (LOI)', semPropostas: 'Aún no hay propuestas.', aceitar: 'Aceptar', recusar: 'Rechazar', loi_enviada: 'Nueva', loi_aceita: 'Aceptada', loi_recusada: 'Rechazada', acessoT: 'Acceso del inversor', acessoTxt: 'Cree su cuenta (Nivel 1) y complete la calificación (Nivel 2) para abrir el Data Room.', 
      area: 'Área del anunciante', titulo: 'Anunciar inmueble', meus: 'Mis anuncios', novo: 'Nuevo anuncio',
      passos: ['Cuenta', 'Calificación', 'Tipo', 'Datos', 'Detalles', 'Documentos y medios', 'Revisión'],
      voltar: 'Volver', continuar: 'Continuar', salvar: 'Guardar borrador', enviar: 'Enviar a auditoría', fechar: 'Cerrar', passoDe: 'Paso {a} de {b}',
      salvo: 'Borrador guardado', demo: 'Demostración: los datos quedan solo en este navegador.',
      contaT: 'Su cuenta', contaTxt: 'Cree su cuenta de anunciante (Nivel 1). La calificación completa (Nivel 2) es el siguiente paso.',
      criar: 'Crear cuenta', entrar: 'Ya tengo cuenta', pf: 'Persona física', pj: 'Persona jurídica', perfis: 'Perfiles (puede elegir más de uno)',
      p_investidor: 'Inversor', p_proprietario: 'Propietario', p_incorporador: 'Promotora', p_corretor: 'Corredor de inmuebles', p_imobiliaria: 'Inmobiliaria', p_empreendedor: 'Emprendedor / proyecto',
      ctT: 'Contrato de su perfil', ctQuadro: 'Cuadro Resumen (completado automáticamente con su registro)', ctLer: 'Leer el contrato completo', ctAceite: 'He leído y acepto este contrato y la Política de Privacidad.', ctBtn: 'Aceptar y firmar electrónicamente',
      ctOk: 'Contrato aceptado el {d}', ctReg: 'Registro', ctPend: 'Falta la aceptación electrónica del contrato de su perfil para enviar al sello.', ctKyc: 'El contrato se presenta después de la calificación (KYC).', ctPerfil: 'Elija "Anunciar como" (y la modalidad, si es proyecto) para ver el contrato.',
      ctLei: 'La aceptación queda registrada con fecha, hora, IP e ID del usuario (MP 2.200-2/2001 y Ley 14.063/2020).', ctMarque: 'Marque la aceptación del contrato.',
      anunciarComo: 'Anunciar como', anunciarComoTxt: 'El perfil define el contrato, la remuneración por éxito y los documentos exigidos.', modalidadeT: 'Modalidad del proyecto',
      chancelaPend: 'Aún sin sello: faltan {n} ítems obligatorios (*). Sin ellos el anuncio no se publica.', chancelaOk: 'Ítems obligatorios completos: listo para el sello del comité.',
      docPergunta: '¿Compraría un inmueble a distancia sin documentación?', docAlerta: 'Los inversores en Brasil y en el exterior solo compran con seguridad jurídica. Sin los documentos obligatorios (*), el anuncio no recibe el sello. Los archivos quedan en la bóveda: la matrícula solo se libera en el Data Room, bajo NDA, y el mandato nunca se muestra.',
      mandatoT: 'Mandato del propietario', mandatoTxt: 'Obligatorio y por escrito para corredores e inmobiliarias. La autorización verbal no se acepta. Verifique que quien firma el mandato sea el propietario de la matrícula.',
      donoMat: 'Propietario que figura en la matrícula *', donoMand: 'Quién firma el mandato *', confere: 'Los nombres coinciden: mandato compatible con la matrícula.', naoConfere: 'Los nombres no coinciden. El mandato debe firmarlo el propietario de la matrícula (o un apoderado, con el poder adjunto).', fase2: 'En la Fase 2, la IA lee el mandato y la matrícula y hace esta verificación automáticamente.',
      ddi: 'País / prefijo', telInvalido: 'Revise el teléfono: elija el país y escriba el número con código de área.', nasc: 'Fecha de nacimiento', nDia: 'Día', nMes: 'Mes', nAno: 'Año', nome: 'Nombre completo', razao: 'Razón social', email: 'Correo', tel: 'Teléfono con prefijo', pais: 'País', senha: 'Contraseña (mín. 8)',
      criarBtn: 'Crear cuenta y continuar', entrarBtn: 'Entrar', conectado: 'Conectado como', sair: 'Salir', trocar: 'Usar otra cuenta',
      soInvestidor: 'Su cuenta es solo de inversor. Elija un perfil de anunciante para continuar:', addPerfil: 'Añadir perfil',
      precisaAnunciante: 'Para anunciar, elija al menos un perfil de anunciante.',
      qualT: 'Calificación (Nivel 2)', qualTxt: 'Necesaria para enviar anuncios a auditoría y acceder al Data Room. CPF/CNPJ se verifican por dígito; la consulta registral llega en la Fase 2.',
      qualOk: 'Calificación completa — Nivel 2', qualBtn: 'Validar y guardar', depois: 'Hacerlo después',
      cepBusca: 'Buscando código postal…', cepOk: 'Dirección completada por el código postal', cepFalha: 'Código postal no encontrado — complete a mano.',
      tipoT: '¿Qué tipo de oportunidad?', trilhaA: 'Vía A', trilhaB: 'Vía B', categoria: 'Categoría', subcategoria: 'Subtipo', escolhaCat: 'Elige la categoría principal', mobiliarioT: 'Mobiliario', estagioT: 'Etapa de obra', faltaSub: 'Elige el subtipo del inmueble.', faltaMob: 'Elige la condición del mobiliario.', faltaEst: 'Elige la etapa de obra.',
      dadosT: 'Datos del inmueble', local: 'Ubicación', valores: 'Valores', situacao: 'Posesión',
      mapaDica: 'Toque el mapa o arrastre el pin hasta el inmueble.', localizar: 'Ubicar en el mapa', localizando: 'Ubicando…', naoAchou: 'No encontré esa dirección. Ajuste en el mapa.',
      aprox: 'En modo aproximado, la vitrina muestra la zona (~1 km), no la dirección exacta.',
      detT: 'Características', finT: 'Bloque financiero (Vía B)',
      lastroT: 'Respaldo documental', lastroTxt: 'Marque lo que ya tiene. Los adjuntos quedan como referencia; la bóveda de documentos llega en la próxima fase.',
      tenho: 'Lo tengo', anexar: 'Adjuntar', midiaT: 'Fotos y video', fotosTxt: 'Hasta 6 fotos. La primera es la portada. Las imágenes se reducen automáticamente.', addFotos: 'Añadir fotos', capa: 'Portada', remover: 'Quitar',
      revT: 'Revisión', completude: 'Índice de completitud', faltam: 'Falta para enviar', compl: 'Complementarios abiertos', tudoOk: 'Todo listo para la auditoría.',
      nivelPend: 'Calificación Nivel 2 pendiente — necesaria para enviar.', irPara: 'Ir', codigo: 'Código',
      enviado: 'Enviado a auditoría', st_rascunho: 'Borrador', st_em_auditoria: 'En auditoría', st_ajuste_solicitado: 'Ajuste solicitado', st_publicado: 'Publicado', st_concluido: 'Concluido',
      editar: 'Seguir editando', corrigir: 'Corregir y reenviar', descartar: 'Descartar', verVitrine: 'Ver en la vitrina', concluir: 'Marcar como concluido',
      simAprovar: 'Simular aprobación', simAjuste: 'Simular pedido de ajuste', simNota: 'Demostración: simula la decisión del comité de auditoría.',
      vazio: 'Aún no tiene anuncios.', publicadoOk: 'Anuncio publicado como Validado.', descartado: 'Borrador descartado.', concluidoOk: 'Anuncio concluido y retirado de la vitrina.',
      notaAjuste: 'Envíe la matrícula actualizada (emitida hace menos de 30 días).', sim: 'Sí', nao: 'No', selecione: 'Seleccione…', obrig: 'obligatorio'
    },
    ar: {
      solicBtn: "طلب تعديل أو إزالة",
      solicT: "ماذا تحتاج؟",
      solicAlt: "تعديل البيانات أو الصور أو السعر",
      solicRem: "إزالة الإعلان",
      solicMsg: "صف ما يجب تغييره (مثلاً: السعر الصحيح 900,000 ريال) أو سبب الإزالة.",
      solicEnv: "إرسال إلى اللجنة",
      solicCanc: "إلغاء",
      solicOk: "تم إرسال الطلب إلى اللجنة",
      solicAb: "تم إرسال الطلب إلى اللجنة وهو بانتظار المعالجة.",
      solicAt: "عالجته اللجنة",
      solicNota: "تجري اللجنة التعديل أو الإزالة نيابةً عنك وتتواصل معك عند الحاجة. يبقى إعلانك منشورًا حتى ذلك الحين.",
      st_solicitacao_alterar: "طلب تعديل",
      st_solicitacao_remover: "طلب إزالة",
      st_removido_pelo_comite: "أزالته اللجنة",
      st_alterado_pelo_comite: "عدّلته اللجنة",
      aguardando: 'بانتظار قرار لجنة التدقيق.', propostas: 'العروض (LOI)', semPropostas: 'لا توجد عروض بعد.', aceitar: 'قبول', recusar: 'رفض', loi_enviada: 'جديد', loi_aceita: 'مقبول', loi_recusada: 'مرفوض', acessoT: 'وصول المستثمر', acessoTxt: 'أنشئ حسابك (المستوى 1) وأكمل التأهيل (المستوى 2) لفتح غرفة البيانات.', 
      area: 'منطقة المعلن', titulo: 'أعلن عن عقار', meus: 'إعلاناتي', novo: 'إعلان جديد',
      passos: ['الحساب', 'التأهيل', 'النوع', 'البيانات', 'التفاصيل', 'المستندات والوسائط', 'المراجعة'],
      voltar: 'رجوع', continuar: 'متابعة', salvar: 'حفظ المسودة', enviar: 'إرسال للتدقيق', fechar: 'إغلاق', passoDe: 'الخطوة {a} من {b}',
      salvo: 'تم حفظ المسودة', demo: 'عرض تجريبي: البيانات تبقى في هذا المتصفح فقط.',
      contaT: 'حسابك', contaTxt: 'أنشئ حساب المعلن (المستوى 1). التأهيل الكامل (المستوى 2) في الخطوة التالية.',
      criar: 'إنشاء حساب', entrar: 'لدي حساب', pf: 'شخص طبيعي', pj: 'شركة', perfis: 'الملفات (يمكن اختيار أكثر من واحد)',
      p_investidor: 'مستثمر', p_proprietario: 'مالك', p_incorporador: 'مطوّر عقاري', p_corretor: 'وسيط عقاري', p_imobiliaria: 'وكالة عقارية', p_empreendedor: 'رائد أعمال / مشروع',
      ctT: 'عقد ملفك', ctQuadro: 'جدول الملخص (يُملأ تلقائيًا من تسجيلك)', ctLer: 'قراءة العقد كاملًا', ctAceite: 'قرأت وأوافق على هذا العقد وعلى سياسة الخصوصية.', ctBtn: 'القبول والتوقيع إلكترونيًا',
      ctOk: 'تم قبول العقد في {d}', ctReg: 'السجل', ctPend: 'يلزم القبول الإلكتروني لعقد ملفك قبل الإرسال للختم.', ctKyc: 'يُعرض العقد بعد التأهيل (KYC).', ctPerfil: 'اختر «الإعلان بصفة» (ونوع المشروع للمشاريع) لعرض العقد.',
      ctLei: 'يُسجَّل القبول بالتاريخ والوقت وعنوان IP ومعرّف المستخدم (MP 2.200-2/2001 والقانون 14.063/2020).', ctMarque: 'ضع علامة على قبول العقد.',
      anunciarComo: 'الإعلان بصفة', anunciarComoTxt: 'يحدد الملف العقد ورسوم المنصة والتكنولوجيا والمستندات المطلوبة.', modalidadeT: 'نوع المشروع',
      chancelaPend: 'بلا ختم حتى الآن: تنقص {n} عناصر إلزامية (*). بدونها لا يُنشر الإعلان.', chancelaOk: 'العناصر الإلزامية مكتملة: جاهز لختم اللجنة.',
      docPergunta: 'هل تشتري عقارًا عن بُعد دون مستندات؟', docAlerta: 'المستثمرون في البرازيل وخارجها لا يشترون إلا مع أمان قانوني. دون المستندات الإلزامية (*) لا يحصل الإعلان على الختم. تبقى الملفات في الخزنة: يُتاح السند فقط في غرفة البيانات بموجب اتفاقية سرية، ولا يُعرض التفويض أبدًا.',
      mandatoT: 'تفويض المالك', mandatoTxt: 'إلزامي ومكتوب للوسطاء والوكالات. الإذن الشفهي غير مقبول. تأكد أن من يوقّع التفويض هو المالك المذكور في السند.',
      donoMat: 'المالك المذكور في السند *', donoMand: 'من يوقّع التفويض *', confere: 'الأسماء متطابقة: التفويض متوافق مع السند.', naoConfere: 'الأسماء غير متطابقة. يجب أن يوقّع التفويض مالك السند (أو وكيل مع إرفاق الوكالة).', fase2: 'في المرحلة 2، يقرأ الذكاء الاصطناعي التفويض والسند ويجري هذا التحقق تلقائيًا.',
      ddi: 'الدولة / الرمز', telInvalido: 'تحقق من الهاتف: اختر الدولة واكتب الرقم مع رمز المنطقة.', nasc: 'تاريخ الميلاد', nDia: 'اليوم', nMes: 'الشهر', nAno: 'السنة', nome: 'الاسم الكامل', razao: 'اسم الشركة', email: 'البريد الإلكتروني', tel: 'الهاتف مع رمز الدولة', pais: 'الدولة', senha: 'كلمة المرور (8 على الأقل)',
      criarBtn: 'إنشاء الحساب والمتابعة', entrarBtn: 'دخول', conectado: 'متصل باسم', sair: 'خروج', trocar: 'استخدام حساب آخر',
      soInvestidor: 'حسابك للمستثمر فقط. اختر ملف معلن للمتابعة:', addPerfil: 'إضافة ملف',
      precisaAnunciante: 'للإعلان، اختر ملف معلن واحدًا على الأقل.',
      qualT: 'التأهيل (المستوى 2)', qualTxt: 'مطلوب لإرسال الإعلانات للتدقيق ودخول غرفة البيانات. يتم التحقق من CPF/CNPJ برقم التحقق؛ الاستعلام الرسمي في المرحلة 2.',
      qualOk: 'اكتمل التأهيل — المستوى 2', qualBtn: 'تحقق واحفظ', depois: 'لاحقًا',
      cepBusca: 'جارٍ البحث عن الرمز البريدي…', cepOk: 'تم ملء العنوان من الرمز البريدي', cepFalha: 'لم يتم العثور على الرمز — املأ يدويًا.',
      tipoT: 'ما نوع الفرصة؟', trilhaA: 'المسار A', trilhaB: 'المسار B', categoria: 'الفئة', subcategoria: 'النوع الفرعي', escolhaCat: 'اختر الفئة الرئيسية', mobiliarioT: 'الأثاث', estagioT: 'مرحلة البناء', faltaSub: 'اختر النوع الفرعي للعقار.', faltaMob: 'اختر حالة الأثاث.', faltaEst: 'اختر مرحلة البناء.',
      dadosT: 'بيانات العقار', local: 'الموقع', valores: 'القيم', situacao: 'الحيازة',
      mapaDica: 'المس الخريطة أو اسحب الدبوس إلى العقار.', localizar: 'حدد على الخريطة', localizando: 'جارٍ التحديد…', naoAchou: 'لم أجد العنوان. عدّل على الخريطة.',
      aprox: 'في الوضع التقريبي، تعرض الواجهة المنطقة (~1 كم) وليس العنوان الدقيق.',
      detT: 'المواصفات', finT: 'الكتلة المالية (المسار B)',
      lastroT: 'المستندات', lastroTxt: 'حدد ما لديك. تُسجَّل المرفقات كمرجع؛ خزنة المستندات في المرحلة القادمة.',
      tenho: 'لدي', anexar: 'إرفاق', midiaT: 'الصور والفيديو', fotosTxt: 'حتى 6 صور. الأولى هي الغلاف. يتم تصغير الصور تلقائيًا.', addFotos: 'إضافة صور', capa: 'الغلاف', remover: 'إزالة',
      revT: 'المراجعة', completude: 'مؤشر الاكتمال', faltam: 'المتبقي للإرسال', compl: 'حقول اختيارية مفتوحة', tudoOk: 'جاهز للتدقيق.',
      nivelPend: 'تأهيل المستوى 2 معلق — مطلوب للإرسال.', irPara: 'اذهب', codigo: 'الرمز',
      enviado: 'أُرسل للتدقيق', st_rascunho: 'مسودة', st_em_auditoria: 'قيد التدقيق', st_ajuste_solicitado: 'تعديل مطلوب', st_publicado: 'منشور', st_concluido: 'مكتمل',
      editar: 'متابعة التحرير', corrigir: 'صحح وأعد الإرسال', descartar: 'تجاهل', verVitrine: 'عرض في الواجهة', concluir: 'وضع علامة مكتمل',
      simAprovar: 'محاكاة الموافقة', simAjuste: 'محاكاة طلب تعديل', simNota: 'عرض تجريبي: يحاكي قرار لجنة التدقيق.',
      vazio: 'ليس لديك إعلانات بعد.', publicadoOk: 'تم نشر الإعلان كـ "موثّق".', descartado: 'تم تجاهل المسودة.', concluidoOk: 'اكتمل الإعلان وأُزيل من الواجهة.',
      notaAjuste: 'أرسل سند الملكية المحدّث (صادر منذ أقل من 30 يومًا).', sim: 'نعم', nao: 'لا', selecione: 'اختر…', obrig: 'إلزامي'
    }
  };
  // ---------- Bloco C: Anunciar em 3 etapas (Pacote → Dados e KYC → Pagamento) ----------
  Object.assign(UI.pt, {
    passos: ['Conta', 'KYC', 'Tipo', 'Dados', 'Detalhes', 'Lastro e mídia', 'Resumo'],
    etapas: ['Pacote', 'Dados e KYC', 'Pagamento'], etapaDe: 'Etapa {a} de 3',
    pkT: 'Escolha sua modalidade', pkTese: 'Todo anúncio já conta com inteligência preditiva e comportamental e busca ativa de compradores, investidores e parceiros no Brasil e nos polos internacionais. Não existe taxa básica para ligar o motor da plataforma.',
    pkPerfil: 'Seu perfil', pkSouImob: 'Você é', pkFaixa: 'Pacote / faixa', pkModal: 'Modalidades', pkPrazo: 'Prazo do contrato', pkAcel: 'Aceleração (opcional)', pkSemAcel: 'Sem aceleração',
    pkAcelTxt: 'Mais visibilidade e pressão de campanha por uma janela de tempo. Cobrada à parte, sem duplicar taxas de fechamento nem os {tx} do VGV.',
    pkPorAnuncio: '/imóvel · mês', pkTotalPacote: 'Total do pacote (média): {v}/mês', pkValorAnuncio: 'Valor por anúncio', pkMes: '/mês', pkMes1: '1 mês', pkMeses: '{n} meses', pkMensal: 'Mensal', pkTrimestral: 'Trimestral', pkLongo: 'longo prazo', pkPorImovel: '≈ {v} por imóvel', pkXml: 'Integração XML / feed', pkAPartir: 'a partir de',
    pkRegras: 'Regras de fechamento do seu perfil', pkDocs: 'Documentos que serão exigidos', pkValor: 'Demonstrativo', pkEntrada: 'Entrada / curadoria', pkMensalidade: 'Mensalidade', pkMensalCur: 'conforme o porte do projeto (definida na curadoria)',
    pkAcelV: 'Aceleração', pkAgora: 'Primeira cobrança', pkContrato: 'Total do contrato ({n} meses)', pkRef: 'Valores de referência do Modelo Comercial 2026. A cobrança só começa quando o pagamento online estiver ativo.',
    pkOkChk: 'Li as regras do meu perfil e confirmo este pacote.', pkOkBtn: 'OK, confirmar pacote', pkFaltaPacote: 'Escolha o pacote ou a modalidade.', pkFaltaPrazo: 'Escolha o prazo do contrato.', pkFaltaOk: 'Marque a confirmação das regras para continuar.',
    pkAlterar: 'Alterar pacote', pkConfirmado: 'Pacote confirmado', pkPendente: 'Escolha e confirme o pacote (Etapa 1) para enviar o anúncio.', pkIr: 'Escolher pacote',
    kycT: 'Varredura KYC', kycTxt: 'Verificação de identidade e regularidade, exigida antes do pagamento.', kycDoc: 'Documento (CPF/CNPJ) válido: dígito verificador conferido', kycCad: 'Dados cadastrais e endereço completos',
    kycPep: 'PEP e origem dos recursos declarados', kycCreci: 'CRECI informado: consulta no CRECI / COFECI feita pelo comitê', kycListas: 'Listas restritivas, sanções e biometria', kycFase2: 'em breve',
    regioes: 'Regiões de atuação', cargo: 'Cargo do representante',
    pgT: 'Formas de pagamento', pgBreve: 'Em breve', pgTxt: 'O pagamento online entra na próxima fase da plataforma. Nada é cobrado agora: o anúncio segue para a chancela do comitê e a cobrança começa quando o pagamento estiver ativo.',
    pg_pix: 'QR Code e código copia e cola, com confirmação automática', pg_cartao: 'À vista ou parcelado, conforme o plano', pg_boleto: 'Com vencimento e baixa automática na compensação', pg_ted: 'Para pacotes corporativos e empreendimentos',
    pgKyc: 'Conclua a varredura KYC para liberar o pagamento.', pgQr: 'QR Code disponível em breve'
  });
  Object.assign(UI.en, {
    passos: ['Account', 'KYC', 'Type', 'Details', 'Features', 'Documents & media', 'Summary'],
    etapas: ['Package', 'Details & KYC', 'Payment'], etapaDe: 'Stage {a} of 3',
    pkT: 'Choose your model', pkTese: 'Every listing already includes predictive and behavioural intelligence and active search for buyers, investors and partners in Brazil and the international hubs. There is no basic fee to switch the platform engine on.',
    pkPerfil: 'Your profile', pkSouImob: 'You are', pkFaixa: 'Package / tier', pkModal: 'Models', pkPrazo: 'Contract term', pkAcel: 'Acceleration (optional)', pkSemAcel: 'No acceleration',
    pkAcelTxt: 'More visibility and campaign pressure for a time window. Charged separately, without duplicating closing fees or the {tx} of GDV.',
    pkPorAnuncio: '/property · month', pkTotalPacote: 'Package total (average): {v}/month', pkValorAnuncio: 'Price per listing', pkMes: '/month', pkMes1: '1 month', pkMeses: '{n} months', pkMensal: 'Monthly', pkTrimestral: 'Quarterly', pkLongo: 'long term', pkPorImovel: '≈ {v} per property', pkXml: 'XML / feed integration', pkAPartir: 'from',
    pkRegras: 'Closing rules for your profile', pkDocs: 'Documents that will be required', pkValor: 'Breakdown', pkEntrada: 'Entry / curation', pkMensalidade: 'Monthly fee', pkMensalCur: 'according to project size (set at curation)',
    pkAcelV: 'Acceleration', pkAgora: 'First charge', pkContrato: 'Contract total ({n} months)', pkRef: 'Reference values from the 2026 Commercial Model. Charging starts only when online payment is live.',
    pkOkChk: 'I have read the rules for my profile and confirm this package.', pkOkBtn: 'OK, confirm package', pkFaltaPacote: 'Choose the package or model.', pkFaltaPrazo: 'Choose the contract term.', pkFaltaOk: 'Tick the confirmation of the rules to continue.',
    pkAlterar: 'Change package', pkConfirmado: 'Package confirmed', pkPendente: 'Choose and confirm the package (Stage 1) to submit the listing.', pkIr: 'Choose package',
    kycT: 'KYC screening', kycTxt: 'Identity and compliance check, required before payment.', kycDoc: 'Valid ID (CPF/CNPJ): check digit verified', kycCad: 'Registration data and address complete',
    kycPep: 'PEP status and source of funds declared', kycCreci: 'CRECI provided: CRECI / COFECI check done by the committee', kycListas: 'Restricted lists, sanctions and biometrics', kycFase2: 'coming soon',
    regioes: 'Areas of operation', cargo: 'Representative’s position',
    pgT: 'Payment methods', pgBreve: 'Coming soon', pgTxt: 'Online payment arrives in the next phase of the platform. Nothing is charged now: the listing goes to the committee for its seal and charging starts when payment is live.',
    pg_pix: 'QR code and copy-and-paste code, with automatic confirmation', pg_cartao: 'Single payment or instalments, per plan', pg_boleto: 'With due date and automatic settlement', pg_ted: 'For corporate packages and developments',
    pgKyc: 'Complete the KYC screening to unlock payment.', pgQr: 'QR code available soon'
  });
  Object.assign(UI.es, {
    passos: ['Cuenta', 'KYC', 'Tipo', 'Datos', 'Detalles', 'Documentos y medios', 'Resumen'],
    etapas: ['Paquete', 'Datos y KYC', 'Pago'], etapaDe: 'Etapa {a} de 3',
    pkT: 'Elija su modalidad', pkTese: 'Todo anuncio ya cuenta con inteligencia predictiva y conductual y búsqueda activa de compradores, inversores y socios en Brasil y en los polos internacionales. No existe una tarifa básica para encender el motor de la plataforma.',
    pkPerfil: 'Su perfil', pkSouImob: 'Usted es', pkFaixa: 'Paquete / rango', pkModal: 'Modalidades', pkPrazo: 'Plazo del contrato', pkAcel: 'Aceleración (opcional)', pkSemAcel: 'Sin aceleración',
    pkAcelTxt: 'Más visibilidad y presión de campaña durante una ventana de tiempo. Se cobra aparte, sin duplicar tasas de cierre ni el {tx} del VGV.',
    pkPorAnuncio: '/inmueble · mes', pkTotalPacote: 'Total del paquete (promedio): {v}/mes', pkValorAnuncio: 'Valor por anuncio', pkMes: '/mes', pkMes1: '1 mes', pkMeses: '{n} meses', pkMensal: 'Mensual', pkTrimestral: 'Trimestral', pkLongo: 'largo plazo', pkPorImovel: '≈ {v} por inmueble', pkXml: 'Integración XML / feed', pkAPartir: 'desde',
    pkRegras: 'Reglas de cierre de su perfil', pkDocs: 'Documentos que se exigirán', pkValor: 'Detalle', pkEntrada: 'Entrada / curaduría', pkMensalidade: 'Mensualidad', pkMensalCur: 'según el tamaño del proyecto (definida en la curaduría)',
    pkAcelV: 'Aceleración', pkAgora: 'Primer cobro', pkContrato: 'Total del contrato ({n} meses)', pkRef: 'Valores de referencia del Modelo Comercial 2026. El cobro empieza solo cuando el pago en línea esté activo.',
    pkOkChk: 'He leído las reglas de mi perfil y confirmo este paquete.', pkOkBtn: 'OK, confirmar paquete', pkFaltaPacote: 'Elija el paquete o la modalidad.', pkFaltaPrazo: 'Elija el plazo del contrato.', pkFaltaOk: 'Marque la confirmación de las reglas para continuar.',
    pkAlterar: 'Cambiar paquete', pkConfirmado: 'Paquete confirmado', pkPendente: 'Elija y confirme el paquete (Etapa 1) para enviar el anuncio.', pkIr: 'Elegir paquete',
    kycT: 'Verificación KYC', kycTxt: 'Verificación de identidad y regularidad, exigida antes del pago.', kycDoc: 'Documento (CPF/CNPJ) válido: dígito verificador comprobado', kycCad: 'Datos de registro y dirección completos',
    kycPep: 'PEP y origen de los fondos declarados', kycCreci: 'CRECI informado: consulta en CRECI / COFECI hecha por el comité', kycListas: 'Listas restrictivas, sanciones y biometría', kycFase2: 'próximamente',
    regioes: 'Regiones de actuación', cargo: 'Cargo del representante',
    pgT: 'Formas de pago', pgBreve: 'Próximamente', pgTxt: 'El pago en línea llega en la próxima fase de la plataforma. No se cobra nada ahora: el anuncio pasa a la validación del comité y el cobro empieza cuando el pago esté activo.',
    pg_pix: 'Código QR y código copia y pega, con confirmación automática', pg_cartao: 'Al contado o a plazos, según el plan', pg_boleto: 'Con vencimiento y conciliación automática', pg_ted: 'Para paquetes corporativos y emprendimientos',
    pgKyc: 'Complete la verificación KYC para habilitar el pago.', pgQr: 'Código QR disponible próximamente'
  });
  Object.assign(UI.ar, {
    passos: ['الحساب', 'اعرف عميلك', 'النوع', 'البيانات', 'التفاصيل', 'المستندات والوسائط', 'الملخص'],
    etapas: ['الباقة', 'البيانات والتحقق', 'الدفع'], etapaDe: 'المرحلة {a} من 3',
    pkT: 'اختر نموذجك', pkTese: 'كل إعلان يتضمن مسبقاً الذكاء التنبؤي والسلوكي والبحث النشط عن المشترين والمستثمرين والشركاء في البرازيل والمراكز الدولية. لا توجد رسوم أساسية لتشغيل محرك المنصة.',
    pkPerfil: 'ملفك', pkSouImob: 'أنت', pkFaixa: 'الباقة / الشريحة', pkModal: 'النماذج', pkPrazo: 'مدة العقد', pkAcel: 'التسريع (اختياري)', pkSemAcel: 'بدون تسريع',
    pkAcelTxt: 'ظهور أكبر وضغط حملة لفترة زمنية. يُحتسب منفصلاً، دون تكرار عمولات الإغلاق أو نسبة {tx} من إجمالي المبيعات.',
    pkPorAnuncio: '/عقار · شهر', pkTotalPacote: 'إجمالي الباقة (متوسط): {v}/شهر', pkValorAnuncio: 'السعر لكل إعلان', pkMes: '/شهر', pkMes1: 'شهر واحد', pkMeses: '{n} أشهر', pkMensal: 'شهري', pkTrimestral: 'ربع سنوي', pkLongo: 'طويل الأجل', pkPorImovel: '≈ {v} لكل عقار', pkXml: 'تكامل XML / تغذية', pkAPartir: 'ابتداءً من',
    pkRegras: 'قواعد الإغلاق لملفك', pkDocs: 'المستندات المطلوبة', pkValor: 'التفصيل', pkEntrada: 'الدفعة الأولى / التقييم', pkMensalidade: 'الاشتراك الشهري', pkMensalCur: 'حسب حجم المشروع (يُحدد عند التقييم)',
    pkAcelV: 'التسريع', pkAgora: 'أول دفعة', pkContrato: 'إجمالي العقد ({n} أشهر)', pkRef: 'قيم مرجعية من النموذج التجاري 2026. يبدأ التحصيل فقط عند تفعيل الدفع الإلكتروني.',
    pkOkChk: 'قرأت قواعد ملفي وأؤكد هذه الباقة.', pkOkBtn: 'موافق، تأكيد الباقة', pkFaltaPacote: 'اختر الباقة أو النموذج.', pkFaltaPrazo: 'اختر مدة العقد.', pkFaltaOk: 'ضع علامة تأكيد القواعد للمتابعة.',
    pkAlterar: 'تغيير الباقة', pkConfirmado: 'تم تأكيد الباقة', pkPendente: 'اختر الباقة وأكدها (المرحلة 1) لإرسال الإعلان.', pkIr: 'اختيار الباقة',
    kycT: 'فحص اعرف عميلك', kycTxt: 'التحقق من الهوية والانتظام، مطلوب قبل الدفع.', kycDoc: 'وثيقة (CPF/CNPJ) صالحة: تم التحقق من رقم التحقق', kycCad: 'بيانات التسجيل والعنوان مكتملة',
    kycPep: 'تم الإقرار بوضع الشخص المعرض سياسياً ومصدر الأموال', kycCreci: 'تم تقديم CRECI: تتحقق اللجنة في CRECI / COFECI', kycListas: 'القوائم المقيدة والعقوبات والقياسات الحيوية', kycFase2: 'قريباً',
    regioes: 'مناطق العمل', cargo: 'منصب الممثل',
    pgT: 'طرق الدفع', pgBreve: 'قريباً', pgTxt: 'يصل الدفع الإلكتروني في المرحلة القادمة من المنصة. لا يُحتسب أي مبلغ الآن: يذهب الإعلان إلى اعتماد اللجنة ويبدأ التحصيل عند تفعيل الدفع.',
    pg_pix: 'رمز QR ورمز نسخ ولصق مع تأكيد تلقائي', pg_cartao: 'دفعة واحدة أو أقساط حسب الخطة', pg_boleto: 'بتاريخ استحقاق وتسوية تلقائية', pg_ted: 'للباقات المؤسسية والمشاريع',
    pgKyc: 'أكمل فحص اعرف عميلك لتفعيل الدفع.', pgQr: 'رمز QR متاح قريباً'
  });
  // formulário de alteração (anunciante muda os campos do próprio anúncio e envia ao comitê, que confere e aplica)
  const ALT = {
    pt: { donoT: 'Você é o anunciante deste imóvel.', solicAbrir: 'Abrir o formulário preenchido', solicAltTxt: 'Vamos abrir o mesmo formulário do seu anúncio, já preenchido. Mude só o que precisa e envie ao comitê. Seu anúncio continua no ar até o comitê aprovar.',
      altT: 'Alteração do anúncio', altTxt: 'Tipo do imóvel, documentos e titularidade não mudam por aqui. Se precisar, fale com o comitê.', altLock: 'Bloqueado na alteração: documentos e titularidade.',
      altEnviar: 'Enviar alteração ao comitê', altNenhum: 'Você ainda não mudou nenhum campo.', altMud: 'O que você mudou', altObs: 'Observação para o comitê (opcional)', altSair: 'Cancelar alteração', altAntes: 'antes', altDepois: 'agora', altFotos: 'foto(s)', altOk: 'Alteração enviada ao comitê' },
    en: { donoT: 'You are the advertiser of this property.', solicAbrir: 'Open the pre-filled form', solicAltTxt: 'We will open the same form as your listing, already filled in. Change only what you need and send it to the committee. Your listing stays live until the committee approves.',
      altT: 'Listing change', altTxt: 'Property type, documents and ownership cannot be changed here. Contact the committee if needed.', altLock: 'Locked in a change: documents and ownership.',
      altEnviar: 'Send change to the committee', altNenhum: 'You have not changed any field yet.', altMud: 'What you changed', altObs: 'Note for the committee (optional)', altSair: 'Cancel change', altAntes: 'before', altDepois: 'now', altFotos: 'photo(s)', altOk: 'Change sent to the committee' },
    es: { donoT: 'Usted es el anunciante de este inmueble.', solicAbrir: 'Abrir el formulario completado', solicAltTxt: 'Abriremos el mismo formulario de su anuncio, ya completado. Cambie solo lo necesario y envíelo al comité. Su anuncio sigue publicado hasta que el comité lo apruebe.',
      altT: 'Cambio del anuncio', altTxt: 'El tipo de inmueble, los documentos y la titularidad no se cambian aquí. Si es necesario, hable con el comité.', altLock: 'Bloqueado en un cambio: documentos y titularidad.',
      altEnviar: 'Enviar cambio al comité', altNenhum: 'Aún no cambió ningún campo.', altMud: 'Lo que cambió', altObs: 'Nota para el comité (opcional)', altSair: 'Cancelar cambio', altAntes: 'antes', altDepois: 'ahora', altFotos: 'foto(s)', altOk: 'Cambio enviado al comité' },
    ar: { donoT: 'أنت المعلن عن هذا العقار.', solicAbrir: 'فتح النموذج المعبأ', solicAltTxt: 'سنفتح نفس نموذج إعلانك معبأً مسبقاً. غيّر ما تحتاجه فقط وأرسله إلى اللجنة. يبقى إعلانك منشوراً حتى توافق اللجنة.',
      altT: 'تعديل الإعلان', altTxt: 'لا يمكن تغيير نوع العقار والمستندات والملكية من هنا. تواصل مع اللجنة عند الحاجة.', altLock: 'مقفل في التعديل: المستندات والملكية.',
      altEnviar: 'إرسال التعديل إلى اللجنة', altNenhum: 'لم تغيّر أي حقل بعد.', altMud: 'ما الذي غيّرته', altObs: 'ملاحظة للجنة (اختياري)', altSair: 'إلغاء التعديل', altAntes: 'قبل', altDepois: 'الآن', altFotos: 'صور', altOk: 'تم إرسال التعديل إلى اللجنة' }
  };
  Object.keys(ALT).forEach(l => Object.assign(UI[l], ALT[l]));
  Object.assign(UI.pt, { pdfExtras: 'Na demonstração marcamos também: pacote, tipo do imóvel, documentos e posição no mapa. Só o valor do imóvel fica por sua conta.', pdfFotos: 'Fotos encontradas no PDF: {n}. Elas estão em "Lastro e mídia" — confira e troque se quiser.', pdfT: 'Preencher a partir de um PDF', pdfOpc: 'opcional', pdfTxt: 'Anexe um folder, uma ficha ou uma certidão do imóvel em PDF e nós preenchemos os campos que encontrarmos. Você confere e corrige tudo antes de continuar. O valor do imóvel continua por sua conta.', pdfBtn: 'Escolher PDF', pdfExemplo: 'Baixar certidão simulada de exemplo', pdfLendo: 'Lendo o PDF…', pdfOk: 'Campos preenchidos: {n}. Confira antes de continuar.', pdfMant: '{n} campo(s) já preenchido(s) por você foram mantidos.', pdfNada: 'Não encontramos dados para preencher neste PDF. Preencha manualmente.', pdfDemo: 'Certidão simulada (Sandbox): dados de demonstração.', pdfBreve: 'A leitura automática de PDFs reais estará disponível em breve. Por enquanto, preencha manualmente ou use a certidão simulada de exemplo.', pdfLimite: 'Limite diário de leituras atingido. Preencha manualmente ou tente amanhã.', pdfGrande: 'PDF grande demais (máximo de 2,5 MB).', pdfInval: 'O arquivo não parece ser um PDF.', pdfErro: 'Não conseguimos ler este PDF. Você pode preencher manualmente.', pdfLoc: 'Se o endereço foi preenchido, use "Localizar" no mapa para marcar a posição.', });
  Object.assign(UI.en, { pdfExtras: 'In the demo we also set: package, property type, documents and map position. Only the property price is left to you.', pdfFotos: 'Photos found in the PDF: {n}. They are in "Documents & media" — review and replace them if you wish.', pdfT: 'Fill in from a PDF', pdfOpc: 'optional', pdfTxt: 'Attach a brochure, data sheet or property certificate as a PDF and we fill in the fields we find. You review and correct everything before continuing. The property price stays up to you.', pdfBtn: 'Choose PDF', pdfExemplo: 'Download sample simulated certificate', pdfLendo: 'Reading the PDF…', pdfOk: 'Fields filled in: {n}. Please review before continuing.', pdfMant: '{n} field(s) you had already filled in were kept.', pdfNada: 'We found no data to fill in from this PDF. Please fill in manually.', pdfDemo: 'Simulated certificate (Sandbox): demonstration data.', pdfBreve: 'Automatic reading of real PDFs will be available soon. For now, fill in manually or use the sample simulated certificate.', pdfLimite: 'Daily reading limit reached. Fill in manually or try tomorrow.', pdfGrande: 'PDF too large (maximum 2.5 MB).', pdfInval: 'The file does not look like a PDF.', pdfErro: 'We could not read this PDF. You can fill in manually.', pdfLoc: 'If the address was filled in, use "Locate" on the map to mark the position.', });
  Object.assign(UI.es, { pdfExtras: 'En la demostración también marcamos: paquete, tipo de inmueble, documentos y posición en el mapa. Solo el precio queda de su parte.', pdfFotos: 'Fotos encontradas en el PDF: {n}. Están en "Documentos y medios" — revise y cámbielas si lo desea.', pdfT: 'Completar desde un PDF', pdfOpc: 'opcional', pdfTxt: 'Adjunte un folleto, una ficha o un certificado del inmueble en PDF y completamos los campos que encontremos. Usted revisa y corrige todo antes de continuar. El precio del inmueble queda de su parte.', pdfBtn: 'Elegir PDF', pdfExemplo: 'Descargar certificado simulado de ejemplo', pdfLendo: 'Leyendo el PDF…', pdfOk: 'Campos completados: {n}. Revise antes de continuar.', pdfMant: 'Se mantuvieron {n} campo(s) que usted ya había completado.', pdfNada: 'No encontramos datos para completar en este PDF. Complete manualmente.', pdfDemo: 'Certificado simulado (Sandbox): datos de demostración.', pdfBreve: 'La lectura automática de PDF reales estará disponible pronto. Por ahora, complete manualmente o use el certificado simulado de ejemplo.', pdfLimite: 'Se alcanzó el límite diario de lecturas. Complete manualmente o intente mañana.', pdfGrande: 'PDF demasiado grande (máximo 2,5 MB).', pdfInval: 'El archivo no parece ser un PDF.', pdfErro: 'No pudimos leer este PDF. Puede completar manualmente.', pdfLoc: 'Si se completó la dirección, use "Ubicar" en el mapa para marcar la posición.', });
  Object.assign(UI.ar, { pdfExtras: 'في العرض التجريبي حدّدنا أيضًا: الباقة ونوع العقار والمستندات وموقع الخريطة. يبقى سعر العقار عليك وحده.', pdfFotos: 'الصور الموجودة في الملف: {n}. ستجدها في «المستندات والوسائط» — راجعها واستبدلها إن رغبت.', pdfT: 'التعبئة من ملف PDF', pdfOpc: 'اختياري', pdfTxt: 'أرفق كتيبًا أو بطاقة بيانات أو شهادة العقار بصيغة PDF وسنملأ الحقول التي نجدها. ثم تراجع وتصحح كل شيء قبل المتابعة. يبقى سعر العقار عليك.', pdfBtn: 'اختيار ملف PDF', pdfExemplo: 'تنزيل شهادة تجريبية كمثال', pdfLendo: 'جارٍ قراءة الملف…', pdfOk: 'الحقول المعبأة: {n}. يرجى المراجعة قبل المتابعة.', pdfMant: 'تم الإبقاء على {n} حقل/حقول كنت قد عبأتها.', pdfNada: 'لم نجد بيانات للتعبئة في هذا الملف. عبّئ يدويًا.', pdfDemo: 'شهادة تجريبية (Sandbox): بيانات للعرض.', pdfBreve: 'ستتوفر القراءة التلقائية لملفات PDF الحقيقية قريبًا. حاليًا عبّئ يدويًا أو استخدم الشهادة التجريبية.', pdfLimite: 'تم بلوغ حد القراءات اليومي. عبّئ يدويًا أو جرّب غدًا.', pdfGrande: 'الملف كبير جدًا (الحد الأقصى 2.5 ميغابايت).', pdfInval: 'الملف لا يبدو بصيغة PDF.', pdfErro: 'تعذّرت قراءة هذا الملف. يمكنك التعبئة يدويًا.', pdfLoc: 'إذا عُبّئ العنوان فاستخدم «تحديد الموقع» على الخريطة.', });
  Object.assign(UI.pt, { pkContrato1: 'Total do contrato (1 mês)' });
  Object.assign(UI.en, { pkContrato1: 'Contract total (1 month)' });
  Object.assign(UI.es, { pkContrato1: 'Total del contrato (1 mes)' });
  Object.assign(UI.ar, { pkContrato1: 'إجمالي العقد (شهر واحد)' });
  Object.assign(UI.pt, { excluir: 'Excluir anúncio', excluirConf: 'Excluir este anúncio? Esta ação não pode ser desfeita.', excluido: 'Anúncio excluído.' });
  Object.assign(UI.en, { excluir: 'Delete listing', excluirConf: 'Delete this listing? This cannot be undone.', excluido: 'Listing deleted.' });
  // Etapa 5 (29/12): cobrança só após a aprovação documental
  Object.assign(UI.pt, {"st_apto_ativacao": "Apto para ativação", "st_ajuste_solicitado": "Ajuste documental necessário", "ativarPlano": "Ativar Plano de Anúncio", "aptoTxt": "Aprovado na análise documental. Ative o plano (etapas 01–04) para publicar o seu anúncio. Só agora a cobrança é liberada.", "ajusteListaT": "O que corrigir antes da nova auditoria (nenhuma cobrança foi feita):", "plAtivado": "Plano ativado. Anúncio publicado.", "pgTxt": "Nada é cobrado agora. A cobrança do plano (etapas 01–04) só é liberada depois da aprovação documental: quando o anúncio ficar \"Apto para ativação\", use \"Ativar Plano de Anúncio\". Se houver pendência, o status será \"Ajuste documental necessário\", sem cobrança.", "pgHonor": "Etapa 05 (fechamento): Honorários de Intermediação / Success Fee, devidos apenas no êxito, conforme o contrato — fora do checkout do anúncio."});
  Object.assign(UI.en, {"st_apto_ativacao": "Ready to activate", "st_ajuste_solicitado": "Document adjustment required", "ativarPlano": "Activate Listing Plan", "aptoTxt": "Approved in the document review. Activate the plan (steps 01–04) to publish your listing. Billing is released only now.", "ajusteListaT": "What to fix before the new audit (nothing has been charged):", "plAtivado": "Plan activated. Listing published.", "pgTxt": "Nothing is charged now. Plan billing (steps 01–04) is released only after document approval: when the listing becomes \"Ready to activate\", use \"Activate Listing Plan\". If something is pending, the status will be \"Document adjustment required\", with no charge.", "pgHonor": "Step 05 (closing): Intermediation Fees / Success Fee, due only on success under the contract — outside the listing checkout."});
  Object.assign(UI.es, {"st_apto_ativacao": "Apto para activación", "st_ajuste_solicitado": "Ajuste documental necesario", "ativarPlano": "Activar Plan de Anuncio", "aptoTxt": "Aprobado en el análisis documental. Active el plan (etapas 01–04) para publicar su anuncio. Solo ahora se libera el cobro.", "ajusteListaT": "Qué corregir antes de la nueva auditoría (no se cobró nada):", "plAtivado": "Plan activado. Anuncio publicado.", "pgTxt": "No se cobra nada ahora. El cobro del plan (etapas 01–04) solo se libera tras la aprobación documental: cuando el anuncio quede \"Apto para activación\", use \"Activar Plan de Anuncio\". Si hay pendencias, el estado será \"Ajuste documental necesario\", sin cobro.", "pgHonor": "Etapa 05 (cierre): Honorarios de Intermediación / Success Fee, solo en caso de éxito, según el contrato — fuera del checkout del anuncio."});
  Object.assign(UI.ar, {"st_apto_ativacao": "جاهز للتفعيل", "st_ajuste_solicitado": "مطلوب تعديل المستندات", "ativarPlano": "تفعيل باقة الإعلان", "aptoTxt": "تمت الموافقة على المراجعة المستندية. فعّل الباقة (الخطوات 01–04) لنشر إعلانك. يُفتح الدفع الآن فقط.", "ajusteListaT": "ما يجب تصحيحه قبل التدقيق الجديد (لم يتم خصم أي مبلغ):", "plAtivado": "تم تفعيل الباقة ونُشر الإعلان.", "pgTxt": "لا يُخصم أي مبلغ الآن. لا يُفتح دفع الباقة (الخطوات 01–04) إلا بعد الموافقة المستندية: عندما يصبح الإعلان «جاهزًا للتفعيل» استخدم «تفعيل باقة الإعلان». عند وجود نواقص تكون الحالة «مطلوب تعديل المستندات» دون أي خصم.", "pgHonor": "الخطوة 05 (الإغلاق): أتعاب الوساطة / Success Fee، مستحقة عند النجاح فقط وفق العقد — خارج دفع الإعلان."});
  Object.assign(UI.es, { excluir: 'Eliminar anuncio', excluirConf: '¿Eliminar este anuncio? Esta acción no se puede deshacer.', excluido: 'Anuncio eliminado.' });
  Object.assign(UI.ar, { excluir: 'حذف الإعلان', excluirConf: 'هل تريد حذف هذا الإعلان؟ لا يمكن التراجع عن هذا الإجراء.', excluido: 'تم حذف الإعلان.' });
  Object.assign(UI.pt, { pkAcelBenef: 'Destaque na página inicial: com a aceleração, o seu imóvel aparece logo na tela inicial, na faixa dos “Validados” (os 6 imóveis em evidência), em vez de ficar perdido no meio de centenas ou milhares de anúncios ou depender só da rotação normal.' });
  Object.assign(UI.en, { pkAcelBenef: 'Homepage highlight: with acceleration, your property shows up right on the home screen, in the “Validated” strip (the 6 featured properties), instead of getting lost among hundreds or thousands of listings or depending only on the normal rotation.' });
  Object.assign(UI.es, { pkAcelBenef: 'Destaque en la página de inicio: con la aceleración, su inmueble aparece en la pantalla inicial, en la franja de “Validados” (los 6 inmuebles destacados), en lugar de perderse entre cientos o miles de anuncios o depender solo de la rotación normal.' });
  Object.assign(UI.ar, { pkAcelBenef: 'إبراز في الصفحة الرئيسية: مع التسريع يظهر عقارك مباشرة في الشاشة الرئيسية ضمن شريط «المعتمدة» (العقارات الستة المميزة)، بدلاً من أن يضيع بين مئات أو آلاف الإعلانات أو أن يعتمد على التناوب العادي فقط.' });
  Object.assign(UI.pt, { saibaMais: 'Saiba mais', pkTeseC: 'Todo anúncio já inclui Match Inteligente e busca ativa de compradores. Sem taxa básica para ligar o motor.', pkAcelBenefC: 'Com a aceleração, seu imóvel aparece na tela inicial, na faixa dos “Validados”.', pdfTxtC: 'Anexe um PDF do imóvel e preenchemos os campos que encontrarmos. Você confere tudo.', pdfExtrasC: 'Na demonstração também marcamos pacote, tipo, documentos e mapa.', pdfAbrir: 'Já tem um PDF do imóvel? Preencha mais rápido' });
  Object.assign(UI.en, { saibaMais: 'Learn more', pkTeseC: 'Every listing already includes Smart Match and active buyer search. No basic fee to switch the engine on.', pkAcelBenefC: 'With acceleration, your property shows on the home screen, in the “Validated” strip.', pdfTxtC: 'Attach a property PDF and we fill in the fields we find. You review everything.', pdfExtrasC: 'In the demo we also set package, type, documents and map.', pdfAbrir: 'Have a property PDF? Fill in faster' });
  Object.assign(UI.es, { saibaMais: 'Saber más', pkTeseC: 'Todo anuncio ya incluye Match Inteligente y búsqueda activa de compradores. Sin tarifa básica para encender el motor.', pkAcelBenefC: 'Con la aceleración, su inmueble aparece en la pantalla inicial, en la franja de “Validados”.', pdfTxtC: 'Adjunte un PDF del inmueble y completamos los campos que encontremos. Usted revisa todo.', pdfExtrasC: 'En la demostración también marcamos paquete, tipo, documentos y mapa.', pdfAbrir: '¿Tiene un PDF del inmueble? Complete más rápido' });
  Object.assign(UI.ar, { saibaMais: 'اعرف المزيد', pkTeseC: 'كل إعلان يتضمن المطابقة الذكية والبحث النشط عن المشترين. بلا رسوم أساسية لتشغيل المحرك.', pkAcelBenefC: 'مع التسريع يظهر عقارك في الشاشة الرئيسية ضمن شريط «المعتمدة».', pdfTxtC: 'أرفق ملف PDF للعقار وسنملأ الحقول التي نجدها. وأنت تراجع كل شيء.', pdfExtrasC: 'في العرض التجريبي حدّدنا أيضًا الباقة والنوع والمستندات والخريطة.', pdfAbrir: 'لديك ملف PDF للعقار؟ عبّئ أسرع' });
  const saiba = (curto, longo) => `<span class="an-curto">${esc(curto)}</span><details class="an-saiba"><summary>${esc(u('saibaMais'))}</summary><p>${esc(longo)}</p></details>`;
  const u = k => { const d = UI[idi()] || UI.pt; return d[k] !== undefined ? d[k] : (UI.pt[k] !== undefined ? UI.pt[k] : k); };
  const meses = n => Number(n) === 1 ? u('pkMes1') : u('pkMeses').replace('{n}', n);   // "1 mês", não "1 meses"
  const nomeTx = o => (TX && TX.nome ? TX.nome(o, idi()) : (o && o.nome && o.nome.pt) || '');
  const EMP_TX = {"pt": {"pkT": "Escolha o seu formato", "et0": "Formato", "chk": "Li as regras do meu perfil e confirmo este formato.", "btn": "OK, confirmar formato", "falta": "Escolha a modalidade.", "faltaPorte": "Escolha a faixa de porte do projeto.", "porte": "Faixa de porte (VGV ou captação)", "porteDica": "O enquadramento final é confirmado na curadoria e pode subir uma faixa. Veja os critérios em Regras de negócio →", "crit": "Critérios de porte e enquadramento", "critRegra": "A régua financeira é o parâmetro principal. Na curadoria inicial, o enquadramento pode subir uma faixa se a operação envolver estágio inicial em estruturação (acompanhamento contínuo de CAPEX/cronograma), exposição internacional em moeda forte (data room bilíngue) ou múltiplas frentes simultâneas (captação de sócios + venda de unidades).", "faixaL": "Faixa"}, "en": {"pkT": "Choose your format", "et0": "Format", "chk": "I have read the rules for my profile and confirm this format.", "btn": "OK, confirm format", "falta": "Choose the model.", "faltaPorte": "Choose the project size tier.", "porte": "Size tier (GDV or capital raised)", "porteDica": "The final tier is confirmed in curation and may move up one tier. See the criteria in Business rules →", "crit": "Size and tiering criteria", "critRegra": "The financial yardstick is the main parameter. In initial curation the tier may move up if the operation involves an early stage in structuring (ongoing CAPEX/schedule follow-up), international hard-currency exposure (bilingual data room) or several simultaneous fronts (partner raising + unit sales).", "faixaL": "Tier"}, "es": {"pkT": "Elija su formato", "et0": "Formato", "chk": "He leído las reglas de mi perfil y confirmo este formato.", "btn": "OK, confirmar formato", "falta": "Elija la modalidad.", "faltaPorte": "Elija el nivel de tamaño del proyecto.", "porte": "Nivel de tamaño (VGV o captación)", "porteDica": "El nivel final se confirma en la curaduría y puede subir un nivel. Vea los criterios en Reglas de negocio →", "crit": "Criterios de tamaño y encuadre", "critRegra": "La vara financiera es el parámetro principal. En la curaduría inicial el nivel puede subir si la operación implica etapa inicial en estructuración (seguimiento continuo de CAPEX/cronograma), exposición internacional en moneda fuerte (data room bilingüe) o varios frentes simultáneos (captación de socios + venta de unidades).", "faixaL": "Nivel"}, "ar": {"pkT": "اختر صيغتك", "et0": "الصيغة", "chk": "قرأت قواعد ملفي وأؤكد هذه الصيغة.", "btn": "حسناً، تأكيد الصيغة", "falta": "اختر النموذج.", "faltaPorte": "اختر فئة حجم المشروع.", "porte": "فئة الحجم (إجمالي المبيعات أو رأس المال المطلوب)", "porteDica": "تُؤكَّد الفئة النهائية في المراجعة وقد ترتفع فئة واحدة. راجع المعايير في قواعد العمل →", "crit": "معايير الحجم والتصنيف", "critRegra": "المعيار المالي هو الأساس. في المراجعة الأولية قد ترتفع الفئة إذا كانت العملية في مرحلة هيكلة مبكرة أو بتعرض دولي بعملة صعبة أو بعدة محاور متزامنة.", "faixaL": "الفئة"}};
  const empTx = k => ((EMP_TX[idi()] || EMP_TX.pt)[k]);
  const ehEmp = () => !!(S.pk && S.pk.grupo === 'empreendedor') || !!(S.d && S.d.plano && S.d.plano.grupo === 'empreendedor');
  const ANUNCIANTES = ['proprietario', 'corretor', 'imobiliaria', 'incorporador', 'empreendedor'];
  const anunciaReal = us => !!us && (us.perfil === 'anunciante' || (us.perfis || []).some(p => ANUNCIANTES.includes(p)));
  // no modo acesso (Data Room), qualquer conta serve: o investidor não precisa de perfil de anunciante
  const anuncia = us => !!us && (S.acesso ? true : anunciaReal(us));

  // =====================================================
  // BACK-END: API real ou simulação local (mesmas regras de validacao.js / formularios.js)
  // =====================================================
  const Local = (() => {
    const CH = 'winv_anunciante_demo';
    const demandasDemo = () => { try { return JSON.parse(localStorage.getItem('winv_demandas_demo') || '[]'); } catch (_) { return []; } };
    let st = { usuarios: [], sessao: null, anuncios: [], ndas: [], lois: [], solic: [], comite: false, seq: 9001, seqLoi: 1 };
    try { const s = JSON.parse(localStorage.getItem(CH) || 'null'); if (s) st = Object.assign(st, s); } catch (_) { /* sem armazenamento */ }
    // rascunhos antigos deste navegador → Lista de Tipos de Imóveis (5 categorias)
    if (TX.migrar) (st.anuncios || []).forEach(a => a.dados && TX.migrar(a.dados));
    const gravar = () => {
      try { localStorage.setItem(CH, JSON.stringify(st)); }
      catch (_) { try { localStorage.setItem(CH, JSON.stringify({ ...st, anuncios: st.anuncios.map(a => ({ ...a, dados: { ...a.dados, fotos: [] } })) })); } catch (__) { /* só memória */ } }
    };
    const agora = () => new Date().toISOString();
    const erro = (mensagem, extra) => { throw { mensagem, ...(extra || {}) }; };
    const eu = () => st.usuarios.find(x => x.email === st.sessao) || null;
    const hashDemo = t => { let h = 2166136261; const out = []; for (let k = 0; k < 8; k++) { for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i) + k; h = Math.imul(h, 16777619); } out.push((h >>> 0).toString(16).padStart(8, '0')); } return out.join(''); };
    const meu = id => { const a = st.anuncios.find(x => x.id === id && x.dono === st.sessao); if (!a) erro('Anúncio não encontrado.'); return a; };
    const hist = (a, status, nota) => { a.historico = [...(a.historico || []), { status, em: agora(), ...(nota ? { nota } : {}) }]; };
    // EUA: Brokerage + licença estadual exibidos no card e na ficha (PDF 07/12)
  const brokerageDe = (d, dono) => { if (!F.ehUS(d) || !['corretor', 'imobiliaria', 'incorporadora'].includes(d.perfilAnuncio)) return null; const q = dono.qualificacao || {}; const nome = q.brokerageNome || q.razaoSocial || dono.nome; return nome ? { nome, licenca: q.licencaEUA || q.registroIncorporacao || '', estado: q.licencaUF || '' } : null; };
  const resumo = a => ({ id: a.id, codigo: a.codigo, status: a.status, titulo: a.dados.titulo || '', frente: a.dados.frente, categoria: a.dados.categoria, subcategoria: a.dados.subcategoria,
      cidade: a.dados.cidade || '', pais: a.dados.pais || '', moeda: a.dados.moeda, valor: a.dados.valor, completude: F.completude(a.dados).pct, nota: a.nota || null,
      cobranca: a.cobranca || { estado: ['publicado', 'concluido'].includes(a.status) ? 'pago' : 'nao_cobrado' }, pendencias: a.status === 'ajuste_solicitado' ? F.checklistPara(a.dados).filter(i => !(a.auditoria && a.auditoria.checklist && a.auditoria.checklist[i.id] === true)).map(i => i.rotulo) : [], fotos: (a.dados.fotos || []).length, criadoEm: a.criadoEm, atualizadoEm: a.atualizadoEm, historico: a.historico || [], contrato: a.contrato || null });
    const vitrine = a => ({ id: a.id, ...F.paraVitrine(a.dados, W().cotacoes ? W().cotacoes() : {}), frente: a.dados.frente, categoria: a.dados.categoria, subcategoria: a.dados.subcategoria,
      situacao: a.dados.situacao || 'pronto', cidade: a.dados.cidade, pais: a.dados.pais, uf: a.dados.uf || null, status: 'publicado', selo: 'auditado', anuncianteId: 'demo',
      brokerage: brokerageDe(a.dados, (st.usuarios.find(x => x.email === a.dono) || {})),
      selos: F.selosDe(a.dados, a.auditoria && a.auditoria.checklist), creci: F.intermediado(a.dados) && a.auditoria && a.auditoria.checklist && (a.auditoria.checklist.creci || a.auditoria.checklist.licencaUS || a.auditoria.checklist.licencaLocal) ? ((q_ => q_.creci || (q_.licencaEUA ? q_.licencaEUA + ' / ' + (q_.licencaUF || '') : null))(((st.usuarios.find(x => x.email === a.dono) || {}).qualificacao || {})) || null) : null });
    return {
      usuario: () => { const x = eu(); if (!x) return null; const { senha, ...pub } = x; return pub; },
      // PDF → campos. Sem servidor só a certidão simulada de exemplo é lida (marca WINV-SIM); PDF real fica para a API
      async lerPdf(file, subcategoria) {
        const bytes = new Uint8Array(await file.arrayBuffer()); let txt = '';
        for (let i = 0; i < bytes.length; i += 8192) txt += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
        if (!LP().ehPdf(txt)) throw { erro: 'pdf_invalido' };
        const m = LP().extrairMarca(txt); if (!m) throw { erro: 'leitura_desligada' };
        return { modo: 'demonstracao', campos: LP().limpar(m, { subcategoria: subcategoria || (m.tipo && m.tipo.subcategoria) || '' }), extras: LP().extras(m) };
      },
      async cadastrar(d) {
        if (st.usuarios.some(x => x.email === d.email.toLowerCase())) erro('Este e-mail já tem conta neste navegador. Use "Já tenho conta".');
        const perfil = d.perfis.some(p => ANUNCIANTES.includes(p)) ? 'anunciante' : 'investidor';
        st.usuarios.push({ ...d, email: d.email.toLowerCase(), perfil, nivel: 1, criadoEm: agora() });
        st.sessao = d.email.toLowerCase(); gravar(); return this.usuario();
      },
      async entrar(email, senha) {
        const x = st.usuarios.find(y => y.email === String(email).trim().toLowerCase());
        if (!x || x.senha !== senha) erro('E-mail ou senha incorretos.');
        st.sessao = x.email; gravar(); return this.usuario();
      },
      sair() { st.sessao = null; gravar(); },
      async perfis(perfis) { const x = eu(); x.perfis = perfis; x.perfil = perfis.some(p => ANUNCIANTES.includes(p)) ? 'anunciante' : 'investidor'; gravar(); return this.usuario(); },
      async qualificar(q) {
        const x = eu(); const p = V.qualificacao(q, x); if (p) erro(p);
        x.qualificacao = { ...q, documento: V.soDigitos(q.documento) }; x.nivel = 2; gravar(); return this.usuario();
      },
      async listar() { return st.anuncios.filter(a => a.dono === st.sessao).map(a => ({ ...resumo(a), lois: st.lois.filter(l => l.imovelId === a.id).length, loisNovas: st.lois.filter(l => l.imovelId === a.id && l.status === 'enviada').length, solicAberta: st.solic.find(x => x.anuncioId === a.id && x.status === 'aberta') || null, solicUltima: st.solic.slice().reverse().find(x => x.anuncioId === a.id && x.status === 'atendida') || null })).reverse(); },
      async obter(id) { const a = meu(id); return { ...resumo(a), dados: JSON.parse(JSON.stringify(a.dados)) }; },
      async criar(d) {
        const id = st.seq++;
        const a = { id, codigo: 'WG-' + new Date().getFullYear() + '-' + String(id).padStart(5, '0'), status: 'rascunho', dono: st.sessao, dados: d, criadoEm: agora(), atualizadoEm: agora() };
        hist(a, 'rascunho'); st.anuncios.push(a); gravar(); return { ...resumo(a), dados: a.dados };
      },
      async salvar(id, d) {
        const a = meu(id); if (!['rascunho', 'ajuste_solicitado'].includes(a.status)) erro('Este anúncio está em auditoria ou publicado.');
        a.dados = { ...a.dados, ...d, fotos: (d.fotos || a.dados.fotos || []).slice(0, 6) }; a.atualizadoEm = agora(); gravar(); return resumo(a);
      },
      async descartar(id) { const a = meu(id); st.anuncios.splice(st.anuncios.indexOf(a), 1); gravar(); },
      async enviar(id) {
        const a = meu(id); if ((eu().nivel || 1) < 2) erro(u('nivelPend'), { erro: 'qualificacao_pendente' });
        if (a.dados.perfilAnuncio && !(eu().perfis || []).includes(a.dados.perfilAnuncio)) erro('Este anúncio está em um perfil que a sua conta não tem. Escolha em "Anunciar como".');
        const c = F.completude(a.dados); if (c.faltamObrig.length) erro('Faltam campos obrigatórios: ' + c.faltamObrig.map(f => f.rotulo).join(', '), { faltam: c.faltamObrig });
        if (window.PLANOS && !PLANOS.completo(a.dados.plano)) erro(u('pkPendente'), { erro: 'plano_pendente' });
        if (!contratoValido(a.contrato, a.dados)) erro(u('ctPend'), { erro: 'contrato_pendente' });
        a.status = 'em_auditoria'; a.nota = null; a.enviadoEm = agora(); hist(a, 'em_auditoria'); gravar(); return resumo(a);
      },
      async ativar(id) {
        const a = meu(id); if (a.status !== 'apto_ativacao') erro('O plano só pode ser ativado depois da aprovação documental (status "Apto para ativação").');
        a.status = 'publicado'; a.cobranca = { estado: 'pago', em: agora(), simulado: true }; hist(a, 'plano_ativado'); hist(a, 'publicado'); gravar();
        W().publicar && W().publicar(vitrine(a)); return resumo(a);
      },
      async contrato(id) {
        const a = meu(id), x = eu(), d = a.dados; if ((x.nivel || 1) < 2) erro(u('ctKyc'));
        if (!d.perfilAnuncio || !(x.perfis || []).includes(d.perfilAnuncio)) erro(u('ctPerfil'));
        const tipo = CT().tipoDoPerfil(d.perfilAnuncio), quadro = CT().quadro(x, a);
        a.contrato = { tipo, versao: CT().VERSOES[tipo], perfil: d.perfilAnuncio, modalidade: d.modalidade || null, quadro, hash: hashDemo(CT().canonico(tipo, quadro)) + hashDemo(agora()), em: agora(), ip: 'demonstração (sem servidor)', usuarioId: x.email, usuarioEmail: x.email };
        gravar(); return resumo(a);
      },
      async concluir(id) { const a = meu(id); a.status = 'concluido'; hist(a, 'concluido'); gravar(); W().retirar && W().retirar(id); return resumo(a); },
      // solicitação ao comitê (alterar / remover um anúncio publicado)
      async solicitar(id, tipo, mensagem, mudancas) {
        const a = meu(id); if (a.status !== 'publicado') erro('Só anúncios publicados recebem solicitações ao comitê.');
        const ms = Array.isArray(mudancas) && tipo !== 'remover' ? mudancas.filter(x => x && typeof x.campo === 'string') : [];
        const plano = d => { const o = {}; Object.keys(d || {}).forEach(k => { const v = d[k]; if ((k === 'esp' || k === 'fin') && v && typeof v === 'object') Object.keys(v).forEach(s => { o[k + '.' + s] = v[s]; }); else o[k] = v; }); return o; };
        const cur = plano(a.dados);
        const m = String(mensagem || '').trim() || (ms.length ? 'Alteração pelo formulário' : ''); if (m.length < 5) erro('Descreva o que você quer alterar ou o motivo da remoção.');
        if (st.solic.some(x => x.anuncioId === id && x.status === 'aberta')) erro('Já existe uma solicitação aberta para este anúncio. Aguarde o comitê.');
        const x = { id: st.solic.reduce((n, y) => Math.max(n, y.id), 0) + 1, anuncioId: id, codigo: a.codigo, dono: st.sessao, tipo: tipo === 'remover' ? 'remover' : 'alterar', mensagem: m, status: 'aberta', criadaEm: agora() };
        if (ms.length) x.mudancas = ms.map(y => ({ campo: y.campo, rotulo: String(y.rotulo || y.campo).slice(0, 80), antes: cur[y.campo] === undefined ? '' : cur[y.campo], depois: y.depois }));
        st.solic.push(x); hist(a, 'solicitacao_' + x.tipo, m); gravar(); return x;
      },
      async solicitacoes() { return st.solic.filter(x => x.dono === st.sessao).slice().reverse(); },
      // anúncios aprovados na demonstração voltam para a vitrine ao recarregar a página
      publicados: () => st.anuncios.filter(a => a.status === 'publicado').map(vitrine),
      // ----- Data Room (investidor) -----
      async dataroom(id) {
        const x = eu(); if (!x) erro('Faça login para continuar.', { status: 401 });
        const nivel2 = (x.nivel || 1) >= 2, nda = st.ndas.find(n => n.imovelId === id && n.dono === st.sessao);
        const acesso = { nivel2, nda: !!nda, ndaEm: nda ? nda.em : null, versaoNda: 'NDA-WG-v1' };
        if (!nivel2 || !nda) return { acesso };
        const a = st.anuncios.find(y => y.id === id && y.status === 'publicado');
        const im = a ? { ...vitrine(a), dados: a.dados, auditoria: a.auditoria } : (typeof IMOVEIS !== 'undefined' ? IMOVEIS.find(y => y.id === id) : null);
        if (!im) erro('Imóvel não encontrado.');
        return { acesso, conteudo: F.dataRoom(im), lois: st.lois.filter(l => l.imovelId === id && l.dono === st.sessao).reverse() };
      },
      async nda(id) {
        const x = eu(); if ((x.nivel || 1) < 2) erro(u('nivelPend'), { erro: 'qualificacao_pendente' });
        if (!st.ndas.some(n => n.imovelId === id && n.dono === st.sessao)) st.ndas.push({ id: st.ndas.length + 1, imovelId: id, dono: st.sessao, versao: 'NDA-WG-v1', em: agora(), hash: hashDemo(st.sessao + '|' + id + '|' + Date.now()) });
        gravar();
      },
      async loi(id, b) {
        if (!st.ndas.some(n => n.imovelId === id && n.dono === st.sessao)) erro('Aceite o NDA do Data Room antes de enviar uma proposta.');
        const a = st.anuncios.find(y => y.id === id); if (a && a.dono === st.sessao) erro('Você não pode enviar proposta para o seu próprio anúncio. Entre com outra conta para testar.');
        if (!(Number(b.valor) > 0)) erro('Informe o valor da proposta.');
        const l = { id: st.seqLoi++, imovelId: id, dono: st.sessao, investidor: { nome: (eu().nome || '').split(' ')[0], pais: eu().pais || '' }, valor: Math.round(Number(b.valor)), moeda: b.moeda, condicao: b.condicao,
          validadeDias: Math.min(90, Math.max(1, Math.round(Number(b.validadeDias) || 15))), mensagem: String(b.mensagem || '').slice(0, 1000), status: 'enviada', em: agora() };
        st.lois.push(l); gravar(); return l;
      },
      // ----- LOIs recebidas (anunciante) -----
      async loisDe(id) { meu(id); return st.lois.filter(l => l.imovelId === id).reverse(); },
      async responder(id, loiId, decisao) { meu(id); const l = st.lois.find(x => x.id === loiId && x.imovelId === id); if (!l || l.status !== 'enviada') erro('Proposta já respondida.'); l.status = decisao; l.respondidaEm = agora(); gravar(); return l; },
      // ----- Painel de Governança (comitê) -----
      comite: {
        logado: () => st.comite,
        async entrar() { st.comite = true; gravar(); },
        sair() { st.comite = false; gravar(); },
        async resumo() { const c = {}; st.anuncios.forEach(a => { c[a.status] = (c[a.status] || 0) + 1; }); return { solicitacoes: st.solic.filter(x => x.status === 'aberta').length, anuncios: c, lois: st.lois.length, ndas: st.ndas.length, demandas: demandasDemo().length, parceiros: window.Parceiros ? Parceiros.total() : 0 }; },
        async anuncios(status) {
          return st.anuncios.filter(a => !status || status.split(',').includes(a.status)).map(a => {
            const d = st.usuarios.find(x => x.email === a.dono) || {};
            return { ...resumo(a), enviadoEm: a.enviadoEm, anunciante: { nome: d.nome, email: d.email, tipoPessoa: d.tipoPessoa || 'pf', perfis: d.perfis || [], nivel: d.nivel || 1, pais: d.pais || '' } };
          });
        },
        async dossie(id) {
          const a = st.anuncios.find(x => x.id === id); if (!a) erro('Anúncio não encontrado.');
          const d = st.usuarios.find(x => x.email === a.dono) || {};
          const q = d.qualificacao ? { ...d.qualificacao, documento: String(d.qualificacao.documento || '').replace(/\d(?=\d{2})/g, '•') } : null;
          return { anuncio: { ...resumo(a), dados: a.dados, faltam: F.completude(a.dados), auditoria: a.auditoria || null,
            anunciante: { nome: d.nome, email: d.email, tipoPessoa: d.tipoPessoa || 'pf', perfis: d.perfis || [], nivel: d.nivel || 1, pais: d.pais || '', qualificacao: q }, contratoAceite: a.contrato || null }, checklist: F.checklistPara(a.dados) };
        },
        async aprovar(id, checklist, nota) {
          const a = st.anuncios.find(x => x.id === id); if (!a || a.status !== 'em_auditoria') erro('O anúncio não está em auditoria.');
          if (!F.checklistCompleto(checklist, a.dados)) erro('Para aprovar, todos os itens do checklist do comitê precisam estar conferidos.');
          const d = st.usuarios.find(x => x.email === a.dono) || {}; if ((d.nivel || 1) < 2) erro('O anunciante ainda não concluiu a qualificação Nível 2.');
          a.status = 'apto_ativacao'; a.nota = null; a.auditoria = { checklist, nota: nota || '', por: 'Comitê de Auditoria', em: agora() }; hist(a, 'apto_ativacao'); gravar();
          return resumo(a);
        },
        async ajuste(id, nota, checklist) {
          const a = st.anuncios.find(x => x.id === id); if (!a || a.status !== 'em_auditoria') erro('O anúncio não está em auditoria.');
          if (!nota || nota.trim().length < 5) erro('Explique ao anunciante o que precisa ser ajustado.');
          a.status = 'ajuste_solicitado'; a.nota = nota.trim(); a.auditoria = { checklist, nota: a.nota, por: 'Comitê de Auditoria', em: agora() }; hist(a, 'ajuste_solicitado', a.nota); gravar(); return resumo(a);
        },
        async lois() {
          return st.lois.map(l => { const a = st.anuncios.find(x => x.id === l.imovelId); const im = !a && typeof IMOVEIS !== 'undefined' ? IMOVEIS.find(x => x.id === l.imovelId) : null; const inv = st.usuarios.find(x => x.email === l.dono) || {};
            return { ...l, imovel: { id: l.imovelId, titulo: a ? a.dados.titulo : im ? im.titulo.pt : '', cidade: a ? a.dados.cidade : im ? im.cidade : '' }, investidor: { nome: inv.nome, email: inv.email, nivel: inv.nivel || 1 } }; }).reverse();
        },
        async demandas() { return demandasDemo().slice().reverse(); },
        async parceiros() { return window.Parceiros ? Parceiros.lista() : []; },
        async solicitacoes() {
          return st.solic.map(x => { const a = st.anuncios.find(y => y.id === x.anuncioId) || { dados: {} }; const d = st.usuarios.find(y => y.email === x.dono) || {};
            return { ...x, anuncio: { id: a.id, status: a.status, titulo: a.dados.titulo || '', cidade: a.dados.cidade || '', valor: a.dados.valor, moeda: a.dados.moeda }, anunciante: { nome: d.nome, email: d.email, telefone: d.telefone || (d.qualificacao || {}).telefone || '' } }; })
            .sort((p, q) => (p.status === 'aberta' ? 0 : 1) - (q.status === 'aberta' ? 0 : 1) || q.id - p.id);
        },
        async atender(id, acao, nota, edicao) {
          const x = st.solic.find(y => y.id === id); if (!x) erro('Solicitação não encontrada.'); if (x.status !== 'aberta') erro('Esta solicitação já foi atendida.');
          const a = st.anuncios.find(y => y.id === x.anuncioId); if (!a) erro('Anúncio não encontrado.');
          if (acao === 'retirar') { a.status = 'concluido'; hist(a, 'removido_pelo_comite', nota || x.mensagem); W().retirar && W().retirar(a.id); }
          if (acao === 'aplicar') {
            const d = { ...a.dados, esp: { ...(a.dados.esp || {}) }, fin: { ...(a.dados.fin || {}) } };
            (x.mudancas || []).forEach(m => { const [b, i] = m.campo.includes('.') ? m.campo.split('.') : [null, m.campo]; if (b) d[b][i] = m.depois; else d[i] = m.depois; });
            if (Array.isArray(d.fotos)) d.fotos = d.fotos.slice(0, 6);
            a.dados = d; hist(a, 'alterado_pelo_comite', nota || x.mensagem); W().publicar && W().publicar(vitrine(a));
          }
          if (acao === 'editar') {
            const e = edicao || {}, d = { ...a.dados };
            if (e.titulo && e.titulo.trim()) d.titulo = e.titulo.trim(); if (typeof e.descricao === 'string') d.descricao = e.descricao;
            if (Number(e.valor) > 0) d.valor = Number(e.valor); if (Array.isArray(e.fotos)) d.fotos = e.fotos.slice(0, 6);
            a.dados = d; hist(a, 'alterado_pelo_comite', nota || x.mensagem); W().publicar && W().publicar(vitrine(a));
          }
          x.status = 'atendida'; x.acao = acao; x.resposta = nota || ''; x.atendidaEm = agora(); gravar(); return x;
        },
        async ndas() {
          return st.ndas.map(n => { const a = st.anuncios.find(x => x.id === n.imovelId); const im = !a && typeof IMOVEIS !== 'undefined' ? IMOVEIS.find(x => x.id === n.imovelId) : null; const inv = st.usuarios.find(x => x.email === n.dono) || {};
            return { ...n, imovel: { id: n.imovelId, titulo: a ? a.dados.titulo : im ? im.titulo.pt : '', cidade: a ? a.dados.cidade : im ? im.cidade : '' }, investidor: { nome: inv.nome, email: inv.email } }; }).reverse();
        }
      }

    };
  })();

  const Api = {
    usuario: () => WinAPI.usuario,
    async lerPdf(file, subcategoria) {
      const b64 = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(file); });
      return WinAPI.req('POST', '/api/anuncios/leitura-pdf', { pdf: b64, subcategoria });
    },
    cadastrar: d => WinAPI.cadastrar(d),
    entrar: (e, s, a2) => WinAPI.entrar(e, s, a2),
    confirmar2fa: (d, c) => WinAPI.confirmar2fa(d, c),
    sair: () => WinAPI.sair(),
    async perfis(perfis) { const r = await WinAPI.req('PUT', '/api/auth/perfis', { perfis }); WinAPI.trocarToken(r.token, r.usuario); return r.usuario; },
    async qualificar(q) { const r = await WinAPI.req('PUT', '/api/auth/qualificacao', q); WinAPI.atualizarUsuario(r.usuario); return r.usuario; },
    async listar() {
      const l = (await WinAPI.req('GET', '/api/anuncios')).anuncios;
      try { const sl = (await WinAPI.req('GET', '/api/anuncios/solicitacoes')).solicitacoes; l.forEach(a => { const m = sl.filter(x => x.anuncioId === a.id); a.solicAberta = m.find(x => x.status === 'aberta') || null; a.solicUltima = m.find(x => x.status === 'atendida') || null; }); } catch (_) { /* sem solicitações */ }
      return l;
    },
    async solicitar(id, tipo, mensagem, mudancas) { return (await WinAPI.req('POST', `/api/anuncios/${id}/solicitacoes`, { tipo, mensagem, mudancas })).solicitacao; },
    async obter(id) { return (await WinAPI.req('GET', '/api/anuncios/' + id)).anuncio; },
    async criar(d) { return (await WinAPI.req('POST', '/api/anuncios', d)).anuncio; },
    async salvar(id, d) { return (await WinAPI.req('PUT', '/api/anuncios/' + id, d)).anuncio; },
    async descartar(id) { await WinAPI.req('DELETE', '/api/anuncios/' + id); },
    async enviar(id) { return (await WinAPI.req('POST', `/api/anuncios/${id}/enviar`)).anuncio; },
    async ativar(id) { return (await WinAPI.req('POST', `/api/anuncios/${id}/ativar-plano`)).anuncio; },
    async contrato(id) { const d = S.d; return (await WinAPI.req('POST', `/api/anuncios/${id}/contrato`, { aceite: true, versao: CT().VERSOES[CT().tipoDoPerfil(d.perfilAnuncio)] })).anuncio; },
    async loisDe(id) { return (await WinAPI.req('GET', `/api/anuncios/${id}/lois`)).lois; },
    async responder(id, loiId, decisao) { return (await WinAPI.req('POST', `/api/anuncios/${id}/lois/${loiId}/responder`, { decisao })).loi; },
    dataroom: id => WinAPI.req('GET', '/api/dataroom/' + id),
    async nda(id) { await WinAPI.req('POST', `/api/dataroom/${id}/nda`, { aceite: true }); },
    async loi(id, b) { return (await WinAPI.req('POST', `/api/dataroom/${id}/loi`, b)).loi; },
    comite: {
      logado: () => !!(WinAPI.usuario && WinAPI.usuario.perfil === 'auditor'),
      async entrar(email, senha) { const us = await WinAPI.entrar(email, senha); if (us.perfil !== 'auditor') { WinAPI.sair(); throw { mensagem: 'Esta conta não é do comitê de auditoria.' }; } },
      sair() { WinAPI.sair(); },
      resumo: () => WinAPI.req('GET', '/api/governanca/resumo'),
      async anuncios(status) { return (await WinAPI.req('GET', '/api/governanca/anuncios' + (status ? '?status=' + status : ''))).anuncios; },
      dossie: id => WinAPI.req('GET', '/api/governanca/anuncios/' + id),
      async aprovar(id, checklist, nota) {
        const r = (await WinAPI.req('POST', `/api/governanca/anuncios/${id}/aprovar`, { checklist, nota })).anuncio;
        try { const im = (await WinAPI.req('GET', '/api/imoveis/' + id)).imovel; W().publicar && W().publicar(im); } catch (_) { /* atualiza no próximo carregamento */ }
        return r;
      },
      async ajuste(id, nota, checklist) { return (await WinAPI.req('POST', `/api/governanca/anuncios/${id}/ajuste`, { nota, checklist })).anuncio; },
      async lois() { return (await WinAPI.req('GET', '/api/governanca/lois')).lois; },
      async ndas() { return (await WinAPI.req('GET', '/api/governanca/ndas')).ndas; },
      async demandas() { return (await WinAPI.req('GET', '/api/governanca/demandas')).demandas; },
      async parceiros() { return (await WinAPI.req('GET', '/api/governanca/parceiros')).parceiros; },
      async solicitacoes() { return (await WinAPI.req('GET', '/api/governanca/solicitacoes')).solicitacoes; },
      async atender(id, acao, nota, edicao) {
        const r = await WinAPI.req('POST', `/api/governanca/solicitacoes/${id}/atender`, { acao, nota, edicao });
        const aid = r.solicitacao.anuncioId;
        if (acao === 'retirar') W().retirar && W().retirar(aid);
        if (acao === 'editar' || acao === 'aplicar') { try { const im = (await WinAPI.req('GET', '/api/imoveis/' + aid)).imovel; W().publicar && W().publicar(im); } catch (_) { /* atualiza no próximo carregamento */ } }
        return r.solicitacao;
      }
    },
    async concluir(id) { const r = (await WinAPI.req('POST', `/api/anuncios/${id}/concluir`)).anuncio; W().retirar && W().retirar(id); return r; }
  };
  const B = () => (online() ? Api : Local);
  const LP = () => window.LEITURA_PDF;

  // =====================================================
  // ESTADO DA TELA
  // =====================================================
  const PASSOS = 7;
  const S = { modo: 'wizard', passo: 0, id: null, codigo: '', status: 'rascunho', nota: null, d: {}, q: {}, conta: { criar: true, tipoPessoa: 'pf', perfis: ['proprietario'], pais: 'Brasil' },
    lista: [], alt: null, erro: '', ocupado: false, sujo: false, foco: null, msgCep: '', lois: {}, loisAbertas: null, acesso: null, regraPerfil: 'proprietario', contrato: null, ctMarcado: false };
  const RG = () => { const r = window.REGRAS_ANUNCIO || {}; return r[idi()] || r.pt; };
  const CT = () => window.CONTRATOS;
  // o aceite vale enquanto versão, perfil e modalidade forem os mesmos (mesma regra do servidor)
  const contratoValido = (c, d) => !!c && !!CT() && c.versao === CT().VERSOES[CT().tipoDoPerfil(d.perfilAnuncio)] && c.perfil === d.perfilAnuncio && (d.perfilAnuncio !== 'empreendedor' || c.modalidade === d.modalidade);
  const perfisAnuncio = us => ((us && us.perfis) || []).filter(p => ANUNCIANTES.includes(p));
  let mapaMini = null, marcadorMini = null;

  function novoAnuncio() {
    S.id = null; S.codigo = ''; S.status = 'rascunho'; S.nota = null; S.sujo = false; S.contrato = null; S.ctMarcado = false; S.alt = null;
    S.d = { pais: 'Brasil', moeda: 'BRL', pino: 'Exato', esp: {}, fin: {}, lastro: {}, fotos: [] }; S.pdf = null;
  }

  // ---------- abrir / fechar ----------
  let focoAntes = null;
  // Acesso do investidor (usado pelo Data Room): conta + qualificação Nível 2, depois devolve o controle
  function acesso(aoConcluir) {
    focoAntes = document.activeElement;
    S.acesso = { aoConcluir }; S.erro = ''; S.modo = 'wizard';
    S.conta = { ...S.conta, criar: true, perfis: ['investidor'] };
    const us = B().usuario();
    if (us && (us.nivel || 1) >= 2) { S.acesso = null; return aoConcluir && aoConcluir(); }
    S.passo = us ? 1 : 0;
    const ov = $('anOverlay'); ov.hidden = false;
    requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    render();
  }
  function concluirAcesso() {
    const cb = S.acesso && S.acesso.aoConcluir; S.acesso = null;
    const ov = $('anOverlay'); ov.classList.remove('aberto'); ov.hidden = true; document.body.style.overflow = '';
    if (cb) cb();
  }

  async function abrir(perfilInicial, pre) {
    if (typeof perfilInicial !== 'string') perfilInicial = '';
    focoAntes = document.activeElement;
    S.acesso = null; S.conta = { ...S.conta, perfis: ['proprietario'] };
    S.erro = ''; novoAnuncio();
    // veio de "Anunciar para esta demanda": já leva tipologia e destino escolhidos no radar
    if (pre && typeof pre === 'object') {
      if (pre.categoria && TX.categoria(pre.categoria)) S.d.categoria = pre.categoria;
      if (pre.pais && pre.pais !== 'Todos') S.d.pais = pre.pais;
    }
    const us = B().usuario();
    S.modo = 'wizard';
    if (!us || !anuncia(us)) S.passo = 0;
    else {
      try { S.lista = await B().listar(); } catch (_) { S.lista = []; }
      if (S.lista.length) S.modo = 'painel';
      else S.passo = (us.nivel || 1) < 2 ? 1 : 2;
    }
    // Etapa 1 (diretoria): perfil, pacote, prazo, Aceleração e regras, com OK antes do cadastro completo
    if (perfilInicial && PL && PL.grupoDoPerfil(perfilInicial)) S.modo = 'wizard';   // veio do rodapé: vai direto ao pacote daquele perfil
    if (S.modo === 'wizard' && PL) { S.modo = 'pacote'; iniciarPk(perfilInicial || undefined); }
    const ov = $('anOverlay'); ov.hidden = false;
    requestAnimationFrame(() => ov.classList.add('aberto'));
    document.body.style.overflow = 'hidden';
    render();
    setTimeout(() => { const f = $('anFechar'); if (f) f.focus(); }, 60);
  }
  async function fechar() {
    if (S.acesso) { S.acesso = null; const ov0 = $('anOverlay'); ov0.classList.remove('aberto'); setTimeout(() => { ov0.hidden = true; }, 280); document.body.style.overflow = ''; return; }
    if (S.sujo && S.id) { try { await salvarRascunho(true); } catch (_) { /* segue */ } }
    const ov = $('anOverlay'); ov.classList.remove('aberto');
    setTimeout(() => { ov.hidden = true; destruirMapa(); }, 280);
    document.body.style.overflow = '';
    if (focoAntes && focoAntes.focus) focoAntes.focus();
  }

  // =====================================================
  // RENDERIZAÇÃO
  // =====================================================
  function render() {
    const us = B().usuario();
    $('anOverlay').classList.toggle('an-v2-dados', S.modo === 'wizard' && !S.acesso && S.passo < 6);   // só estilo: passos 1 a 6 do Anunciar
    $('anOverlay').classList.toggle('an-v2-fim', !S.acesso && ((S.modo === 'wizard' && S.passo >= 6) || S.modo === 'painel' || S.modo === 'regras'));   // só estilo: Resumo/Pagamento, Meus anúncios e Regras
    $('anArea').textContent = u('area') + (S.codigo && S.modo === 'wizard' ? ' · ' + S.codigo : '');
    $('anTitulo').textContent = S.acesso ? u('acessoT') : S.modo === 'painel' ? u('meus') : S.modo === 'regras' ? RG().titulo : S.modo === 'pacote' ? (S.pk && S.pk.grupo === 'empreendedor' ? empTx('pkT') : u('pkT')) : u('titulo');
    if (S.acesso) $('anArea').textContent = 'Data Room';
    if (S.modo === 'regras') $('anArea').textContent = RG().area;
    $('anMeus').hidden = !(us && anunciaReal(us)) || S.modo === 'painel' || S.modo === 'regras' || !!S.acesso;
    const et = $('anEtapas');
    if (et) { et.hidden = !!S.acesso || !!S.alt || !['wizard', 'pacote'].includes(S.modo); if (!et.hidden) et.innerHTML = htmlEtapas(); }
    $('anMeus').textContent = u('meus');
    $('anSair').hidden = !us || !!S.acesso;   // botão Sair sempre à vista enquanto a pessoa estiver logada
    $('anSair').textContent = u('sair');
    const passos = $('anPassos');
    passos.hidden = S.modo !== 'wizard' || (!S.acesso && S.passo >= 6);
    if (S.modo === 'wizard') {
      passos.classList.toggle('an-passos-2', !!S.acesso);
      passos.innerHTML = u('passos').slice(0, S.acesso ? 2 : 7).map((n, i) => `<li class="${i < S.passo ? 'feito' : ''} ${i === S.passo ? 'atual' : ''}"><button type="button" data-ir="${i}" ${podeIr(i) ? '' : 'disabled'}><span class="j-num">${i < S.passo ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>' : i + 1}</span><span class="an-pn">${esc(n)}</span></button></li>`).join('');
      const atual = passos.querySelector('.atual'); if (atual && atual.scrollIntoView) atual.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    destruirMapa();
    const corpo = $('anCorpo');
    const rolagem = corpo.scrollTop;
    corpo.innerHTML = (online() ? '' : `<p class="an-demo">${esc(u('demo'))}</p>`) + (S.modo === 'painel' ? htmlPainel() : S.modo === 'regras' ? htmlRegras() : S.modo === 'pacote' ? htmlPacote() : [htmlConta, htmlQual, htmlTipo, htmlDados, htmlDetalhes, htmlLastro, htmlRevisao][S.passo]());
    corpo.scrollTop = rolagem;
    ligar();
    corpo.querySelectorAll('.pk-total dd').forEach(d => d.classList.toggle('pk-longo', d.textContent.length > 12));   // só estilo: valor longo usa letra menor
    rodape();
    if (S.modo === 'wizard' && S.passo === 3) criarMapa();
    if (S.pdf && S.pdf.ids) S.pdf.ids.forEach(k => { const el = document.getElementById('an-' + k); const w = el && (el.closest('label') || el.closest('.an-campo')); if (w) w.classList.add('an-pdf-campo'); });
    if (S.foco) { const el = corpo.querySelector(S.foco); S.foco = null; if (el) { el.focus(); if (el.scrollIntoView) el.scrollIntoView({ block: 'center' }); } }
  }

  function podeIr(i) {
    const us = B().usuario();
    if (S.alt) return i >= 3;
    if (i === 0) return true;
    if (!us || !anuncia(us)) return false;
    if (i <= 2) return true;
    return !!S.d.subcategoria;
  }

  function rodape() {
    const v = $('anVoltar'), a = $('anAvancar'), c = $('anContador');
    v.textContent = u('voltar');
    if (S.modo === 'painel') {
      v.hidden = true; c.textContent = '';
      a.textContent = '+ ' + u('novo'); a.disabled = false; return;
    }
    if (S.modo === 'regras') { v.hidden = true; c.textContent = ''; a.textContent = RG().botao; a.disabled = false; return; }
    if (S.modo === 'pacote') { v.hidden = true; c.textContent = u('etapaDe').replace('{a}', 1); a.textContent = S.pk && S.pk.grupo === 'empreendedor' ? empTx('btn') : u('pkOkBtn'); a.disabled = !!S.ocupado; return; }
    v.hidden = false; v.disabled = (S.passo === 0 && !S.alt) || S.ocupado;
    c.textContent = S.acesso ? u('passoDe').replace('{a}', S.passo + 1).replace('{b}', 2) : u('etapaDe').replace('{a}', etapaAtual() + 1) + (S.passo < 6 ? ' · ' + u('passoDe').replace('{a}', S.passo + 1).replace('{b}', PASSOS - 1) : '');
    const editavel = ['rascunho', 'ajuste_solicitado'].includes(S.status);
    a.disabled = S.ocupado;
    a.textContent = S.passo === 6 ? (S.alt ? u('altEnviar') : editavel ? u('enviar') : u('meus')) : S.passo === 0 && !B().usuario() ? (S.conta.criar ? u('criarBtn') : u('entrarBtn')) : S.passo === 1 && !nivel2() ? u('qualBtn') : u('continuar');
  }
  const nivel2 = () => { const us = B().usuario(); return !!us && (us.nivel || 1) >= 2; };

  // ---------- peças ----------
  const erroHtml = () => (S.erro ? `<p class="j-erro an-erro" role="alert">${esc(S.erro)}</p>` : '');
  const toggles = (nome, opcoes, atual, rot) => `<fieldset class="j-cond an-tg"><legend>${esc(rot)}</legend>${opcoes.map(([v, t]) => `<button type="button" data-tg="${esc(nome)}" data-v="${esc(v)}" class="${atual === v ? 'ativo' : ''}" aria-pressed="${atual === v}">${esc(t)}</button>`).join('')}</fieldset>`;

  // ---------- telefone com DDI + máscara (diretoria, dez/2026) ----------
  // [ddi, bandeira, nome pt] — os polos primeiro; o valor salvo continua "+DDI número" (E.164 legível)
  const DDIS = [['55', '🇧🇷', 'Brasil'], ['1', '🇺🇸', 'EUA / Canadá'], ['351', '🇵🇹', 'Portugal'], ['34', '🇪🇸', 'Espanha'], ['44', '🇬🇧', 'Reino Unido'], ['33', '🇫🇷', 'França'],
    ['39', '🇮🇹', 'Itália'], ['49', '🇩🇪', 'Alemanha'], ['353', '🇮🇪', 'Irlanda'], ['41', '🇨🇭', 'Suíça'], ['966', '🇸🇦', 'Arábia Saudita'], ['971', '🇦🇪', 'Emirados Árabes'],
    ['974', '🇶🇦', 'Catar'], ['91', '🇮🇳', 'Índia'], ['81', '🇯🇵', 'Japão'], ['54', '🇦🇷', 'Argentina'], ['598', '🇺🇾', 'Uruguai'], ['56', '🇨🇱', 'Chile'], ['52', '🇲🇽', 'México'], ['595', '🇵🇾', 'Paraguai']];
  const DDI_IDIOMA = { pt: '55', en: '1', es: '34', ar: '966' };
  function separarTel(v) {
    const t = String(v || '').trim(), dig = t.replace(/\D/g, '');
    if (t.startsWith('+')) { const d = DDIS.map(x => x[0]).sort((a, b) => b.length - a.length).find(x => dig.startsWith(x)); if (d) return { ddi: d, num: dig.slice(d.length) }; }
    return { ddi: DDI_IDIOMA[idi()] || '55', num: dig };
  }
  function formatarTel(ddi, num) {
    const n = String(num || '').replace(/\D/g, '');
    if (ddi === '55') {   // (11) 99999-9999 · (11) 3333-4444
      const x = n.slice(0, 11);
      if (x.length <= 2) return x.length ? `(${x}` : '';
      const resto = x.slice(2), corte = x.length === 11 ? 5 : 4;
      return `(${x.slice(0, 2)}) ${resto.length > corte ? resto.slice(0, corte) + '-' + resto.slice(corte) : resto}`;
    }
    if (ddi === '1') {   // (555) 555-5555
      const x = n.slice(0, 10);
      if (x.length <= 3) return x.length ? `(${x}` : '';
      return `(${x.slice(0, 3)}) ${x.length > 6 ? x.slice(3, 6) + '-' + x.slice(6) : x.slice(3)}`;
    }
    return n.slice(0, 12).replace(/(\d{3})(?=\d)/g, '$1 ').trim();   // demais países: grupos de 3
  }
  function campoTel(valor) {
    const { ddi, num } = separarTel(valor);
    const ph = ddi === '55' ? '(11) 99999-9999' : ddi === '1' ? '(555) 555-5555' : '600 000 000';
    return `<div class="an-campo an-tel"><span id="anTelRot">${esc(u('tel'))}</span><div class="an-tel-l">
      <select id="anDdi" aria-label="${esc(u('ddi'))}">${DDIS.map(([d, b, n]) => `<option value="${d}" ${d === ddi ? 'selected' : ''}>${b} +${d} · ${esc(n)}</option>`).join('')}</select>
      <input id="anTelNum" type="tel" inputmode="tel" autocomplete="tel-national" aria-labelledby="anTelRot" placeholder="${ph}" value="${esc(formatarTel(ddi, num))}">
      <input type="hidden" data-q="telefone" id="anTel" value="${esc(num ? '+' + ddi + ' ' + formatarTel(ddi, num) : '')}"></div></div>`;
  }
  function ligarTel() {
    const sel = $('anDdi'), inp = $('anTelNum'), hid = $('anTel'); if (!sel || !inp) return;
    const sync = () => {
      const pos = inp.value.length - inp.selectionStart;
      inp.value = formatarTel(sel.value, inp.value);
      try { const q = Math.max(0, inp.value.length - pos); inp.setSelectionRange(q, q); } catch (_) {}
      const dig = inp.value.replace(/\D/g, '');
      hid.value = dig ? `+${sel.value} ${inp.value}` : '';
      S.conta.telefone = hid.value;
      inp.placeholder = sel.value === '55' ? '(11) 99999-9999' : sel.value === '1' ? '(555) 555-5555' : '600 000 000';
    };
    inp.addEventListener('input', sync); sel.addEventListener('change', () => { sync(); inp.focus(); });
  }

  // ---------- data de nascimento em Dia / Mês / Ano (inglês: Mês / Dia / Ano) ----------
  function mesesNomes(loc) {
    loc = loc || ({ pt: 'pt-BR', en: 'en-US', es: 'es', ar: 'ar' }[idi()] || 'pt-BR');
    return Array.from({ length: 12 }, (_, i) => { const n = new Intl.DateTimeFormat(loc, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, i, 1))); return n[0].toUpperCase() + n.slice(1); });
  }
  function campoNascimento(valor) {
    const [a, m, d] = String(valor || '').split('-');
    const P = S.nasc || (S.nasc = { d: d ? String(+d) : '', m: m ? String(+m) : '', a: a || '' });
    const lg = idi(), loc = { pt: 'pt-BR', en: 'en-US', es: 'es', ar: 'ar' }[lg] || 'pt-BR';
    const meses = mesesNomes(loc);
    const anoMax = new Date().getFullYear() - 18;
    const op = (lista, sel) => lista.map(([v, t]) => `<option value="${v}" ${String(sel) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('');
    const caixa = { d: `<select data-nasc="d" aria-label="${esc(u('nDia'))}"><option value="">${esc(u('nDia'))}</option>${op(Array.from({ length: 31 }, (_, i) => [i + 1, i + 1]), P.d)}</select>`,
      m: `<select data-nasc="m" aria-label="${esc(u('nMes'))}"><option value="">${esc(u('nMes'))}</option>${op(meses.map((n, i) => [i + 1, n]), P.m)}</select>`,
      a: `<select data-nasc="a" aria-label="${esc(u('nAno'))}"><option value="">${esc(u('nAno'))}</option>${op(Array.from({ length: anoMax - 1919 }, (_, i) => [anoMax - i, anoMax - i]), P.a)}</select>` };
    const ordem = lg === 'en' ? ['m', 'd', 'a'] : ['d', 'm', 'a'];
    return `<div class="an-campo an-nasc"><span id="anNascRot">${esc(u('nasc'))} *</span><div class="an-nasc-l ${lg === 'en' ? 'mda' : ''}" role="group" aria-labelledby="anNascRot">${ordem.map(k => caixa[k]).join('')}</div></div>`;
  }
  function ligarNascimento() {
    document.querySelectorAll('[data-nasc]').forEach(el => el.addEventListener('change', () => {
      const P = S.nasc || (S.nasc = {}); P[el.dataset.nasc] = el.value;
      const ok = P.d && P.m && P.a, dias = ok ? new Date(Date.UTC(+P.a, +P.m, 0)).getUTCDate() : 31;
      if (ok && +P.d > dias) { S.q.nascimento = ''; return; }   // ex.: 31 de fevereiro
      S.q.nascimento = ok ? `${P.a}-${String(P.m).padStart(2, '0')}-${String(P.d).padStart(2, '0')}` : '';
    }));
  }

  // Fair Housing Act (EUA): aviso contra termos discriminatórios na descrição
  const FH_TERMOS = /\b(no kids|no children|adults? only|singles? only|no singles|whites? only|no blacks?|christians? only|no muslims?|no jews?|no section ?8|no wheelchairs?|no disabled|male only|female only|ideal for young professionals only|sem crian[cç]as|somente brancos|apenas brancos|apenas crist[aã]os|sem deficientes|somente solteiros|apenas homens|apenas mulheres)\b/i;
  const FH_OK = { pt: 'Anúncios nos EUA seguem o Fair Housing Act: não use termos que discriminem por raça, cor, religião, sexo, origem, família ou deficiência.', en: 'US listings follow the Fair Housing Act: do not use terms that discriminate by race, color, religion, sex, national origin, family status or disability.', es: 'Los anuncios en EE. UU. siguen el Fair Housing Act: no use términos que discriminen por raza, color, religión, sexo, origen, familia o discapacidad.', ar: 'تلتزم الإعلانات في الولايات المتحدة بقانون Fair Housing Act: لا تستخدم عبارات تميّز بسبب العرق أو اللون أو الدين أو الجنس أو الأصل أو الأسرة أو الإعاقة.' };
  const FH_ALERTA = { pt: 'Atenção: a descrição contém termo possivelmente discriminatório (“{t}”). Remova antes de enviar à auditoria.', en: 'Warning: the description contains a possibly discriminatory term (“{t}”). Remove it before submitting for review.', es: 'Atención: la descripción contiene un término posiblemente discriminatorio (“{t}”). Retírelo antes de enviar a auditoría.', ar: 'تنبيه: يحتوي الوصف على عبارة قد تكون تمييزية («{t}»). أزلها قبل الإرسال للمراجعة.' };
  const fhMsg = txt => { const m = FH_TERMOS.exec(String(txt || '')); return m ? FH_ALERTA[idi()].replace('{t}', m[0]) : FH_OK[idi()]; };
  const campoTxt = (nome, rot, valor, extra = '') => `<label><span>${esc(rot)}</span><input data-q="${esc(nome)}" value="${esc(valor || '')}" ${extra}></label>`;

  // campo genérico do formulário dinâmico (formularios.js)
  function campo(c, valor, bloco) {
    const id = `an-${bloco}-${c.id}`;
    const rot = `<span>${esc(c.rotulo)}${c.unidade ? ` <i class="an-un">(${esc(c.unidade)})</i>` : ''}${c.obrig ? ' <b class="an-ob" title="' + esc(u('obrig')) + '">*</b>' : ''}</span>`;
    const da = `data-bloco="${bloco}" data-campo="${esc(c.id)}" id="${id}"`;
    const vazio = valor === undefined || valor === null ? '' : valor;
    const moedaCod = S.d.moeda || 'BRL';
    switch (c.tipo) {
      case 'area_texto': return `<label class="larga">${rot}<textarea ${da} rows="3">${esc(vazio)}</textarea></label>${c.id === 'descricao' && F.ehUS(S.d) ? `<p class="an-dica larga fh-aviso" id="fhAviso" role="status">${esc(fhMsg(vazio))}</p>` : ''}`;
      case 'numero': case 'pct': return `<label>${rot}<input ${da} type="number" inputmode="decimal" step="any" min="0" value="${esc(vazio)}" ${c.tipo === 'pct' ? 'max="1000" placeholder="%"' : ''}></label>`;
      case 'moeda': return `<label>${rot}<span class="an-moeda"><i>${moedaCod}</i><input ${da} data-tipo="moeda" inputmode="numeric" autocomplete="off" value="${vazio === '' ? '' : esc(fmtInt(vazio))}"></span></label>`;
      case 'data': {   // mês/ano em listas (sem o calendário padrão do celular); guarda AAAA-MM-01
        const [ya, ma] = String(vazio).split('-'), hoje = new Date().getFullYear();
        const ms = mesesNomes().map((n, i) => `<option value="${i + 1}" ${+ma === i + 1 ? 'selected' : ''}>${esc(n)}</option>`).join('');
        const as = Array.from({ length: 16 }, (_, i) => hoje - 3 + i).map(a => `<option value="${a}" ${+ya === a ? 'selected' : ''}>${a}</option>`).join('');
        return `<div class="an-campo">${rot}<div class="an-mesano" data-mesano="${id}"><select data-ma="m" aria-label="${esc(u('nMes'))}"><option value="">${esc(u('nMes'))}</option>${ms}</select><select data-ma="a" aria-label="${esc(u('nAno'))}"><option value="">${esc(u('nAno'))}</option>${as}</select><input type="hidden" ${da} value="${esc(vazio)}"></div></div>`;
      }
      case 'url': return `<label class="larga">${rot}<input ${da} type="url" inputmode="url" placeholder="https://" value="${esc(vazio)}"></label>`;
      case 'sim_nao': return `<div class="an-campo">${rot}<div class="an-chips" role="group">${[['Sim', u('sim')], ['Não', u('nao')]].map(([v, t]) => `<button type="button" ${da.replace(`id="${id}"`, '')} data-v="${v}" class="${vazio === v ? 'ativo' : ''}" aria-pressed="${vazio === v}">${esc(t)}</button>`).join('')}</div></div>`;
      case 'opcoes':
        if (c.opcoes.length <= 3 || c.id === 'situacao' || c.id === 'moeda') {
          const nomeOp = o => (c.id === 'situacao' ? nomeTx(TX.STATUS.find(s => s.id === o)) : o);
          return `<div class="an-campo">${rot}<div class="an-chips" role="group">${c.opcoes.map(o => `<button type="button" ${da.replace(`id="${id}"`, '')} data-v="${esc(o)}" class="${vazio === o ? 'ativo' : ''}" aria-pressed="${vazio === o}">${esc(nomeOp(o))}</button>`).join('')}</div></div>`;
        }
        return `<label>${rot}<select ${da}><option value="">${esc(u('selecione'))}</option>${c.opcoes.map(o => `<option ${vazio === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
      case 'multi': {
        const arr = Array.isArray(vazio) ? vazio : [];
        return `<div class="an-campo larga">${rot}<div class="an-chips" role="group">${c.opcoes.map(o => `<button type="button" ${da.replace(`id="${id}"`, '')} data-multi="1" data-v="${esc(o)}" class="${arr.includes(o) ? 'ativo' : ''}" aria-pressed="${arr.includes(o)}">${esc(o)}</button>`).join('')}</div></div>`;
      }
      default: return `<label class="${c.id === 'titulo' || c.id === 'endereco' ? 'larga' : ''}">${rot}<input ${da} value="${esc(vazio)}" ${c.id === 'cep' ? 'inputmode="numeric" autocomplete="postal-code"' : ''}></label>`;
    }
  }
  const fmtInt = v => { const n = Math.round(Number(String(v).replace(/\D/g, '')) || 0); return n ? n.toLocaleString('pt-BR') : ''; };
  const base = id => F.BASE.find(c => c.id === id);
  const ativo = (c, obj) => !c.quando || c.quando(obj);
  const camposBase = ids => ids.map(id => base(id)).filter(c => c && ativo(c, S.d)).map(c => campo(c, S.d[c.id], 'base')).join('');

  // ---------- passo 0: conta ----------
  function htmlConta() {
    const us = B().usuario();
    if (us) {
      const perfisTxt = (us.perfis || [us.perfil]).map(p => u('p_' + p) !== 'p_' + p ? u('p_' + p) : p).join(' · ');
      let h = `<h3>${esc(u('contaT'))}</h3><div class="j-ok an-conectado"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(u('conectado'))} <b>${esc(us.nome)}</b> · ${esc(us.email)}<br><small>${esc(perfisTxt)} · ${us.tipoPessoa === 'pj' ? esc(u('pj')) : esc(u('pf'))} · Nível ${us.nivel || 1}</small></span></div>`;
      if (!anuncia(us)) {
        h += `<p class="j-txt">${esc(u('soInvestidor'))}</p><div class="an-chips" role="group">${ANUNCIANTES.map(p => `<button type="button" data-addperfil="${p}" class="${S.conta.perfis.includes(p) ? 'ativo' : ''}">${esc(u('p_' + p))}</button>`).join('')}</div>`;
      }
      return h + erroHtml() + `<p class="an-acoes-l"><button type="button" class="j-link" data-acao="sair">${esc(u('trocar'))}</button>${S.acesso ? '' : linkRegras()}</p>`;
    }
    const c = S.conta;
    let h = `<h3>${esc(u('contaT'))}</h3><p class="j-txt">${esc(S.acesso ? u('acessoTxt') : u('contaTxt'))}${S.acesso ? '' : ' ' + linkRegras()}</p>`;
    h += `<div class="an-abas" role="tablist"><button type="button" role="tab" data-aba="1" class="${c.criar ? 'ativo' : ''}" aria-selected="${c.criar}">${esc(u('criar'))}</button><button type="button" role="tab" data-aba="0" class="${!c.criar ? 'ativo' : ''}" aria-selected="${!c.criar}">${esc(u('entrar'))}</button></div>`;
    if (!c.criar) {
      return h + `<form class="j-form an-form" id="anFormConta" novalidate>${campoTxt('email', u('email'), c.email, 'type="email" autocomplete="email" inputmode="email"')}${campoTxt('senha', u('senha'), c.senha, 'type="password" autocomplete="current-password"')}${erroHtml()}<button type="submit" hidden></button></form><p class="an-acoes-l"><button type="button" class="j-link" data-esqueci>${esc(window.RecuperarSenha ? RecuperarSenha.rotulo() : '')}</button></p>`;
    }
    h += `<form class="j-form an-form" id="anFormConta" novalidate>`;
    h += `<div class="larga">${toggles('tipoPessoa', [['pf', u('pf')], ['pj', u('pj')]], c.tipoPessoa, '')}</div>`;
    h += `<div class="an-campo larga"><span>${esc(u('perfis'))}</span><div class="an-chips" role="group">${[...ANUNCIANTES, 'investidor'].map(p => `<button type="button" data-perfil="${p}" class="${c.perfis.includes(p) ? 'ativo' : ''}" aria-pressed="${c.perfis.includes(p)}">${esc(u('p_' + p))}</button>`).join('')}</div></div>`;
    h += campoTxt('nome', c.tipoPessoa === 'pj' ? u('razao') : u('nome'), c.nome, 'autocomplete="name" class="an-larga"');
    h += campoTxt('email', u('email'), c.email, 'type="email" autocomplete="email" inputmode="email"');
    h += campoTel(c.telefone);
    h += campoTxt('pais', u('pais'), c.pais, 'autocomplete="country-name"');
    h += campoTxt('senha', u('senha'), c.senha, 'type="password" autocomplete="new-password"');
    return h + erroHtml() + `<button type="submit" hidden></button></form>`;
  }

  // ---------- passo 1: qualificação Nível 2 ----------
  function htmlQual() {
    const us = B().usuario() || {};
    if (nivel2()) {
      return `<h3>${esc(u('qualT'))}</h3><div class="j-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(u('qualOk'))}</span></div>` + (S.acesso ? '' : htmlVarredura());
    }
    const q = S.q, pj = us.tipoPessoa === 'pj';
    const ext = !!(S.d && S.d.plano && S.d.plano.mercado === 'us') || (!!us.pais && !/brasil|brazil/i.test(us.pais));   // fora do Brasil: sem CPF/CEP
    q.estrangeiro = ext ? 'Sim' : '';
    const eua = !!(S.d && S.d.plano && S.d.plano.mercado === 'us'), pfUS = eua ? S.d.plano.perfil : '';
    if (!eua && q.docTipo) q.docTipo = '';
    const sel = (nome, rot, ops) => `<label><span>${esc(rot)}</span><select data-q="${nome}"><option value="">${esc(u('selecione'))}</option>${ops.map(o => `<option ${q[nome] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    let h = `<h3>${esc(u('qualT'))}</h3><p class="j-txt">${esc(u('qualTxt'))}</p><form class="j-form an-form" id="anFormQual" novalidate>`;
    if (pj) {
      h += campoTxt('razaoSocial', 'Razão social *', q.razaoSocial || us.nome) + campoTxt('nomeFantasia', 'Nome fantasia', q.nomeFantasia);
      h += ext ? campoTxt('documento', 'EIN / Company registration no. *', q.documento, 'autocomplete="off"') : campoTxt('documento', 'CNPJ *', q.documento, 'inputmode="numeric" data-mask="cnpj" placeholder="00.000.000/0000-00"');
      h += sel('naturezaJuridica', 'Natureza jurídica', ['LTDA', 'S.A.', 'SLU', 'MEI', 'Outra']);
      h += campoTxt('representante', 'Representante legal *', q.representante) + campoTxt('representanteCargo', u('cargo'), q.representanteCargo) + (ext ? campoTxt('representanteCpf', 'Representative ID / passport no. *', q.representanteCpf, 'autocomplete="off"') : campoTxt('representanteCpf', 'CPF do representante *', q.representanteCpf, 'inputmode="numeric" data-mask="cpf" placeholder="000.000.000-00"'));
      h += `<label class="larga"><span>Beneficiários finais (≥ 25%) *</span><textarea data-q="beneficiarios" rows="2" placeholder="Nome — participação %">${esc(q.beneficiarios || '')}</textarea></label>`;
    } else {
      if (eua) h += sel('docTipo', 'ID document type *', ['Passport', 'Driver’s License', 'EIN']);
      h += eua ? campoTxt('documento', 'ID document number *', q.documento, 'autocomplete="off"') : ext ? campoTxt('documento', 'Passport / Tax ID (SSN, ITIN) *', q.documento, 'autocomplete="off"') : campoTxt('documento', 'CPF *', q.documento, 'inputmode="numeric" data-mask="cpf" placeholder="000.000.000-00"');
      h += campoTxt('nacionalidade', 'Nacionalidade *', q.nacionalidade);
      h += campoNascimento(q.nascimento);
      h += sel('estadoCivil', 'Estado civil *', ['Solteiro(a)', 'Casado(a)', 'União estável', 'Divorciado(a)', 'Viúvo(a)']);
      if (['Casado(a)', 'União estável'].includes(q.estadoCivil)) {
        h += sel('regimeBens', 'Regime de bens', ['Comunhão parcial', 'Comunhão universal', 'Separação total', 'Participação final nos aquestos']);
        h += campoTxt('conjuge', 'Nome do cônjuge / companheiro(a)', q.conjuge);
      }
      h += campoTxt('profissao', 'Profissão *', q.profissao);
    }
    h += `<p class="an-sub larga">Endereço ${pj ? 'da sede' : 'residencial'}</p>`;
    h += ext ? campoTxt('cep', 'ZIP / postal code *', q.cep, 'autocomplete="postal-code"') : campoTxt('cep', 'CEP *', q.cep, 'inputmode="numeric" data-mask="cep" data-cep="q" autocomplete="postal-code"');
    h += campoTxt('uf', ext ? 'State' : 'UF', q.uf) + campoTxt('cidade', 'Cidade *', q.cidade) + campoTxt('bairro', 'Bairro', q.bairro);
    h += `<label class="larga"><span>Endereço *</span><input data-q="endereco" value="${esc(q.endereco || '')}" autocomplete="street-address"></label>`;
    h += campoTxt('numero', 'Número', q.numero) + campoTxt('complemento', 'Complemento', q.complemento);
    if (S.msgCep) h += `<p class="an-dica larga">${esc(S.msgCep)}</p>`;
    const brk = (us.perfis || []).some(p => p === 'corretor' || p === 'imobiliaria');
    q.atuaEUA = eua ? 'Sim' : ''; q.perfilUS = eua ? pfUS : '';
    if (eua && pfUS !== 'empreendedor') {
      h += `<p class="an-sub larga">US Market · ${esc({ proprietario: 'Owner / FSBO', corretor: 'Sales Associate / Agent', imobiliaria: 'Brokerage', incorporadora: 'Developer' }[pfUS] || '')}</p>`;
      if (pfUS === 'proprietario') h += `<label class="larga an-aceite"><input type="checkbox" data-q="declaraTitularidade" ${q.declaraTitularidade === true ? 'checked' : ''}><span>${esc({ pt: 'Declaro, eletronicamente, ser titular legítimo do imóvel ou possuir procuração legal para anunciá-lo. Não anunciarei imóvel de terceiros sem licença estadual.', en: 'I electronically declare that I am the legitimate owner of the property or hold a legal power of attorney to list it. I will not list third-party property without a state license.', es: 'Declaro electrónicamente ser titular legítimo del inmueble o contar con poder legal para anunciarlo. No anunciaré inmuebles de terceros sin licencia estatal.', ar: 'أُقرّ إلكترونياً بأنني المالك الشرعي للعقار أو أحمل وكالة قانونية لعرضه. ولن أعرض عقار الغير دون ترخيص ولاية.' }[idi()])} *</span></label>`;
      if (pfUS === 'corretor') h += campoTxt('licencaUF', 'State of License (e.g. FL, NY, CA, TX) *', q.licencaUF, 'maxlength="30"') + campoTxt('licencaEUA', 'State Real Estate License Number *', q.licencaEUA) + campoTxt('brokerageNome', 'Sponsoring Brokerage Name *', q.brokerageNome) + campoTxt('brokerageEIN', 'Brokerage EIN / SSN *', q.brokerageEIN, 'autocomplete="off" inputmode="numeric"') + `<p class="an-dica larga">${esc({ pt: 'Regra legal dos EUA: um Sales Associate não pode anunciar de forma independente sem vínculo ativo com uma Brokerage.', en: 'US legal rule: a Sales Associate cannot advertise independently without an active affiliation with a Brokerage.', es: 'Regla legal de EE. UU.: un Sales Associate no puede anunciar de forma independiente sin vínculo activo con una Brokerage.', ar: 'قاعدة قانونية أمريكية: لا يجوز لـ Sales Associate الإعلان باستقلالية دون ارتباط فعّال بشركة Brokerage.' }[idi()])}</p>`;
      if (pfUS === 'imobiliaria') h += campoTxt('licencaEUA', 'Brokerage License Number *', q.licencaEUA) + campoTxt('licencaUF', 'Issuing state *', q.licencaUF, 'maxlength="30"');
      if (pfUS === 'incorporadora') h += campoTxt('registroIncorporacao', 'Incorporation registration (Developer) *', q.registroIncorporacao);
      if (pfUS === 'imobiliaria' || pfUS === 'incorporadora') h += campoTxt('qualifyingNome', 'Qualifying / Principal Broker — name *', q.qualifyingNome) + campoTxt('qualifyingLicenca', 'Qualifying / Principal Broker — license *', q.qualifyingLicenca);
      h += campoTxt('regioesAtuacao', u('regioes'), q.regioesAtuacao);
    } else if (brk) h += campoTxt('creci', (us.perfis || []).includes('imobiliaria') && pj ? 'CRECI jurídico *' : 'CRECI *', q.creci, 'placeholder="Nº / UF"') + campoTxt('regioesAtuacao', u('regioes'), q.regioesAtuacao, 'placeholder="Ex.: Grande SP, litoral norte"');
    h += `<div class="an-campo"><span>Pessoa politicamente exposta (PEP) *</span><div class="an-chips">${['Sim', 'Não'].map(v => `<button type="button" data-qtg="pep" data-v="${v}" class="${q.pep === v ? 'ativo' : ''}">${v === 'Sim' ? esc(u('sim')) : esc(u('nao'))}</button>`).join('')}</div></div>`;
    h += sel('origemRecursos', 'Origem dos recursos *', ['Atividade profissional', 'Atividade empresarial', 'Venda de bens', 'Herança / doação', 'Investimentos', 'Outra']);
    h += `<label class="larga an-arq"><span>${pj ? 'Contrato social e documento do representante' : 'Documento com foto (RG, CNH ou passaporte)'}</span><input type="file" data-qarq="documentos" accept="image/*,application/pdf" multiple>${q.documentos && q.documentos.length ? `<small>${esc(q.documentos.join(', '))}</small>` : ''}</label>`;
    h += `<label class="larga an-aceite"><input type="checkbox" data-q="aceite" ${q.aceite ? 'checked' : ''}><span>Declaro que as informações são verdadeiras e autorizo a verificação cadastral (KYC/PLD).</span></label>`;
    h += erroHtml() + `<button type="submit" hidden></button></form>` + (S.acesso ? '' : `<p class="an-acoes-l"><button type="button" class="j-link" data-acao="depois">${esc(u('depois'))} →</button></p>`);
    return h;
  }

  // ---------- passo 2: tipo (Trilha → 5 Categorias → Subtipo → Mobiliário → Estágio de obra) ----------
  const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICONE_CAT = {
    casa: ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    predio: ic('<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>'),
    galpao: ic('<path d="M2 20V9l10-5 10 5v11"/><path d="M6 20v-7h12v7"/><path d="M6 16h12"/>'),
    agro: ic('<path d="M12 21V10"/><path d="M12 14c-4 0-6-3-6-7 4 0 6 3 6 7z"/><path d="M12 11c0-4 2-7 6-7 0 4-2 7-6 7z"/><path d="M4 21h16"/>'),
    terreno: ic('<path d="M3 18l5-9 4 6 3-4 6 7z"/><path d="M14 4v5"/><path d="M14 4h4l-1 1.5 1 1.5h-4"/>')
  };
  function htmlTipo() {
    const d = S.d, meus = perfisAnuncio(B().usuario());
    if (!meus.includes(d.perfilAnuncio) && meus.length) d.perfilAnuncio = meus[0];
    if (PL && PL.completo(d.plano) && meus.includes(d.plano.perfil)) { d.perfilAnuncio = d.plano.perfil; if (d.plano.grupo === 'empreendedor') d.modalidade = d.plano.pacote; }
    let h = PL && PL.completo(d.plano) && meus.includes(d.plano.perfil) ? htmlPacoteResumo() : `<div class="an-campo an-como"><span>${esc(u('anunciarComo'))} <b class="an-ob">*</b></span><div class="an-chips" role="group">${meus.map(p => `<button type="button" data-pa="${p}" class="${d.perfilAnuncio === p ? 'ativo' : ''}" aria-pressed="${d.perfilAnuncio === p}">${esc(u('p_' + p))}</button>`).join('')}</div><small class="an-dica">${esc(F.ehUS(d) && d.plano && d.plano.perfil !== 'empreendedor' ? tu('como') : u('anunciarComoTxt'))} ${linkRegras()}</small></div>`;
    if (F.ehEmpreendedor(d) && !(PL && PL.completo(d.plano))) h += `<div class="an-campo an-como"><span>${esc(u('modalidadeT'))} <b class="an-ob">*</b></span><div class="an-chips" role="group">${F.MODALIDADES.map(m => `<button type="button" data-mod="${m.id}" class="${d.modalidade === m.id ? 'ativo' : ''}" aria-pressed="${d.modalidade === m.id}">${esc(m.rotulo)}</button>`).join('')}</div></div>`;
    h += `<h3>${esc(u('tipoT'))}</h3><div class="an-trilhas">`;
    TX.FRENTES.forEach((f, i) => {
      h += `<button type="button" class="an-trilha ${d.frente === f.id ? 'ativo' : ''}" data-frente="${f.id}" aria-pressed="${d.frente === f.id}"><small>${esc(i ? u('trilhaB') : u('trilhaA'))}</small><b>${esc(nomeTx(f))}</b><span>${esc((f.descricao && (f.descricao[idi()] || f.descricao.pt)) || '')}</span></button>`;
    });
    h += '</div>';
    const fr = TX.frente(d.frente);
    if (fr) {
      // 1) as 5 categorias principais
      h += `<p class="an-sub">${esc(u('escolhaCat'))}</p><div class="an-cat5">${TX.CATEGORIAS.map(c => `<button type="button" data-cat="${c.id}" class="${d.categoria === c.id ? 'ativo' : ''}" aria-pressed="${d.categoria === c.id}">${ICONE_CAT[c.icone] || ''}<b>${esc(nomeTx(c))}</b><small>${c.subcategorias.length} ${esc(u('subcategoria').toLowerCase())}s</small></button>`).join('')}</div>`;
      const cat = TX.categoria(d.categoria);
      if (cat) {
        // 2) subtipos, agrupados como na lista da diretoria
        h += `<p class="an-sub">${esc(u('subcategoria'))} <b class="an-ob">*</b></p><div class="an-grupos">${cat.grupos.map(g => `<div class="an-grupo"><span>${esc(nomeTx(g))}</span><div class="an-chips" role="group">${g.subcategorias.map(x => `<button type="button" data-sub="${x.id}" class="${d.subcategoria === x.id ? 'ativo' : ''}" aria-pressed="${d.subcategoria === x.id}">${esc(nomeTx(x))}</button>`).join('')}</div></div>`).join('')}</div>`;
        // 3) mobiliário (Residencial e Comercial)
        if (TX.pedeMobiliario(cat.id, d.subcategoria)) h += `<p class="an-sub">${esc(u('mobiliarioT'))} <b class="an-ob">*</b></p><div class="an-subs an-mob">${TX.MOBILIARIO.map(m => `<button type="button" data-mob="${m.id}" class="${d.mobiliario === m.id ? 'ativo' : ''}" aria-pressed="${d.mobiliario === m.id}"><b>${esc(nomeTx(m))}</b><span>${esc(m.descricao[idi()] || m.descricao.pt)}</span></button>`).join('')}</div>`;
        // 4) estágio de obra
        h += `<p class="an-sub">${esc(u('estagioT'))} <b class="an-ob">*</b></p><div class="an-chips" role="group">${TX.STATUS.map(x => `<button type="button" data-est="${x.id}" class="${d.situacao === x.id ? 'ativo' : ''}" aria-pressed="${d.situacao === x.id}">${esc(nomeTx(x))}</button>`).join('')}</div>`;
      }
    }
    return h + erroHtml();
  }

  // ---------- passo 3: dados (bloco base) ----------
  function htmlDados() {
    const d = S.d;
    let h = `<h3>${esc(u('dadosT'))}</h3>${barraCompl()}<div class="j-form an-form">`;
    h += htmlPdf();
    h += camposBase(['titulo', 'descricao']);
    h += `<p class="an-sub larga">${esc(u('local'))}</p>`;
    h += camposBase(['pais', 'cep', 'uf', 'cidade', 'bairro', 'endereco']);
    if (F.ehUS(d)) h += campoUS(['condado']);
    if (window.LicencasPais && F.paisChave) h += camposBase(['licencaLocal', 'licencaLocalValidade']) + LicencasPais.painel(F.paisChave(d));   // diretoria 22/12: licença e documentos por país
    if (S.msgCep) h += `<p class="an-dica larga">${esc(S.msgCep)}</p>`;
    h += `<div class="larga an-mapa-bloco"><div class="an-mapa-topo"><span class="an-dica">${esc(u('mapaDica'))}</span><button type="button" class="j-link" data-acao="geo">${esc(u('localizar'))}</button></div><div class="an-mapa" id="anMapa" role="application" aria-label="${esc(u('local'))}"></div>
      <p class="an-coord">${d.lat !== undefined && d.lat !== '' ? `${Number(d.lat).toFixed(5)}, ${Number(d.lng).toFixed(5)}` : '—'}</p></div>`;
    h += camposBase(['pino']);
    if (d.pino === 'Aproximado') h += `<p class="an-dica larga">${esc(u('aprox'))}</p>`;
    h += `<p class="an-sub larga">${esc(u('valores'))}</p>`;
    h += camposBase(['moeda', 'valor']) + `<p class="an-conv larga" id="anConv">${conversao()}</p>`;
    h += camposBase(['iptu', 'condominio', 'permuta', 'permutaPerfil', 'financiamento']);
    if (F.ehUS(d)) h += `<p class="an-sub larga">US Market · Property details</p>` + campoUS(['tipoUS', 'areaSqft', 'lotSqft', 'lotAcres', 'meiosBanhos', 'anoConstrucao', 'garagemUS', 'hoa', 'hoaPeriodo', 'propertyTax', 'estrategiaUS']) + `<p class="an-conv larga" id="anSqft">${conversaoSqft()}</p>`;
    h += `<p class="an-sub larga">${esc(u('situacao'))}</p>`;
    h += camposBase(['posse']);
    return h + '</div>' + erroHtml();
  }
  // ---------- preencher a partir de um PDF (opcional) ----------
  function htmlPdf(compacto) {
    const p = S.pdf || {};
    let st = '';
    if (p.lendo) st = `<p class="an-pdf-st" role="status">${esc(u('pdfLendo'))}</p>`;
    else if (p.erro) st = ['pdfBreve', 'pdfLimite'].includes(p.erro) ? `<p class="an-dica" role="status">${esc(u(p.erro))}</p>` : `<p class="j-erro an-erro" role="alert">${esc(u(p.erro))}</p>`;
    else if (p.preenchidos) st = p.preenchidos.length
      ? `<div class="j-ok an-pdf-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span><b>${esc(u('pdfOk').replace('{n}', p.preenchidos.length))}</b>${p.modo === 'demonstracao' ? ' ' + esc(u('pdfDemo')) : ''}<br><small>${p.preenchidos.map(x => esc(x.rotulo)).join(' · ')}</small>${p.mantidos ? '<br><small>' + esc(u('pdfMant').replace('{n}', p.mantidos)) + '</small>' : ''}${p.fotos ? '<br><small>' + esc(u('pdfFotos').replace('{n}', p.fotos)) + '</small>' : ''}${p.extras && p.extras.length ? '<br><small>' + saiba(u('pdfExtrasC'), u('pdfExtras')) + '</small>' : ''}<br><small>${esc(u('pdfLoc'))}</small></span></div>`
      : (p.fotos ? `<div class="j-ok an-pdf-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span><small>${esc(u('pdfFotos').replace('{n}', p.fotos))}</small></span></div>` : `<p class="an-dica">${esc(u('pdfNada'))}</p>`);
    const aberto = !!(p.lendo || p.erro || p.preenchidos || p.fotos);
    return `<details class="larga an-pdf an-pdf-det" ${aberto ? 'open' : ''}><summary><b>${esc(u('pdfAbrir'))}</b> <i class="an-un">(${esc(u('pdfOpc'))})</i></summary><div class="an-dica">${saiba(u('pdfTxtC'), u('pdfTxt'))}</div>
      <div class="an-pdf-acoes"><input type="file" id="anPdf" accept="application/pdf,.pdf" hidden><button type="button" class="j-nav" data-acao="pdf" ${p.lendo ? 'disabled' : ''}>${esc(u('pdfBtn'))}</button>
      <a class="j-link" href="assets/exemplos/certidao-simulada-${/^(apto|duplex|triplex|cobertura|studio|garden|flat)/.test(S.d.subcategoria || '') ? 'apartamento' : 'casa'}.pdf" download>${esc(u('pdfExemplo'))}</a></div>${st}</details>`;
  }
  // só na certidão SIMULADA (demonstração): marca pacote, tipo, documentos e posição no mapa. Só preenche o que ainda está vazio.
  function aplicarExtras(ex) {
    const feito = [];
    if (!ex) return feito;
    const t = ex.tipo;
    if (t && !S.d.subcategoria && TX.valida(t.frente, t.categoria, t.subcategoria)) {
      S.d.frente = t.frente; S.d.categoria = t.categoria; S.d.subcategoria = t.subcategoria;
      if (TX.STATUS.some(x => x.id === t.situacao)) S.d.situacao = t.situacao;
      if (TX.pedeMobiliario(t.categoria, t.subcategoria) && TX.MOBILIARIO.some(x => x.id === t.mobiliario)) S.d.mobiliario = t.mobiliario;
      feito.push('tipo');
    }
    if (ex.plano && PL && !PL.completo(S.d.plano)) {
      const pl = PL.limpar({ ...ex.plano, ok: true, okEm: new Date().toISOString() });
      if (PL.completo(pl)) { S.d.plano = pl; if (!S.d.perfilAnuncio) S.d.perfilAnuncio = pl.perfil; iniciarPk(); feito.push('pacote'); }
    }
    if (ex.lastro && ex.lastro.length) {
      S.d.lastro = S.d.lastro || {}; const ativos = F.LASTRO.filter(c => !c.quando || c.quando(S.d)).map(c => c.id);
      const novos = ex.lastro.filter(id => ativos.includes(id) && !S.d.lastro[id]); novos.forEach(id => { S.d.lastro[id] = true; });
      if (novos.length) feito.push('lastro');
    }
    // corretor / imobiliária: o proprietário da matrícula e quem assina o mandato (na certidão simulada são a mesma pessoa)
    if (ex.dono && F.intermediado(S.d)) {
      if (!S.d.donoMatricula && ex.dono.matricula) { S.d.donoMatricula = ex.dono.matricula; feito.push('dono'); }
      if (!S.d.donoMandato && ex.dono.mandato) { S.d.donoMandato = ex.dono.mandato; feito.push('dono'); }
    }
    if (ex.mapa && (S.d.lat === undefined || S.d.lat === '' || S.d.lat === null)) { S.d.lat = ex.mapa.lat; S.d.lng = ex.mapa.lng; S.d.pino = S.d.pino || ex.mapa.pino; feito.push('mapa'); }
    return feito;
  }
  async function lerPdfArquivo(f) {
    if (!f) return;
    S.pdf = { lendo: true }; render();
    try {
      if (f.size > LP().TAMANHO_MAX) throw { erro: 'pdf_grande' };
      const r = await B().lerPdf(f, S.d.subcategoria);
      const extras = r.modo === 'demonstracao' ? aplicarExtras(r.extras) : [];
      const ap = LP().aplicar(S.d, r.campos, S.d);
      if (ap.preenchidos.length || extras.length) S.sujo = true;
      // fotos embutidas no PDF viram as fotos do anúncio (só se ainda não houver nenhuma; o limite de 6 e a redução de tamanho são os de sempre)
      let fotos = 0;
      if ((S.d.fotos || []).length === 0) {
        try {
          const achadas = LP().extrairFotos(new Uint8Array(await f.arrayBuffer()), { max: 6 });
          if (achadas.length) { await adicionarFotos(achadas.map((x, i) => new File([x.bytes], 'foto-pdf-' + (i + 1) + '.jpg', { type: 'image/jpeg' }))); fotos = (S.d.fotos || []).length; }
        } catch (_) { /* sem fotos: segue só com os campos */ }
      }
      S.pdf = { modo: r.modo, ...ap, fotos, extras, ids: ap.preenchidos.map(x => x.bloco + '-' + x.id) };
    } catch (e) {
      const m = { pdf_grande: 'pdfGrande', pdf_invalido: 'pdfInval', leitura_desligada: 'pdfBreve', limite_diario: 'pdfLimite' };
      S.pdf = { erro: m[e && e.erro] || 'pdfErro' };
    }
    render();
    const c = document.querySelector('#anCorpo .an-pdf'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'start' });
  }
  function campoUS(ids) { return ids.map(id => F.US_CAMPOS.find(c => c.id === id)).filter(c => c && ativo(c, S.d)).map(c => campo(c, S.d[c.id], 'base')).join(''); }
  // sq ft → m² e acres → sq ft (1 sq ft = 0,092903 m²)
  function conversaoSqft() {
    const d = S.d, p = [], nf = v => Number(v).toLocaleString(idi() === 'pt' ? 'pt-BR' : idi());
    const a = F.m2deSqft(d.areaSqft), l = F.m2deSqft(d.lotSqft || (d.lotAcres ? Number(d.lotAcres) * F.ACRES_SQFT : ''));
    if (a) p.push(nf(d.areaSqft) + ' sq ft ≈ ' + nf(Math.round(a)) + ' m²');
    if (l) p.push('lot ≈ ' + nf(Math.round(l)) + ' m²');
    return p.join(' · ');
  }
  function conversao() {
    const v = Number(S.d.valor) || 0; if (!v || !W().cotacoes) return '';
    const c = W().cotacoes(), m = S.d.moeda || 'BRL';
    const taxaBRL = { BRL: 1, USD: c.USDBRL, EUR: c.EURBRL, GBP: c.GBPBRL, JPY: c.JPYBRL, SAR: c.SARBRL, INR: c.INRBRL };
    const brl = v * (taxaBRL[m] || 1);
    const outros = { BRL: brl, USD: brl / c.USDBRL, EUR: brl / c.EURBRL };
    return '≈ ' + ['USD', 'BRL', 'EUR'].filter(k => k !== m).map(k => W().moeda(outros[k], k)).join(' · ');   // o dólar vem primeiro
  }

  // ---------- passo 4: detalhes (específicos + financeiro) ----------
  function htmlDetalhes() {
    const d = S.d, g = F.grupoDe(d.subcategoria), cam = TX.caminho(d.subcategoria);
    let h = `<h3>${esc(u('detT'))}${cam ? ' — ' + esc(nomeTx(cam.subcategoria)) : ''}</h3>${barraCompl()}<div class="j-form an-form">`;
    if (g) h += F.GRUPOS[g].filter(c => ativo(c, d.esp)).map(c => campo(c, d.esp[c.id], 'esp')).join('');
    h += '</div>';
    if (d.frente === 'investimento') {
      h += `<h3 class="an-h3b">${esc(u('finT'))}</h3><div class="j-form an-form">` + F.FINANCEIRO.filter(c => ativo(c, d.fin)).map(c => campo(c, d.fin[c.id], 'fin')).join('') + '</div>';
    }
    return h + erroHtml();
  }

  // ---------- passo 5: lastro e mídia ----------
  function htmlLastro() {
    const d = S.d;
    let h = `<h3>${esc(u('lastroT'))}</h3>${S.alt ? `<p class="an-nota">${esc(u('altLock'))}</p>` : ''}${barraCompl()}<div class="an-docalerta"><b>${esc(u('docPergunta'))}</b><p>${esc(u('docAlerta'))}</p></div><p class="j-txt">${esc(u('lastroTxt'))}</p><ul class="an-lastro">`;
    F.LASTRO.filter(c => ativo(c, d)).forEach(c => {
      const v = d.lastro[c.id];
      h += `<li class="${v ? 'ok' : ''}"><label class="an-ck"><input type="checkbox" data-lastro="${c.id}" ${v ? 'checked' : ''} ${S.alt ? 'disabled' : ''}><span>${esc(c.rotulo)}${c.obrig ? ' <b class="an-ob">*</b>' : ''}</span></label>
        <label class="an-anexo"><input type="file" data-lastroarq="${c.id}" accept="application/pdf,image/*" ${S.alt ? 'disabled' : ''}><span>${v && v.arquivo ? esc(v.arquivo) : esc(u('anexar'))}</span></label></li>`;
    });
    h += '</ul>';
    if (F.intermediado(d)) {
      const ok = F.nomesConferem(d.donoMatricula, d.donoMandato), tem = (d.donoMatricula || '').trim() && (d.donoMandato || '').trim();
      h += `<div class="an-mandato"><h4>${esc(u('mandatoT'))}</h4><p class="j-txt">${esc(u('mandatoTxt'))}</p><div class="j-form an-form">
        <label><span>${esc(u('donoMat'))}</span><input data-dono="donoMatricula" value="${esc(d.donoMatricula || '')}" autocomplete="off" ${S.alt ? 'disabled' : ''}></label>
        <label><span>${esc(u('donoMand'))}</span><input data-dono="donoMandato" value="${esc(d.donoMandato || '')}" autocomplete="off" ${S.alt ? 'disabled' : ''}></label></div>
        <p class="an-confere ${ok ? 'ok' : tem ? 'erro' : ''}" id="anConfere" role="status">${tem ? esc(ok ? u('confere') : u('naoConfere')) : ''}</p><p class="an-dica">${esc(u('fase2'))}</p></div>`;
    }
    h += `<h3 class="an-h3b">${esc(u('midiaT'))}</h3><p class="j-txt">${esc(u('fotosTxt'))}</p><div class="an-fotos">`;
    (d.fotos || []).forEach((f, i) => { h += `<figure>${i === 0 ? `<em>${esc(u('capa'))}</em>` : ''}<img src="${esc(f)}" alt=""><button type="button" data-tirarfoto="${i}" aria-label="${esc(u('remover'))}">×</button></figure>`; });
    if ((d.fotos || []).length < 6) h += `<label class="an-addfoto"><input type="file" id="anFotos" accept="image/*" multiple><span>+ ${esc(u('addFotos'))}</span></label>`;
    h += `</div><div class="j-form an-form">${campo({ id: 'video', rotulo: 'Vídeo / tour virtual (link)', tipo: 'url' }, d.video, 'base')}</div>`;
    return h + erroHtml();
  }

  // ---------- passo 6: revisão ----------
  function htmlRevisao() {
    if (S.alt) return htmlRevAlt();
    const d = S.d, c = F.completude(d), cam = TX.caminho(d.subcategoria);
    const passoDoBloco = { base: 3, tipo: 2, esp: 4, fin: 4, lastro: 5, midia: 5 };
    const editavel = ['rascunho', 'ajuste_solicitado'].includes(S.status);
    let h = `<h3>${esc(u('revT'))}</h3>`;
    if (PL && !PL.completo(S.d.plano)) h += htmlPacoteResumo();
    if (S.nota && S.status === 'ajuste_solicitado') h += `<p class="an-nota"><b>${esc(u('st_ajuste_solicitado'))}:</b> ${esc(S.nota)}</p>`;
    h += `<div class="an-indice"><div class="an-anel" style="--p:${c.pct}"><b>${c.pct}%</b></div><div><span>${esc(u('completude'))}</span><p>${c.faltamObrig.length ? esc(u('faltam')) + ': ' + c.faltamObrig.length : esc(u('tudoOk'))}${c.faltamComp.length ? ' · ' + esc(u('compl')) + ': ' + c.faltamComp.length : ''}</p>${!editavel ? `<em class="an-st st-${S.status}">${esc(u('st_' + S.status))}</em>` : ''}</div></div>`;
    h += avisoChancela();
    if (!nivel2()) h += `<p class="an-nota">${esc(u('nivelPend'))} <button type="button" class="j-link" data-ir="1">${esc(u('irPara'))} →</button></p>`;
    if (c.faltamObrig.length) {
      h += `<ul class="an-faltam">${c.faltamObrig.map(f => `<li><span>${esc(f.rotulo)}</span><button type="button" class="j-link" data-ir="${['situacao', 'mobiliario'].includes(f.id) ? 2 : passoDoBloco[f.bloco] || 3}" data-foco="${esc(f.bloco + '-' + f.id)}">${esc(u('irPara'))} →</button></li>`).join('')}</ul>`;
    }
    const valor = Number(d.valor) ? W().moeda(Number(d.valor), d.moeda || 'BRL') : '—';
    h += `<dl class="j-resumo">
      <div><dt>${esc(u('codigo'))}</dt><dd>${esc(S.codigo || '—')}</dd></div>
      <div><dt>${esc(u('anunciarComo'))}</dt><dd>${esc(d.perfilAnuncio ? u('p_' + d.perfilAnuncio) : '—')}${F.ehEmpreendedor(d) && d.modalidade ? ' · ' + esc((F.MODALIDADES.find(m => m.id === d.modalidade) || {}).rotulo || '') : ''}</dd></div>
      <div><dt>${esc(u('subcategoria'))}</dt><dd>${cam ? esc(nomeTx(cam.categoria) + ' › ' + nomeTx(cam.subcategoria)) : '—'}</dd></div>
      <div class="larga"><dt>${esc(base('titulo').rotulo)}</dt><dd>${esc(d.titulo || '—')}</dd></div>
      <div><dt>${esc(u('local'))}</dt><dd>${esc([d.cidade, d.uf, d.pais].filter(Boolean).join(', ') || '—')}</dd></div>
      <div><dt>${esc(base('valor').rotulo)}</dt><dd>${esc(valor)}<br><small class="an-conv">${esc(conversao())}</small></dd></div>
      <div><dt>${esc(u('estagioT'))}</dt><dd>${esc(nomeTx(TX.STATUS.find(s => s.id === d.situacao)) || '—')}</dd></div>
      ${TX.pedeMobiliario(d.categoria, d.subcategoria) ? `<div><dt>${esc(u('mobiliarioT'))}</dt><dd>${esc(nomeTx(TX.mobiliario(d.mobiliario)) || '—')}</dd></div>` : ''}
      <div><dt>Fotos</dt><dd>${(d.fotos || []).length}</dd></div>
    </dl>`;
    h += htmlContrato(editavel);
    if (PL) h += htmlPagamento();
    if (editavel) h += `<p class="an-acoes-l"><button type="button" class="j-nav" data-acao="salvar">${esc(u('salvar'))}</button></p>`;
    return h + erroHtml();
  }

  function barraCompl() {
    if (S.alt) return '';
    const p = F.completude(S.d).pct;
    return `<div class="an-barra" title="${esc(u('completude'))}"><span>${esc(u('completude'))}</span><i><b style="width:${p}%"></b></i><em>${p}%</em></div>${avisoChancela()}`;
  }

  // contrato do perfil + Quadro Resumo + aceite eletrônico (Guia do Desenvolvedor, item 3)
  function htmlContrato(editavel) {
    const d = S.d, us = B().usuario() || {};
    if (!CT() || !window.Juridico) return '';
    const valido = contratoValido(S.contrato, d);
    let h = `<div class="ct-bloco" id="anContrato"><h4>${esc(u('ctT'))}</h4>`;
    if (!nivel2()) return h + `<p class="an-dica">${esc(u('ctKyc'))}</p></div>`;
    if (!d.perfilAnuncio || (F.ehEmpreendedor(d) && !d.modalidade)) return h + `<p class="an-dica">${esc(u('ctPerfil'))} <button type="button" class="j-link" data-ir="2">${esc(u('irPara'))} →</button></p></div>`;
    const tipo = CT().tipoDoPerfil(d.perfilAnuncio);
    const quadro = valido && S.contrato.quadro ? S.contrato.quadro : CT().quadro(us, { codigo: S.codigo, dados: d });
    h += `<p class="ct-nome">${esc(CT().textoDe(tipo, quadro).titulo)} <small>${esc(CT().VERSOES[tipo])}</small></p>
      <p class="an-sub">${esc(u('ctQuadro'))}</p><dl class="j-resumo ct-dl">${quadro.map(([k, v]) => `<div class="larga"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <details class="ct-det"><summary>${esc(u('ctLer'))}</summary>${Juridico.html(tipo, quadro)}</details>`;
    if (valido) {
      const em = new Date(S.contrato.em).toLocaleString({ pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-AE' }[idi()] || 'pt-BR');
      h += `<p class="an-chancela ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(u('ctOk').replace('{d}', em))} · ${esc(u('ctReg'))} <code>${esc(String(S.contrato.hash || '').slice(0, 12))}…</code></span></p>`;
    } else if (editavel) {
      h += `<p class="an-chancela pend"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/></svg><span>${esc(u('ctPend'))}</span></p>
        <label class="an-aceite ct-ck"><input type="checkbox" id="ctAceite" ${S.ctMarcado ? 'checked' : ''}><span>${esc(CT().textoDe(tipo, quadro).aceite)}</span></label>
        <p class="ct-acoes"><button type="button" class="j-acao" data-acao="contrato" ${S.ocupado ? 'disabled' : ''}>${esc(u('ctBtn'))}</button></p><p class="an-dica">${esc(u('ctLei'))}</p>`;
    }
    return h + '</div>';
  }

  // aviso permanente: sem os obrigatórios não há chancela (Guia do Desenvolvedor, item 2)
  function avisoChancela() {
    const n = F.completude(S.d).faltamObrig.length;
    return `<p class="an-chancela ${n ? 'pend' : 'ok'}" role="status"><svg viewBox="0 0 24 24" aria-hidden="true">${n ? '<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/>' : '<path d="M5 12.5l4.5 4.5L19 7"/>'}</svg><span>${esc(n ? u('chancelaPend').replace('{n}', n) : u('chancelaOk'))}</span></p>`;
  }
  const linkRegras = () => `<button type="button" class="j-link an-link-regras" data-acao="regras">${esc((RG() || {}).voltarRegras || '')} →</button>`;

  // =====================================================
  // ETAPA 1 — PACOTE (perfil → pacote/faixa/modalidade → prazo → Aceleração → regras → OK)
  // =====================================================
  const PL = window.PLANOS;
  let MOE = 'BRL';   // moeda do demonstrativo em exibição (BRL ou USD no US Market)
  const brl = v => (W().moeda ? W().moeda(v, MOE) : (MOE === 'USD' ? 'US$ ' : 'R$ ') + Number(v).toLocaleString('pt-BR'));
  const cambioTopo = () => { try { const t = (document.querySelector('.dolar-chip') || {}).textContent || ''; const m = t.match(/(\d+[.,]\d+)/); const v = m ? parseFloat(m[1].replace(',', '.')) : 0; return v > 2 && v < 20 ? v : PL.CAMBIO_PADRAO; } catch (_) { return PL.CAMBIO_PADRAO; } };
  const TXUS = {
    pais: { pt: 'País do imóvel', en: 'Property country', es: 'País del inmueble', ar: 'بلد العقار' },
    dica: { pt: 'Imóvel nos EUA carrega sempre a tabela US Market (USD), sem arbitragem cambial. O checkout pode converter para a sua moeda.', en: 'US properties always use the US Market (USD) table, with no currency arbitrage. Checkout may convert to your currency.', es: 'Los inmuebles en EE. UU. siempre usan la tabla US Market (USD), sin arbitraje cambiario. El checkout puede convertir a su moneda.', ar: 'تعتمد العقارات في الولايات المتحدة دائماً جدول US Market (USD) دون مضاربة على العملة. قد يحوّل الدفع إلى عملتك.' },
    conv: { pt: 'Valor ainda sem tabela USD definida: convertido do BRL ao câmbio de {c} e sujeito a confirmação pela diretoria.', en: 'No USD table yet for this item: converted from BRL at {c} and subject to confirmation.', es: 'Aún sin tabla USD para este ítem: convertido desde BRL a {c} y sujeto a confirmación.', ar: 'لا يوجد جدول USD لهذا البند بعد: محوَّل من BRL بسعر {c} وخاضع للتأكيد.' }
  };
  Object.assign(TXUS, {
    como: { pt: 'O perfil define o contrato e os documentos exigidos. Nos EUA há a assinatura do pacote (USD) e a Taxa de Plataforma & Tecnologia de 0,5% apenas no êxito, sem comissão de corretagem.', en: 'Your profile sets the contract and the required documents. In the US you pay the package subscription (USD) plus a 0.5% Platform & Technology Fee only on success, with no brokerage commission.', es: 'El perfil define el contrato y los documentos requeridos. En EE. UU. se paga la suscripción del paquete (USD) más una Tasa de Plataforma & Tecnología del 0,5% solo en el éxito, sin comisión de corretaje.', ar: 'يحدد ملفك العقد والمستندات المطلوبة. في الولايات المتحدة تدفع اشتراك الباقة (USD) ورسوم المنصة والتكنولوجيا 0.5% عند النجاح فقط، دون عمولة سمسرة.' },
    acel: { pt: 'Mais visibilidade e pressão de campanha por uma janela de tempo. Cobrada à parte.', en: 'More visibility and campaign pressure for a time window. Charged separately.', es: 'Más visibilidad y presión de campaña durante una ventana de tiempo. Se cobra aparte.', ar: 'ظهور أكبر وضغط حملات خلال فترة زمنية. يُحاسب بشكل منفصل.' },
    regrasT: { pt: 'Regras do seu perfil (EUA)', en: 'Your profile rules (US)', es: 'Reglas de su perfil (EE. UU.)', ar: 'قواعد ملفك (الولايات المتحدة)' },
    rem: { pt: 'Assinatura/pacote de exposição em USD + Taxa de Plataforma & Tecnologia de 0,5% apenas no êxito (venda concluída). Sem comissão de corretagem.', en: 'Exposure subscription/package in USD + a 0.5% Platform & Technology Fee only on success (completed sale). No brokerage commission.', es: 'Suscripción/paquete de exposición en USD + Tasa de Plataforma & Tecnología del 0,5% solo en el éxito (venta concluida). Sin comisión de corretaje.', ar: 'اشتراك/باقة الظهور بالدولار + رسوم المنصة والتكنولوجيا 0.5% عند النجاح فقط (البيع المكتمل). دون عمولة سمسرة.' },
    nota: { pt: 'Tabela US Market (USD) — Sem comissão de corretagem (assinatura em USD + Taxa de Plataforma & Tecnologia de 0,5% apenas no êxito): precificação calibrada cerca de 20% abaixo dos custos médios de distribuição internacional nos Estados Unidos. Inclui vitrine global, tradução automática, conversão USD/BRL e sq ft/m², e curadoria de conformidade.', en: 'US Market table (USD) — No brokerage commission (USD subscription + 0.5% Platform & Technology Fee only on success): pricing calibrated about 20% below average international distribution costs in the United States. Includes global showcase, automatic translation, USD/BRL and sq ft/m² conversion, and compliance curation.', es: 'Tabla US Market (USD) — Sin comisión de corretaje (suscripción en USD + Tasa de Plataforma & Tecnología del 0,5% solo en el éxito): precio calibrado cerca de un 20% por debajo de los costos medios de distribución internacional en EE. UU. Incluye vitrina global, traducción automática, conversión USD/BRL y sq ft/m², y curaduría de cumplimiento.', ar: 'جدول US Market (USD) — بلا عمولة سمسرة (اشتراك بالدولار + رسوم المنصة والتكنولوجيا 0.5% عند النجاح فقط): تسعير أقل بنحو 20% من متوسط تكاليف التوزيع الدولي في الولايات المتحدة. يشمل واجهة عالمية وترجمة تلقائية وتحويل USD/BRL وقدم²/م² وإشراف الامتثال.' },
    docsT: { pt: 'Documentos que serão exigidos (EUA)', en: 'Documents required (US)', es: 'Documentos requeridos (EE. UU.)', ar: 'المستندات المطلوبة (الولايات المتحدة)' },
    d_prop: { pt: ['Identidade: Passport, Driver’s License ou EIN', 'Parcel ID / Folio Number ou comprovante de titularidade (Property Deed / Tax Record)', 'Declaração eletrônica de titularidade legítima ou procuração legal'], en: ['ID: Passport, Driver’s License or EIN', 'Parcel ID / Folio Number or proof of ownership (Property Deed / Tax Record)', 'Electronic declaration of legitimate ownership or power of attorney'], es: ['Identidad: Passport, Driver’s License o EIN', 'Parcel ID / Folio Number o comprobante de titularidad (Property Deed / Tax Record)', 'Declaración electrónica de titularidad legítima o poder legal'], ar: ['الهوية: جواز سفر أو رخصة قيادة أو EIN', 'Parcel ID / Folio Number أو إثبات الملكية (Property Deed / Tax Record)', 'إقرار إلكتروني بالملكية المشروعة أو وكالة قانونية'] },
    d_corr: { pt: ['State of License e State Real Estate License Number (ativo)', 'Sponsoring Brokerage Name (vínculo ativo obrigatório)', 'Listing Agreement / autorização do proprietário'], en: ['State of License and active State Real Estate License Number', 'Sponsoring Brokerage Name (active affiliation required)', 'Listing Agreement / owner authorization'], es: ['State of License y State Real Estate License Number (activo)', 'Sponsoring Brokerage Name (vínculo activo obligatorio)', 'Listing Agreement / autorización del propietario'], ar: ['State of License ورقم State Real Estate License ساري', 'اسم Sponsoring Brokerage (ارتباط فعّال إلزامي)', 'Listing Agreement / تفويض المالك'] },
    d_imob: { pt: ['Razão Social e EIN', 'Brokerage License Number e estado emissor (ou registro de incorporação, para Developers)', 'Qualifying / Principal Broker: nome e licença'], en: ['Legal name and EIN', 'Brokerage License Number and issuing state (or incorporation registration for Developers)', 'Qualifying / Principal Broker: name and license'], es: ['Razón social y EIN', 'Brokerage License Number y estado emisor (o registro de incorporación, para Developers)', 'Qualifying / Principal Broker: nombre y licencia'], ar: ['الاسم القانوني وEIN', 'Brokerage License Number والولاية المُصدِرة (أو سجل التأسيس للمطورين)', 'Qualifying / Principal Broker: الاسم والرخصة'] }
  });
  const tu = k => (TXUS[k][idi()] || TXUS[k].pt);
  const plNome = o => (PL ? PL.nome(o, idi()) : (o && o.pt) || '');
  function iniciarPk(perfil) {
    const us = B().usuario(), pl = S.d && S.d.plano;
    if (pl && pl.grupo) { S.pk = { ...pl, marcado: !!pl.ok }; return; }
    const p = perfil || perfisAnuncio(us)[0] || (S.conta.perfis || []).find(x => ANUNCIANTES.includes(x)) || 'proprietario';
    const grupo = PL.grupoDoPerfil(p) || 'proprietario';
    S.pk = { grupo, perfil: p, pacote: grupo === 'proprietario' ? 'avulso' : '', prazo: grupo === 'proprietario' ? 1 : 0, acel: '', marcado: false };
  }
  const etapaAtual = () => (S.modo === 'pacote' ? 0 : S.passo >= 6 ? 2 : 1);
  function htmlEtapas() {
    const e = etapaAtual(), ok = PL && PL.completo(S.d.plano);
    // ✓ só quando a etapa está de fato completa: pacote confirmado; dados completos + KYC (Nível 2)
    const completa = i => (i === 0 ? ok : i === 1 ? nivel2() && !!S.d.subcategoria && !F.completude(S.d).faltamObrig.length : false);
    return `<ol class="an-etapas" aria-label="${esc(u('etapas').join(' → '))}">${u('etapas').map((n0, i) => { const n = i === 0 && ehEmp() ? empTx('et0') : n0; return `<li class="${i < e && completa(i) ? 'feito' : ''} ${i < e && !completa(i) ? 'pendente' : ''} ${i === e ? 'atual' : ''}"><button type="button" data-etapa="${i}" ${i === 0 || ok || i === e ? '' : 'disabled'} ${i === e ? 'aria-current="step"' : ''}><span>${i < e && completa(i) ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>' : i + 1}</span><b>${esc(n)}</b></button></li>`; }).join('')}</ol>`;
  }
  function htmlPacote() {
    const k = S.pk, r = RG(), g = k.grupo, pacotes = PL.PACOTES[g], emp = g === 'empreendedor', usm = PL.ehUS(k); MOE = usm ? 'USD' : 'BRL';
    let h = `<div class="pk"><div class="pk-esq"><div class="pk-tese"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg><span>${saiba(u('pkTeseC'), u('pkTese'))}</span></div>`;
    // 1. perfil
    h += `<p class="an-sub"><i class="pk-n">1</i>${esc(u('pkPerfil'))}</p><div class="pk-perfis" role="radiogroup">${PL.GRUPOS.map(x => `<button type="button" role="radio" data-pkg="${x.id}" class="${g === x.id ? 'ativo' : ''}" aria-checked="${g === x.id}"><b>${esc(plNome(x.nome))}</b><small>${esc(plNome(usm && x.resumoUS ? x.resumoUS : x.resumo))}</small></button>`).join('')}</div>`;
    if (g === 'imobiliaria') h += `<div class="an-campo pk-imob"><span>${esc(u('pkSouImob'))}</span><div class="an-chips" role="group">${['imobiliaria', 'incorporador'].map(p => `<button type="button" data-pkp="${p}" class="${k.perfil === p ? 'ativo' : ''}" aria-pressed="${k.perfil === p}">${esc(u('p_' + p))}</button>`).join('')}</div></div>`;
    // 1b. país do imóvel (antes da faixa): imóvel nos EUA carrega a tabela US Market (USD)
    h += `<p class="an-sub"><i class="pk-n">1b</i>${esc(tu('pais'))}</p><div class="an-chips" role="radiogroup" aria-label="${esc(tu('pais'))}">${PL.MERCADOS.map(m => `<button type="button" role="radio" data-pkmerc="${m.id}" class="${(k.mercado || 'br') === m.id ? 'ativo' : ''}" aria-checked="${(k.mercado || 'br') === m.id}">${esc(plNome(m.nome))} · ${m.moeda}</button>`).join('')}</div>${usm ? `<p class="an-dica pk-us">${esc(tu('dica'))}</p>` : ''}`;
    // 2. pacote / faixa / modalidade
    h += `<p class="an-sub"><i class="pk-n">2</i>${esc(emp ? u('pkModal') : u('pkFaixa'))}</p><div class="pk-pacotes ${emp ? 'pk-modal' : ''}" role="radiogroup">${pacotes.map(pc => {
      // destaque no valor do anúncio (por imóvel); o total do pacote é uma mediana da faixa e fica em segundo plano
      const pr = PL.precoDe(g, pc, k), pcx = { ...pc, porImovel: pr.porImovel, mensal: pr.mensal };
      const porIm = pcx.porImovel && pcx.porImovel !== pcx.mensal;
      const preco = !pcx.mensal ? '' : porIm
        ? `<em>${pc.aPartirDe ? `<small>${esc(u('pkAPartir'))}</small> ` : ''}${esc(brl(pcx.porImovel))}<small>${esc(u('pkPorAnuncio'))}</small></em><span class="pk-tot">${esc(u('pkTotalPacote').replace('{v}', (pc.aPartirDe ? u('pkAPartir') + ' ' : '') + brl(pcx.mensal)))}</span>`
        : `<em>${esc(brl(pcx.mensal))}<small>${esc(u('pkMes'))}</small></em>`;
      const det = emp ? `<span>${esc(plNome(pc.regra))}</span>` : `${pc.xml ? `<span class="pk-xml">${esc(u('pkXml'))}</span>` : ''}`;
      return `<button type="button" role="radio" data-pkpc="${pc.id}" class="${k.pacote === pc.id ? 'ativo' : ''}" aria-checked="${k.pacote === pc.id}">${pc.nome ? `<small class="pk-nome">${esc(plNome(pc.nome))}</small>` : ''}<b>${emp ? `<i class="pk-num">${pacotes.indexOf(pc) + 1}</i>` : ''}${esc(plNome(pc.faixa))}</b>${preco}${det}</button>`;
    }).join('')}</div>`;
    if (emp) {
      h += `<p class="an-sub"><i class="pk-n">2b</i>${esc(empTx('porte'))}</p><div class="pk-portes" role="radiogroup">${PL.PORTES.map(x => `<button type="button" role="radio" data-pkporte="${x.id}" class="${k.porte === x.id ? 'ativo' : ''}" aria-checked="${k.porte === x.id}"><small>${esc(plNome(x.rotulo))}</small><b>${esc(plNome(x.porte))}</b><em>${esc(brl(PL.paraMoeda(x.mensal, k)))}<small>${esc(u('pkMes'))}</small></em></button>`).join('')}</div><p class="an-dica">${esc(empTx('porteDica'))}</p>`;
    }
    if (emp) h += `<p class="an-dica">${esc(u('pkEntrada'))}: ${esc(u('pkAPartir'))} ${esc(brl(PL.paraMoeda(PL.ENTRADA_EMPREENDEDOR, k)))} + ${esc(u('pkMensalidade').toLowerCase())} ${esc(u('pkMensalCur'))}.</p>`;
    if (usm) h += `<p class="an-nota pk-us-txt">${esc(tu('nota'))}</p><p class="an-nota pk-us-txt">${esc(plNome(PL.TEXTO_US))}</p>`;
    // 3. prazo
    h += `<p class="an-sub"><i class="pk-n">3</i>${esc(u('pkPrazo'))}</p><div class="an-chips" role="group">${PL.PRAZOS[g].map(m => `<button type="button" data-pkpr="${m}" class="${Number(k.prazo) === m ? 'ativo' : ''}" aria-pressed="${Number(k.prazo) === m}">${esc(g === 'proprietario' ? (m === 1 ? u('pkMensal') : u('pkTrimestral')) : meses(m))}${m === PL.LONGO_PRAZO ? ` <i>${esc(u('pkLongo'))}</i>` : ''}</button>`).join('')}</div>`;
    // 4. aceleração
    const ac = PL.ACELERACAO[g];
    h += `<p class="an-sub"><i class="pk-n">4</i>${esc(u('pkAcel'))}</p><p class="an-dica">${esc(usm && !emp ? tu('acel') : u('pkAcelTxt').replace('{tx}', usm ? (idi() === 'en' || idi() === 'ar' ? '0.5%' : '0,5%') : '1%'))} ${esc(plNome(PL.ESCOPO_ACEL[g]))}</p><div class="pk-acel-benef"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg><span>${saiba(u('pkAcelBenefC'), u('pkAcelBenef'))}</span></div><div class="pk-acel" role="radiogroup">`;
    h += `<button type="button" role="radio" data-pkac="" class="${!k.acel ? 'ativo' : ''}" aria-checked="${!k.acel}"><b>${esc(u('pkSemAcel'))}</b><em>—</em></button>`;
    h += PL.JANELAS.map(j => `<button type="button" role="radio" data-pkac="${j.id}" class="${k.acel === j.id ? 'ativo' : ''}" aria-checked="${k.acel === j.id}"><b>${esc(plNome(j.nome))}</b><em>+ ${esc(brl(PL.paraMoeda(ac[j.id], k)))}</em></button>`).join('') + '</div>';
    // regras do perfil (fechamento e documentos)
    const rp = usm && !emp ? { rem: [tu('rem')], docs: tu(g === 'proprietario' ? 'd_prop' : g === 'corretor' ? 'd_corr' : 'd_imob'), nota: '', us: true } : r && r.perfis[k.perfil];
    if (rp) h += `<div class="rg-card pk-regras"><div><h4>${esc(rp.us ? tu('regrasT') : u('pkRegras'))}</h4><ul>${rp.rem.map((x, i) => `<li${emp && k.pacote && pacotes.findIndex(pc => pc.id === k.pacote) === i ? ' class="rg-ativa" aria-current="true"' : ''}>${esc(x)}</li>`).join('')}</ul></div><div><h4>${esc(rp.us ? tu('docsT') : u('pkDocs'))}</h4><ul class="rg-docs">${rp.docs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>${rp.nota ? `<p class="rg-nota">${esc(rp.nota)}</p>` : ''}</div>`;
    h += htmlPdf(true);
    h += '</div><div class="pk-dir">';   // só posição: coluna da direita (demonstrativo, confirmação, regras de negócio)
    // demonstrativo + OK
    h += htmlDemonstrativo(k);
    h += `<label class="an-aceite pk-ok"><input type="checkbox" id="pkOk" ${k.marcado ? 'checked' : ''}><span>${esc(emp ? empTx('chk') : u('pkOkChk'))}</span></label>`;
    return h + erroHtml() + `<p class="an-acoes-l">${linkRegras()}</p></div></div>`;
  }
  function htmlDemonstrativo(pl) {
    const c = PL.calcular(pl), linhas = []; MOE = c.moeda;
    if (pl.grupo === 'empreendedor' && pl.pacote) { const pm = PL.pacote(pl.grupo, pl.pacote); if (pm) linhas.push([({ pt: 'Modalidade', en: 'Model', es: 'Modalidad', ar: 'النموذج' })[idi()] || 'Modalidade', plNome(pm.faixa)]); }
    if (pl.grupo === 'empreendedor' && pl.porte) { const po = PL.porteDe(pl.porte); if (po) linhas.push([empTx('faixaL'), plNome(po.rotulo) + ' · ' + plNome(po.porte)]); }
    if (c.entrada) linhas.push([u('pkEntrada'), u('pkAPartir') + ' ' + brl(c.entrada)]);
    const pcD = PL.pacote(pl.grupo, pl.pacote);
    const prD = pcD && PL.precoDe(pl.grupo, pcD, pl);
    if (prD && prD.porImovel && prD.porImovel !== prD.mensal) linhas.push([u('pkValorAnuncio'), brl(prD.porImovel) + u('pkPorAnuncio'), 'pk-destaque']);
    linhas.push([u('pkMensalidade'), c.mensal ? (c.aPartirDe && pl.grupo !== 'empreendedor' ? u('pkAPartir') + ' ' : '') + brl(c.mensal) + u('pkMes') : c.mensalAConfirmar ? u('pkMensalCur') : '—']);
    if (c.prazo) linhas.push([u('pkPrazo'), meses(c.prazo)]);
    if (c.acel) linhas.push([u('pkAcelV') + ' · ' + plNome((PL.JANELAS.find(j => j.id === pl.acel) || {}).nome), '+ ' + brl(c.acel)]);
    if (c.contrato) linhas.push([u(Number(c.prazo) === 1 ? 'pkContrato1' : 'pkContrato').replace('{n}', c.prazo), (c.aPartirDe ? u('pkAPartir') + ' ' : '') + brl(c.contrato)]);
    return `<div class="pk-demo"><h4>${esc(u('pkValor'))}</h4><dl>${linhas.map(([a, b, cl]) => `<div${cl ? ` class="${cl}"` : ''}><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}<div class="pk-total"><dt>${esc(u('pkAgora'))}</dt><dd>${c.agora ? (c.aPartirDe || c.mensalAConfirmar ? esc(u('pkAPartir')) + ' ' : '') + esc(brl(c.agora)) : '—'}</dd></div></dl><p class="an-dica">${esc(u('pkRef'))}</p>${c.mercado === 'us' ? `<p class="an-nota pk-us-txt">${esc(tu('nota'))}</p><p class="an-nota pk-us-txt">${esc(plNome(PL.TEXTO_US))}</p>${c.convertido ? `<p class="an-dica">${esc(tu('conv').replace('{c}', 'R$ ' + String(c.cambio).replace('.', ',')))}</p>` : ''}` : ''}</div>`;
  }
  // resumo do pacote confirmado (Etapa 2 e 3)
  function htmlPacoteResumo() {
    const pl = S.d.plano;
    if (!PL || !PL.completo(pl)) return `<p class="an-nota pk-pend">${esc(u('pkPendente'))} <button type="button" class="j-link" data-acao="pacote">${esc(u('pkIr'))} →</button></p>`;
    const g = PL.GRUPOS.find(x => x.id === pl.grupo), pc = PL.pacote(pl.grupo, pl.pacote), j = PL.JANELAS.find(x => x.id === pl.acel);
    return `<div class="pk-resumo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg><div><small>${esc(u('pkConfirmado'))}</small><b>${esc(u('p_' + pl.perfil))} · ${pl.mercado === 'us' ? 'US Market (USD) · ' : ''}${esc(plNome(pc.faixa))}${pl.porte && PL.porteDe(pl.porte) ? ' · ' + esc(plNome(PL.porteDe(pl.porte).rotulo)) : ''}</b><span>${esc(meses(pl.prazo))}${j ? ' · ' + esc(u('pkAcelV')) + ' ' + esc(plNome(j.nome)) : ''}</span></div><button type="button" class="j-link" data-acao="pacote">${esc(u('pkAlterar'))}</button></div>`;
  }
  async function confirmarPacote() {
    const k = S.pk;
    if (!k.pacote) { S.erro = k.grupo === 'empreendedor' ? empTx('falta') : u('pkFaltaPacote'); return render(); }
    if (k.grupo === 'empreendedor' && !k.porte) { S.erro = empTx('faltaPorte'); return render(); }
    if (!k.prazo) { S.erro = u('pkFaltaPrazo'); return render(); }
    if (!k.marcado) { S.erro = u('pkFaltaOk'); return render(); }
    const antes = S.d.plano;
    S.d.plano = PL.limpar({ ...k, ok: true, okEm: new Date().toISOString() });
    if (!antes || antes.perfil !== S.d.plano.perfil || antes.pacote !== S.d.plano.pacote) S.sujo = true;
    if (!antes || JSON.stringify({ ...antes, okEm: 0 }) !== JSON.stringify({ ...S.d.plano, okEm: 0 })) S.sujo = true;
    S.d.perfilAnuncio = S.d.plano.perfil;
    if (S.d.plano.mercado === 'us' && !/estados unidos|united states|^usa?$|eua/i.test(S.d.pais || '')) { S.d.pais = 'Estados Unidos'; if (!S.d.moeda || S.d.moeda === 'BRL') S.d.moeda = 'USD'; }
    else if (S.d.plano.mercado !== 'us' && /estados unidos|united states|^usa?$|eua/i.test(S.d.pais || '')) { S.d.pais = 'Brasil'; if (S.d.moeda === 'USD') S.d.moeda = 'BRL'; }
    if (S.d.plano.grupo === 'empreendedor') S.d.modalidade = S.d.plano.pacote;
    const us = B().usuario();
    S.erro = ''; S.modo = 'wizard';
    if (!us) { S.conta.perfis = [S.d.plano.perfil]; if (['imobiliaria', 'incorporador'].includes(S.d.plano.perfil)) S.conta.tipoPessoa = 'pj'; S.passo = 0; }
    else {
      // a conta passa a ter o perfil escolhido no pacote
      if (!(us.perfis || []).includes(S.d.plano.perfil)) { try { await B().perfis([...new Set([...(us.perfis || []), S.d.plano.perfil])]); } catch (e) { S.erro = e.mensagem || ''; } }
      S.passo = S.id ? Math.max(S.passo, 2) : nivel2() ? 2 : 1;
    }
    render(); $('anCorpo').scrollTop = 0;
  }

  // =====================================================
  // ETAPA 3 — RESUMO DO VALOR E FORMAS DE PAGAMENTO (cobrança na Fase 2)
  // =====================================================
  const ICO_PG = {
    pix: '<path d="M12 3l4 4-4 4-4-4z"/><path d="M12 13l4 4-4 4-4-4z"/><path d="M3 12l4-4 4 4-4 4z"/><path d="M13 12l4-4 4 4-4 4z"/>',
    cartao: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
    boleto: '<path d="M4 5v14M7 5v14M10 5v14M12 5v14M15 5v14M17 5v14M20 5v14"/>',
    ted: '<path d="M4 9h13l-3-3M20 15H7l3 3"/>'
  };
  function htmlPagamento() {
    const pl = S.d.plano;
    let h = `<div class="pg"><h3>${esc(u('pgT'))} <em class="rg-breve">${esc(u('pgBreve'))}</em></h3>`;
    h += htmlPacoteResumo();
    if (!PL || !PL.completo(pl)) return h + '</div>';
    h += htmlDemonstrativo(pl);
    if (!nivel2()) h += `<p class="an-nota">${esc(u('pgKyc'))} <button type="button" class="j-link" data-ir="1">${esc(u('irPara'))} →</button></p>`;
    const opcoes = PL.pagamentosDe(pl.grupo), sel = S.pg && opcoes.some(o => o.id === S.pg) ? S.pg : opcoes[0].id;
    h += `<div class="pg-opcoes" role="radiogroup">${opcoes.map(o => `<button type="button" role="radio" data-pg="${o.id}" class="${sel === o.id ? 'ativo' : ''}" aria-checked="${sel === o.id}" ${nivel2() ? '' : 'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true">${ICO_PG[o.id]}</svg><b>${esc(plNome(o.nome))}</b><small>${esc(u('pg_' + o.id))}</small></button>`).join('')}</div>`;
    if (sel === 'pix' && nivel2()) h += `<div class="pg-pix"><div class="pg-qr" aria-hidden="true"><span>${esc(u('pgBreve'))}</span></div><p>${esc(u('pgQr'))}</p></div>`;
    h += `<p class="pg-aviso"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16v.5"/></svg><span>${esc(u('pgTxt'))}<br><small>${esc(u('pgHonor'))}</small></span></p>`;
    return h + '</div>';
  }
  // resultado da varredura KYC (depois da qualificação Nível 2)
  function htmlVarredura() {
    const us = B().usuario() || {}, broker = (us.perfis || []).some(p => p === 'corretor' || p === 'imobiliaria');
    const ok = t => `<li class="ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg><span>${esc(t)}</span></li>`;
    return `<div class="kyc"><h4>${esc(u('kycT'))}</h4><p class="an-dica">${esc(u('kycTxt'))}</p><ul>${ok(u('kycDoc'))}${ok(u('kycCad'))}${ok(u('kycPep'))}${broker ? ok(S.d && S.d.plano && S.d.plano.mercado === 'us' ? 'State Real Estate License / Brokerage: ' + ({ pt: 'consulta no órgão do estado emissor feita pelo comitê', en: 'check with the issuing state board done by the committee', es: 'consulta en el organismo del estado emisor hecha por el comité', ar: 'تتحقق اللجنة لدى الجهة المُصدِرة في الولاية' })[idi()] : u('kycCreci')) : ''}<li class="breve"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/></svg><span>${esc(u('kycListas'))} <em class="rg-breve">${esc(u('kycFase2'))}</em></span></li></ul></div>`;
  }

  // ---------- regras de negócio (antes de anunciar) ----------
  function htmlRegras() {
    const r = RG(), p = r.perfis[S.regraPerfil] || r.perfis.proprietario;
    let h = `<div class="rg"><div class="rg-alerta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg><div><b class="rg-q">${esc(r.pergunta)}</b><p>${esc(r.alerta)}</p><p class="rg-fim">${esc(r.alertaFim)}</p></div></div>`;
    h += `<p class="an-sub">${esc(r.fluxoT)}</p><ol class="rg-fluxo">${r.fluxo.map(([t, d], i) => `<li><span class="j-num">${i + 1}</span><div><b>${esc(t)}${i === 2 ? ` <em class="rg-breve">${esc(r.emBreve)}</em>` : ''}</b><small>${esc(d)}</small></div></li>`).join('')}</ol>`;
    h += `<p class="an-sub">${esc(r.perfilT)}</p><div class="an-chips rg-perfis" role="group">${ANUNCIANTES.map(k => `<button type="button" data-rgp="${k}" class="${S.regraPerfil === k ? 'ativo' : ''}" aria-pressed="${S.regraPerfil === k}">${esc(r.perfis[k].nome)}</button>`).join('')}</div>`;
    h += `<div class="rg-card"><div><h4>${esc(r.remT)}</h4><ul>${p.rem.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>${esc(r.docsT)}</h4><ul class="rg-docs">${p.docs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>${p.nota ? `<p class="rg-nota">${esc(p.nota)}</p>` : ''}</div>`;
    if (S.regraPerfil === 'empreendedor' && PL) h += `<p class="an-sub">${esc(empTx('crit'))}</p><div class="rg-portes">${(MOE = 'BRL', '')}${PL.PORTES.map(x => `<div><b>${esc(plNome(x.rotulo))} · ${esc(plNome(x.porte))} · ${esc(brl(x.mensal))}${esc(u('pkMes'))}</b><small>${esc(plNome(x.criterio))}</small></div>`).join('')}</div><p class="j-txt">${esc(empTx('critRegra'))}</p>`;
    h += `<p class="an-sub">${esc(r.todosT)}</p><ul class="rg-todos">${r.todos.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    h += `<p class="an-sub">${esc(r.pacotesT)}</p><p class="j-txt">${esc(r.pacotes)}</p></div>`;
    return h;
  }

  // ---------- painel "Meus anúncios" ----------
  function htmlPainel() {
    if (!S.lista.length) return `<p class="j-txt">${esc(u('vazio'))}</p><p class="an-acoes-l">${linkRegras()}</p>`;
    return `<p class="an-acoes-l an-regras-l">${linkRegras()}</p><ul class="an-lista">${S.lista.map(a => {
      const cam = TX.caminho(a.subcategoria);
      const acoes = {
        rascunho: [['editar', u('editar')], ['descartar', u('descartar')]],
        ajuste_solicitado: [['editar', u('corrigir')], ['descartar', u('excluir')]],
        em_auditoria: [['descartar', u('excluir')]],
        apto_ativacao: [['ativar', u('ativarPlano')], ['descartar', u('excluir')]],
        publicado: [['ver', u('verVitrine')], ['lois', u('propostas') + (a.lois ? ` (${a.lois})` : '')], ...(a.solicAberta ? [] : [['solic', u('solicBtn')]])],
        concluido: []
      }[a.status] || [];
      return `<li class="an-item">
        <div class="an-item-topo"><span class="an-cod">${esc(a.codigo)}</span><em class="an-st st-${a.status}">${esc(u('st_' + a.status))}</em></div>
        <b class="an-item-t">${esc(a.titulo || (cam ? nomeTx(cam.subcategoria) : '—'))}</b>
        <span class="an-item-s">${cam ? esc(nomeTx(cam.subcategoria)) : ''}${a.cidade ? ' · ' + esc(a.cidade) : ''}${Number(a.valor) ? ' · ' + esc(W().moeda(Number(a.valor), a.moeda || 'BRL')) : ''}</span>
        <div class="an-barra"><span>${esc(u('completude'))}</span><i><b style="width:${a.completude}%"></b></i><em>${a.completude}%</em></div>
        ${a.nota && a.status === 'ajuste_solicitado' ? `<p class="an-nota">${esc(a.nota)}</p>` : ''}
        ${a.status === 'ajuste_solicitado' && (a.pendencias || []).length ? `<p class="an-dica">${esc(u('ajusteListaT'))}</p><ul class="an-pend">${a.pendencias.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${a.status === 'apto_ativacao' ? `<p class="an-dica an-aguarda">${esc(u('aptoTxt'))}</p>` : ''}
        <ol class="an-hist">${(a.historico || []).map(h => `<li class="st-${h.status}">${esc(u('st_' + h.status))}<time>${new Date(h.em).toLocaleDateString({ pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-AE' }[idi()] || 'pt-BR')}</time></li>`).join('')}</ol>
        ${acoes.length ? `<div class="an-item-acoes">${acoes.map(([k, t]) => `<button type="button" class="j-nav ${k === 'editar' || k === 'ver' ? 'principal' : ''}" data-item="${k}" data-id="${a.id}">${esc(t)}</button>`).join('')}</div>` : ''}
        ${a.status === 'em_auditoria' ? `<p class="an-dica an-aguarda">${esc(u('aguardando'))}</p>` : ''}
        ${a.solicAberta ? `<p class="an-dica an-aguarda">${esc(u('solicAb'))}<br><small>“${esc(a.solicAberta.mensagem)}”</small></p>` : ''}
        ${!a.solicAberta && a.solicUltima && a.solicUltima.resposta ? `<p class="an-dica">${esc(u('solicAt'))}: ${esc(a.solicUltima.resposta)}</p>` : ''}
        ${S.sol && S.sol.id === a.id ? htmlSolic() : ''}
        ${a.loisNovas ? `<em class="an-novas">${a.loisNovas} ${esc(u('loi_enviada'))}</em>` : ''}
        ${S.loisAbertas === a.id ? htmlLois(a.id) : ''}
      </li>`;
    }).join('')}</ul>`;
  }

  function htmlSolic() {
    const t = S.sol.tipo;
    return `<form class="an-solic" id="anSolic" novalidate><b>${esc(u('solicT'))}</b>
      <div class="an-chips"><button type="button" data-soltipo="alterar" class="${t === 'alterar' ? 'ativo' : ''}">${esc(u('solicAlt'))}</button><button type="button" data-soltipo="remover" class="${t === 'remover' ? 'ativo' : ''}">${esc(u('solicRem'))}</button></div>
      ${t === 'remover' ? `<textarea id="anSolMsg" rows="4" maxlength="1500" placeholder="${esc(u('solicMsg'))}">${esc(S.sol.msg || '')}</textarea><p class="an-dica">${esc(u('solicNota'))}</p>` : `<p class="an-dica">${esc(u('solicAltTxt'))}</p>`}
      ${S.sol.erro ? `<p class="j-erro an-erro" role="alert">${esc(S.sol.erro)}</p>` : ''}
      <div class="an-item-acoes">${t === 'remover' ? `<button type="submit" class="j-nav principal">${esc(u('solicEnv'))}</button>` : `<button type="button" class="j-nav principal" data-solabrir>${esc(u('solicAbrir'))}</button>`}<button type="button" class="j-nav" data-solcancel>${esc(u('solicCanc'))}</button></div></form>`;
  }

  function htmlLois(id) {
    const lista = S.lois[id];
    if (!lista) return '<p class="an-dica">…</p>';
    if (!lista.length) return `<p class="an-dica">${esc(u('semPropostas'))}</p>`;
    return `<ul class="an-lois">${lista.map(l => `<li>
      <div><b>${esc(W().moeda(l.valor, l.moeda))}</b> · ${esc(l.condicao)} · ${esc(l.validadeDias)}d<br><small>${esc((l.investidor && l.investidor.nome) || '')}${l.investidor && l.investidor.pais ? ' · ' + esc(l.investidor.pais) : ''} · ${esc(new Date(l.em).toLocaleDateString({ pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-AE' }[idi()] || 'pt-BR'))}</small>${l.mensagem ? `<p>${esc(l.mensagem)}</p>` : ''}</div>
      ${l.status === 'enviada' ? `<span class="an-lois-acoes"><button type="button" class="j-nav principal" data-loi="aceita" data-id="${id}" data-l="${l.id}">${esc(u('aceitar'))}</button><button type="button" class="j-nav" data-loi="recusada" data-id="${id}" data-l="${l.id}">${esc(u('recusar'))}</button></span>` : `<em class="an-st loi-${l.status}">${esc(u('loi_' + l.status))}</em>`}
    </li>`).join('')}</ul>`;
  }

  // =====================================================
  // EVENTOS
  // =====================================================
  function ligar() {
    const corpo = $('anCorpo');
    // conta
    corpo.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { lerConta(); S.conta.criar = b.dataset.aba === '1'; S.erro = ''; render(); });
    corpo.querySelectorAll('[data-tg="tipoPessoa"]').forEach(b => b.onclick = () => { lerConta(); S.conta.tipoPessoa = b.dataset.v; render(); });
    corpo.querySelectorAll('[data-perfil]').forEach(b => b.onclick = () => {
      lerConta(); const p = b.dataset.perfil, arr = S.conta.perfis;
      S.conta.perfis = arr.includes(p) ? arr.filter(x => x !== p) : [...arr, p]; render();
    });
    corpo.querySelectorAll('[data-addperfil]').forEach(b => b.onclick = async () => {
      const us = B().usuario(); S.ocupado = true; rodape();
      try { await B().perfis([...new Set([...(us.perfis || []), b.dataset.addperfil])]); S.erro = ''; } catch (e) { S.erro = e.mensagem || 'Erro'; }
      S.ocupado = false; render();
    });
    ligarTel(); ligarNascimento();
    const fc = $('anFormConta'); if (fc) fc.onsubmit = e => { e.preventDefault(); avancar(); };
    const fq = $('anFormQual'); if (fq) fq.onsubmit = e => { e.preventDefault(); avancar(); };
    // qualificação
    corpo.querySelectorAll('[data-q]').forEach(el => {
      const ev = el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'date' ? 'change' : 'input';
      el.addEventListener(ev, () => {
        const k = el.dataset.q;
        if (el.type === 'checkbox') S.q[k] = el.checked;
        else if (el.dataset.mask) { el.value = V['mascara' + el.dataset.mask[0].toUpperCase() + el.dataset.mask.slice(1)](el.value); S.q[k] = el.value; }
        else S.q[k] = el.value;
        if (k === 'estadoCivil') render();
        if (el.dataset.cep === 'q' && V.soDigitos(el.value).length === 8) buscarCep(el.value, 'q');
      });
    });
    corpo.querySelectorAll('[data-qtg]').forEach(b => b.onclick = () => { S.q[b.dataset.qtg] = b.dataset.v; render(); });
    corpo.querySelectorAll('[data-qarq]').forEach(el => el.onchange = () => { S.q[el.dataset.qarq] = [...el.files].map(f => f.name); render(); });
    // tipo
    corpo.querySelectorAll('[data-frente]').forEach(b => b.onclick = () => { if (S.d.frente !== b.dataset.frente) { S.d.frente = b.dataset.frente; S.sujo = true; } render(); });
    corpo.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { if (S.d.categoria !== b.dataset.cat) { S.d.categoria = b.dataset.cat; S.d.subcategoria = ''; if (!TX.pedeMobiliario(S.d.categoria, S.d.subcategoria)) delete S.d.mobiliario; S.sujo = true; } render(); });
    corpo.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { S.d.subcategoria = b.dataset.sub; S.sujo = true; S.erro = ''; render(); });
    corpo.querySelectorAll('[data-mob]').forEach(b => b.onclick = () => { S.d.mobiliario = b.dataset.mob; S.sujo = true; S.erro = ''; render(); });
    corpo.querySelectorAll('[data-est]').forEach(b => b.onclick = () => { S.d.situacao = b.dataset.est; S.sujo = true; S.erro = ''; render(); });
    // campos do formulário dinâmico
    corpo.querySelectorAll('[data-mesano]').forEach(w => w.querySelectorAll('select').forEach(sel => sel.addEventListener('change', () => {
      const m = w.querySelector('[data-ma="m"]').value, a = w.querySelector('[data-ma="a"]').value, h = w.querySelector('input[type=hidden]');
      h.value = m && a ? `${a}-${String(m).padStart(2, '0')}-01` : ''; h.dispatchEvent(new Event('input'));
    })));
    corpo.querySelectorAll('[data-campo]').forEach(el => {
      const bloco = el.dataset.bloco, id = el.dataset.campo, alvo = () => (bloco === 'base' ? S.d : S.d[bloco] || (S.d[bloco] = {}));
      if (el.tagName === 'BUTTON') {
        el.onclick = () => {
          const o = alvo();
          if (el.dataset.multi) { const arr = Array.isArray(o[id]) ? o[id] : []; o[id] = arr.includes(el.dataset.v) ? arr.filter(x => x !== el.dataset.v) : [...arr, el.dataset.v]; }
          else o[id] = o[id] === el.dataset.v && !['moeda', 'situacao', 'pino'].includes(id) ? '' : el.dataset.v;
          S.sujo = true; render();
        };
        return;
      }
      const ev = el.tagName === 'SELECT' || el.type === 'date' ? 'change' : 'input';
      el.addEventListener(ev, () => {
        const o = alvo();
        if (el.dataset.tipo === 'moeda') { const dig = V.soDigitos(el.value); o[id] = dig ? Number(dig) : ''; const p = el.selectionStart, ant = el.value.length; el.value = fmtInt(dig); try { el.setSelectionRange(p + el.value.length - ant, p + el.value.length - ant); } catch (_) { /* ok */ } }
        else if (el.type === 'number') o[id] = el.value === '' ? '' : Number(el.value);
        else if (id === 'cep') { el.value = /^brasil$/i.test(S.d.pais || '') ? V.mascaraCep(el.value) : el.value; o[id] = el.value; if (/^brasil$/i.test(S.d.pais || '') && V.soDigitos(el.value).length === 8) buscarCep(el.value, 'd'); }
        else o[id] = el.value;
        S.sujo = true;
        if (id === 'valor' && $('anConv')) $('anConv').textContent = conversao();
        if (id === 'descricao' && $('fhAviso')) $('fhAviso').textContent = fhMsg(el.value);
        if (['areaSqft', 'lotSqft', 'lotAcres'].includes(id) && $('anSqft')) $('anSqft').textContent = conversaoSqft();
        if (el.tagName === 'SELECT') render();
        atualizarBarra();
      });
      if (id === 'pais') el.addEventListener('change', () => { posicionarPorPais(); render(); });
    });
    // regras, perfil do anúncio, modalidade e mandato
    corpo.querySelectorAll('[data-rgp]').forEach(b => b.onclick = () => { S.regraPerfil = b.dataset.rgp; render(); });
    corpo.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => { if (S.d.perfilAnuncio !== b.dataset.pa) { S.d.perfilAnuncio = b.dataset.pa; S.sujo = true; } render(); });
    corpo.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => { S.d.modalidade = b.dataset.mod; S.sujo = true; S.erro = ''; render(); });
    corpo.querySelectorAll('[data-dono]').forEach(el => el.addEventListener('input', () => {
      S.d[el.dataset.dono] = el.value; S.sujo = true;
      const ok = F.nomesConferem(S.d.donoMatricula, S.d.donoMandato), tem = (S.d.donoMatricula || '').trim() && (S.d.donoMandato || '').trim();
      const c = $('anConfere'); if (c) { c.className = 'an-confere ' + (ok ? 'ok' : tem ? 'erro' : ''); c.textContent = tem ? (ok ? u('confere') : u('naoConfere')) : ''; }
      atualizarBarra();
    }));
    // lastro e mídia
    corpo.querySelectorAll('[data-lastro]').forEach(el => el.onchange = () => { S.d.lastro[el.dataset.lastro] = el.checked ? (S.d.lastro[el.dataset.lastro] || true) : false; S.sujo = true; render(); });
    corpo.querySelectorAll('[data-lastroarq]').forEach(el => el.onchange = () => { if (el.files[0]) { S.d.lastro[el.dataset.lastroarq] = { arquivo: el.files[0].name }; S.sujo = true; render(); } });
    const pdfIn = $('anPdf'); if (pdfIn) pdfIn.onchange = () => { const f = pdfIn.files && pdfIn.files[0]; pdfIn.value = ''; lerPdfArquivo(f); };
    const fotos = $('anFotos'); if (fotos) fotos.onchange = () => adicionarFotos(fotos.files);
    corpo.querySelectorAll('[data-tirarfoto]').forEach(b => b.onclick = () => { S.d.fotos.splice(Number(b.dataset.tirarfoto), 1); S.sujo = true; render(); });
    // navegação e ações
    corpo.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { if (b.dataset.foco) { const fid = b.dataset.foco.split('-').slice(1).join('-'); S.foco = `[data-bloco="${b.dataset.foco.split('-')[0]}"][data-campo="${fid}"], [data-lastro="${fid}"], [data-dono="${fid}"], [data-dono="${fid === 'mandatoConfere' ? 'donoMandato' : fid}"], ${fid === 'perfilAnuncio' ? '[data-pa]' : fid === 'modalidade' ? '[data-mod]' : '[data-campo="' + fid + '"]'}`; } irPara(Number(b.dataset.ir)); });
    corpo.querySelectorAll('[data-acao]').forEach(b => b.onclick = () => acao(b.dataset.acao));
    // Etapa 1 — pacote
    const pkSet = o => { Object.assign(S.pk, o); S.erro = ''; render(); };
    corpo.querySelectorAll('[data-pkg]').forEach(b => b.onclick = () => { const g = b.dataset.pkg; if (g === S.pk.grupo) return; const gp = PL.GRUPOS.find(x => x.id === g); pkSet({ grupo: g, porte: '', perfil: gp.perfis[0], pacote: g === 'proprietario' ? 'avulso' : '', prazo: g === 'proprietario' ? 1 : 0, acel: '', marcado: false }); });
    corpo.querySelectorAll('[data-pkmerc]').forEach(b => b.onclick = () => { const m = b.dataset.pkmerc; if ((S.pk.mercado || 'br') === m) return; pkSet({ mercado: m, cambio: m === 'us' ? cambioTopo() : undefined, marcado: false }); });
    corpo.querySelectorAll('[data-pkp]').forEach(b => b.onclick = () => pkSet({ perfil: b.dataset.pkp, marcado: false }));
    corpo.querySelectorAll('[data-pkpc]').forEach(b => b.onclick = () => pkSet({ pacote: b.dataset.pkpc }));
    corpo.querySelectorAll('[data-pkporte]').forEach(b => b.onclick = () => pkSet({ porte: b.dataset.pkporte, marcado: false }));
    corpo.querySelectorAll('[data-pkpr]').forEach(b => b.onclick = () => pkSet({ prazo: Number(b.dataset.pkpr) }));
    corpo.querySelectorAll('[data-pkac]').forEach(b => b.onclick = () => pkSet({ acel: b.dataset.pkac }));
    const pkOk = $('pkOk'); if (pkOk) pkOk.onchange = () => { S.pk.marcado = pkOk.checked; if (S.erro === u('pkFaltaOk')) { S.erro = ''; render(); } };
    corpo.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { S.pg = b.dataset.pg; render(); });
    const ao_ = $('anAltObs'); if (ao_) ao_.oninput = () => { S.alt.obs = ao_.value; };
    corpo.querySelectorAll('[data-altsair]').forEach(b => b.onclick = sairAlt);
    const cta = $('ctAceite'); if (cta) cta.onchange = () => { S.ctMarcado = cta.checked; if (S.erro === u('ctMarque')) { S.erro = ''; render(); } };
    corpo.querySelectorAll('[data-item]').forEach(b => b.onclick = () => acaoItem(b.dataset.item, Number(b.dataset.id)));
    const fs_ = $('anSolic');
    if (fs_) {
      fs_.querySelectorAll('[data-soltipo]').forEach(b => b.onclick = () => { if ($('anSolMsg')) S.sol.msg = $('anSolMsg').value; S.sol.tipo = b.dataset.soltipo; S.sol.erro = ''; render(); });
      fs_.querySelector('[data-solcancel]').onclick = () => { S.sol = null; render(); };
      const ab_ = fs_.querySelector('[data-solabrir]'); if (ab_) ab_.onclick = () => abrirAlteracao(S.sol.id);
      fs_.onsubmit = async e => {
        e.preventDefault(); if (S.sol.tipo !== 'remover') return; S.sol.msg = $('anSolMsg').value;
        try { await B().solicitar(S.sol.id, S.sol.tipo, S.sol.msg); S.sol = null; toast(u('solicOk')); await mostrarPainel(); }
        catch (er) { S.sol.erro = er.mensagem || 'Erro'; render(); }
      };
    }
    corpo.querySelectorAll('[data-loi]').forEach(b => b.onclick = async () => {
      const id = Number(b.dataset.id);
      try { await B().responder(id, Number(b.dataset.l), b.dataset.loi); S.lois[id] = await B().loisDe(id); S.lista = await B().listar(); } catch (e) { toast(e.mensagem || 'Erro'); }
      render();
    });
  }

  function atualizarBarra() {
    const p = F.completude(S.d).pct;
    document.querySelectorAll('#anCorpo .an-barra').forEach(bar => { bar.querySelector('b').style.width = p + '%'; bar.querySelector('em').textContent = p + '%'; });
    const av = document.querySelector('#anCorpo .an-chancela'); if (av) av.outerHTML = avisoChancela();
  }
  function lerConta() {
    document.querySelectorAll('#anFormConta [data-q]').forEach(el => { S.conta[el.dataset.q] = el.value; });
  }

  async function irPara(i) {
    if (!podeIr(i)) return;
    if (S.modo === 'wizard' && S.passo >= 2 && S.sujo) { try { await salvarRascunho(true); } catch (e) { S.erro = e.mensagem || ''; } }
    S.modo = 'wizard'; S.passo = i; S.erro = ''; S.msgCep = ''; render(); $('anCorpo').scrollTop = 0;
  }

  // ---------- botão principal ----------
  async function avancar() {
    if (S.ocupado) return;
    if (S.modo === 'painel') { novoAnuncio(); S.modo = PL ? 'pacote' : 'wizard'; S.passo = nivel2() ? 2 : 1; S.erro = ''; if (PL) iniciarPk(); render(); $('anCorpo').scrollTop = 0; return; }
    if (S.modo === 'pacote') return confirmarPacote();
    if (S.modo === 'regras') {
      const us = B().usuario();
      if (!us) { S.conta.perfis = [S.regraPerfil]; S.passo = 0; }
      else if (!anuncia(us)) { S.conta.perfis = [S.regraPerfil]; S.passo = 0; }
      else if (S.passo < 1) S.passo = nivel2() ? 2 : 1;
      if (us && perfisAnuncio(us).includes(S.regraPerfil) && !S.id) S.d.perfilAnuncio = S.regraPerfil;
      S.modo = 'wizard'; S.erro = '';
      if (PL && !PL.completo(S.d.plano)) { S.modo = 'pacote'; S.pk = null; iniciarPk(S.regraPerfil); }
      render(); $('anCorpo').scrollTop = 0; return;
    }
    S.erro = '';
    const ocupar = v => { S.ocupado = v; rodape(); };
    try {
      if (S.passo === 0) {
        const us = B().usuario();
        if (us) {
          if (S.acesso) { if (nivel2()) return concluirAcesso(); S.passo = 1; return render(); }
          if (!anuncia(us)) { S.erro = u('precisaAnunciante'); return render(); } S.passo = nivel2() ? 2 : 1; return render();
        }
        lerConta(); const c = S.conta;
        if (!V.email(c.email)) { S.erro = 'Informe um e-mail válido.'; return render(); }
        if (!c.senha) { S.erro = 'Informe a senha.'; return render(); }
        if (c.criar && c.senha.length < 8) { S.erro = 'A senha precisa ter pelo menos 8 caracteres.'; return render(); }   // login: o servidor confere (contas antigas com 6 ou 7 continuam entrando)
        ocupar(true);
        if (!c.criar) {
          await B().entrar(c.email, c.senha);
        } else {
          if (!c.nome || !c.nome.trim()) { S.erro = 'Informe o nome.'; ocupar(false); return render(); }
          if (!S.acesso && !c.perfis.some(p => ANUNCIANTES.includes(p))) { S.erro = u('precisaAnunciante'); ocupar(false); return render(); }
          if (!c.perfis.length) { S.erro = u('perfis'); ocupar(false); return render(); }
          if (c.telefone && !V.telefone(c.telefone)) { S.erro = u('telInvalido'); ocupar(false); return render(); }
          await B().cadastrar({ nome: c.nome.trim(), email: c.email.trim(), senha: c.senha, tipoPessoa: c.tipoPessoa, perfis: c.perfis, telefone: (c.telefone || '').trim(), pais: (c.pais || '').trim() });
        }
        S.conta.senha = '';
        const us2 = B().usuario();
        try { S.lista = await B().listar(); } catch (_) { S.lista = []; }
        ocupar(false);
        if (S.acesso) { if (nivel2()) return concluirAcesso(); S.passo = 1; return render(); }
        if (!anuncia(us2)) { S.erro = ''; return render(); }
        if (S.lista.length && !c.criar) { S.modo = 'painel'; return render(); }
        S.passo = nivel2() ? 2 : 1; return render();
      }
      if (S.passo === 1) {
        if (nivel2()) { if (S.acesso) return concluirAcesso(); S.passo = 2; return render(); }
        const us = B().usuario();
        const p = V.qualificacao(S.q, { tipoPessoa: us.tipoPessoa, perfis: us.perfis || [] });
        if (p) { S.erro = p; return render(); }
        ocupar(true); await B().qualificar(S.q); ocupar(false);
        toast(u('qualOk')); if (S.acesso) return concluirAcesso(); S.passo = 2; return render();
      }
      if (S.passo === 2) {
        const falta = !S.d.subcategoria ? 'faltaSub' : TX.pedeMobiliario(S.d.categoria, S.d.subcategoria) && !S.d.mobiliario ? 'faltaMob' : !S.d.situacao ? 'faltaEst' : '';
        if (falta) { S.erro = u(falta); return render(); }
      }
      if (S.passo >= 2 && S.passo < 6) {
        ocupar(true); await salvarRascunho(true); ocupar(false);
        S.passo++; S.msgCep = ''; render(); $('anCorpo').scrollTop = 0; return;
      }
      if (S.passo === 6 && S.alt) return enviarAlteracao();
      if (S.passo === 6) {
        if (!['rascunho', 'ajuste_solicitado'].includes(S.status)) { await mostrarPainel(); return; }
        ocupar(true); await salvarRascunho(true);
        const r = await B().enviar(S.id); ocupar(false);
        S.status = r.status; toast(u('enviado') + ' · ' + S.codigo);
        await mostrarPainel(); return;
      }
    } catch (e) {
      S.ocupado = false;
      S.erro = e.mensagem || (e.status === 0 ? 'Sem conexão com o servidor.' : 'Não foi possível concluir. Tente de novo.');
      render();
    }
  }

  async function salvarRascunho(silencioso) {
    if (S.alt) { S.sujo = false; return; }   // na alteração nada é gravado até o comitê aprovar
    const d = { ...S.d };
    if (!S.id) {
      const r = await B().criar(d);
      S.id = r.id; S.codigo = r.codigo; S.status = r.status; S.contrato = r.contrato || null;
    } else {
      const r = await B().salvar(S.id, d);
      S.status = r.status; S.contrato = r.contrato || null;
    }
    S.sujo = false;
    if (!silencioso) toast(u('salvo'));
    $('anArea').textContent = u('area') + ' · ' + S.codigo;
  }

  async function mostrarPainel() {
    try { S.lista = await B().listar(); } catch (_) { S.lista = []; }
    S.modo = 'painel'; S.erro = ''; render(); $('anCorpo').scrollTop = 0;
  }

  async function acao(nome) {
    if (nome === 'sair') { B().sair(); S.lista = []; novoAnuncio(); S.passo = 0; S.erro = ''; return render(); }
    if (nome === 'depois') { S.passo = 2; S.erro = ''; return render(); }
    if (nome === 'pacote') { if (S.sujo && S.id) { try { await salvarRascunho(true); } catch (_) { /* segue */ } } S.modo = 'pacote'; iniciarPk(); S.erro = ''; render(); $('anCorpo').scrollTop = 0; return; }
    if (nome === 'salvar') { try { await salvarRascunho(false); render(); } catch (e) { S.erro = e.mensagem || ''; render(); } return; }
    if (nome === 'pdf') { const i = $('anPdf'); if (i) i.click(); return; }
    if (nome === 'geo') return geocodificar();
    if (nome === 'contrato') {
      if (!S.ctMarcado) { S.erro = u('ctMarque'); return render(); }
      S.ocupado = true; rodape();
      try { await salvarRascunho(true); const r = await B().contrato(S.id); S.contrato = r.contrato || null; S.erro = ''; toast(u('ctOk').replace('{d}', new Date().toLocaleDateString({ pt: 'pt-BR', en: 'en-US', es: 'es-ES', ar: 'ar-AE' }[idi()] || 'pt-BR'))); }
      catch (e) { S.erro = e.mensagem || 'Erro'; }
      S.ocupado = false; render(); const b = $('anContrato'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); return;
    }
    if (nome === 'regras') { S.modo = 'regras'; S.regraPerfil = perfisAnuncio(B().usuario())[0] || S.conta.perfis.find(p => ANUNCIANTES.includes(p)) || 'proprietario'; S.erro = ''; render(); $('anCorpo').scrollTop = 0; return; }
  }

  // ---------- alteração do anúncio publicado (formulário pré-preenchido → comitê confere e aplica) ----------
  const BLOQ_ALT = ['lastro', 'donoMatricula', 'donoMandato', 'plano', 'perfilAnuncio', 'modalidade', 'frente', 'categoria', 'subcategoria', 'situacao', 'mobiliario', 'id', 'status', 'codigo'];
  const planoAlt = d => { const o = {}; Object.keys(d || {}).forEach(k => { if (BLOQ_ALT.includes(k)) return; const v = d[k]; if ((k === 'esp' || k === 'fin') && v && typeof v === 'object') Object.keys(v).forEach(s => { o[k + '.' + s] = v[s]; }); else o[k] = v; }); return o; };
  const vazioAlt = v => (v === undefined || v === null || v === '' ? '' : v);
  const igualAlt = (a, b) => JSON.stringify(vazioAlt(a)) === JSON.stringify(vazioAlt(b)) || (typeof vazioAlt(a) !== 'object' && String(vazioAlt(a)) === String(vazioAlt(b)));
  const rotuloAlt = k => { const [b, i] = k.includes('.') ? k.split('.') : ['base', k]; const c = (F.campos(S.d) || []).find(x => x.id === i && (b === 'base' ? x.bloco === 'base' || x.bloco === 'midia' : x.bloco === b)); return k === 'fotos' ? 'Fotos' : k === 'lng' ? base('lat').rotulo : c ? c.rotulo : k; };
  function mudancasAlt() {
    const a = planoAlt(S.alt.original), b = planoAlt(S.d), out = [];
    new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { if (!igualAlt(a[k], b[k])) out.push({ campo: k, rotulo: rotuloAlt(k), antes: vazioAlt(a[k]), depois: vazioAlt(b[k]) }); });
    return out;
  }
  const fmtAlt = (k, v) => {
    if (k === 'fotos') return (v || []).length + ' ' + u('altFotos');
    if (v === '' || v === undefined) return '—';
    if (['valor', 'iptu', 'condominio'].includes(k) && Number(v) && W().moeda) return W().moeda(Number(v), S.d.moeda || 'BRL');
    return typeof v === 'object' ? JSON.stringify(v) : String(v);
  };
  function htmlRevAlt() {
    const m = mudancasAlt();
    let h = `<h3>${esc(u('altT'))}</h3><p class="j-txt">${esc(u('altTxt'))}</p><p class="an-sub">${esc(u('altMud'))}</p>`;
    h += m.length ? `<ul class="an-difs">${m.map(x => `<li><b>${esc(x.rotulo)}</b><span class="an-dif-a">${esc(u('altAntes'))}: ${esc(fmtAlt(x.campo, x.antes))}</span><span class="an-dif-d">${esc(u('altDepois'))}: ${esc(fmtAlt(x.campo, x.depois))}</span></li>`).join('')}</ul>` : `<p class="an-nota">${esc(u('altNenhum'))}</p>`;
    h += `<label class="larga an-campo"><span>${esc(u('altObs'))}</span><textarea id="anAltObs" rows="3" maxlength="1500">${esc(S.alt.obs || '')}</textarea></label>`;
    h += `<p class="an-acoes-l"><button type="button" class="j-nav" data-altsair>${esc(u('altSair'))}</button></p>`;
    return h + erroHtml();
  }
  async function abrirAlteracao(id) {
    try {
      const a = await B().obter(id);
      S.id = a.id; S.codigo = a.codigo; S.status = a.status; S.nota = null; S.sujo = false; S.contrato = a.contrato || null; S.ctMarcado = false;
      S.d = { esp: {}, fin: {}, lastro: {}, fotos: [], ...a.dados }; if (TX.migrar) TX.migrar(S.d);
      S.alt = { id: a.id, original: JSON.parse(JSON.stringify(S.d)), obs: '' }; S.sol = null;
      S.modo = 'wizard'; S.passo = 3; S.erro = ''; render(); $('anCorpo').scrollTop = 0;
    } catch (e) { S.erro = e.mensagem || 'Erro'; toast(S.erro); }
  }
  async function sairAlt() { S.alt = null; await mostrarPainel(); }
  async function enviarAlteracao() {
    const o = $('anAltObs'); if (o) S.alt.obs = o.value;
    const m = mudancasAlt(); if (!m.length) { S.erro = u('altNenhum'); return render(); }
    S.ocupado = true; rodape();
    try { await B().solicitar(S.alt.id, 'alterar', (S.alt.obs || '').trim(), m.map(x => ({ campo: x.campo, rotulo: x.rotulo, depois: x.depois }))); S.ocupado = false; rodape(); S.alt = null; toast(u('altOk')); await mostrarPainel(); }
    catch (e) { S.ocupado = false; rodape(); S.erro = e.mensagem || 'Erro'; render(); }
  }

  async function acaoItem(nome, id) {
    try {
      if (nome === 'editar') {
        const a = await B().obter(id);
        S.id = a.id; S.codigo = a.codigo; S.status = a.status; S.nota = a.nota; S.sujo = false; S.contrato = a.contrato || null; S.ctMarcado = false;
        S.d = { esp: {}, fin: {}, lastro: {}, fotos: [], ...a.dados }; if (TX.migrar) TX.migrar(S.d);
        if (!S.d.perfilAnuncio) S.d.perfilAnuncio = perfisAnuncio(B().usuario())[0];
        S.modo = 'wizard'; S.passo = a.status === 'ajuste_solicitado' ? 6 : 3; S.erro = ''; render(); $('anCorpo').scrollTop = 0; return;
      }
      if (nome === 'descartar') {
        const it = (S.lista || []).find(x => x.id === id), rasc = !it || it.status === 'rascunho';
        if (!rasc && !window.confirm(u('excluirConf'))) return;
        await B().descartar(id); toast(u(rasc ? 'descartado' : 'excluido'));
      }
      if (nome === 'lois') {
        if (S.loisAbertas === id) { S.loisAbertas = null; return render(); }
        S.loisAbertas = id; S.lois[id] = null; render();
        S.lois[id] = await B().loisDe(id); return render();
      }
      if (nome === 'solic') { S.sol = S.sol && S.sol.id === id ? null : { id, tipo: 'alterar', msg: '', erro: '' }; return render(); }
      if (nome === 'ativar') { await B().ativar(id); toast(u('plAtivado')); }
      if (nome === 'concluir') { await B().concluir(id); toast(u('concluidoOk')); }
      if (nome === 'ver') { await fechar(); setTimeout(() => W().abrirImovel && W().abrirImovel(id), 320); return; }
      await mostrarPainel();
    } catch (e) { S.erro = e.mensagem || 'Erro'; toast(S.erro); }
  }

  // ---------- CEP (BrasilAPI) ----------
  async function buscarCep(cep, onde) {
    const dig = V.soDigitos(cep);
    S.msgCep = u('cepBusca');
    const dica = document.querySelector('#anCorpo .an-dica-cep'); if (dica) dica.textContent = S.msgCep;
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 6000);
      const r = await fetch('https://brasilapi.com.br/api/cep/v2/' + dig, { signal: ctl.signal }); clearTimeout(tm);
      if (!r.ok) throw 0;
      const j = await r.json();
      const alvo = onde === 'q' ? S.q : S.d;
      if (j.state) alvo.uf = j.state; if (j.city) alvo.cidade = j.city; if (j.neighborhood) alvo.bairro = j.neighborhood; if (j.street) alvo.endereco = j.street;
      const co = j.location && j.location.coordinates;
      if (onde === 'd' && co && co.latitude && co.longitude) { S.d.lat = Number(co.latitude); S.d.lng = Number(co.longitude); }
      S.msgCep = u('cepOk');
      if (onde === 'd') S.sujo = true;
    } catch (_) { S.msgCep = u('cepFalha'); }
    render();
    if (onde === 'd' && (S.d.lat === undefined || S.d.lat === '') && S.d.cidade) geocodificar(true);
  }

  // ---------- mapa (Leaflet) ----------
  const CENTRO_PAIS = { brasil: [-14.2, -51.9, 4], portugal: [39.6, -8.0, 6], eua: [39.5, -98.4, 4], 'estados unidos': [39.5, -98.4, 4], espanha: [40.2, -3.6, 5], 'emirados arabes unidos': [24.3, 54.4, 7], emirados: [24.3, 54.4, 7], japao: [36.2, 138.3, 5] };
  const semAcento = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  function posicionarPorPais() { /* só recentra; a posição do imóvel continua a ser escolhida no mapa */ }
  function destruirMapa() { if (mapaMini) { try { mapaMini.remove(); } catch (_) { /* ok */ } mapaMini = null; marcadorMini = null; } }
  function criarMapa() {
    const el = $('anMapa'); if (!el || !window.L) return;
    const tem = S.d.lat !== undefined && S.d.lat !== '' && !isNaN(Number(S.d.lat));
    const c = CENTRO_PAIS[semAcento(S.d.pais)] || [20, 0, 2];
    mapaMini = L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false }).setView(tem ? [Number(S.d.lat), Number(S.d.lng)] : [c[0], c[1]], tem ? 15 : c[2]);
    mapaMini.attributionControl.setPrefix('');
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 16, attribution: '&copy; Esri, HERE, Garmin, OpenStreetMap contributors' }).addTo(mapaMini);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 16 }).addTo(mapaMini);
    const icone = L.divIcon({ className: 'mp-pino ativo', html: '<span class="mp-ponto"></span><span class="mp-onda"></span>', iconSize: [26, 26], iconAnchor: [13, 13] });
    const por = ll => {
      S.d.lat = Math.round(ll.lat * 1e6) / 1e6; S.d.lng = Math.round(ll.lng * 1e6) / 1e6; S.sujo = true;
      if (!marcadorMini) { marcadorMini = L.marker(ll, { icon: icone, draggable: true }).addTo(mapaMini); marcadorMini.on('dragend', () => por(marcadorMini.getLatLng())); }
      else marcadorMini.setLatLng(ll);
      const co = document.querySelector('#anCorpo .an-coord'); if (co) co.textContent = `${S.d.lat.toFixed(5)}, ${S.d.lng.toFixed(5)}`;
      atualizarBarra();
    };
    if (tem) por(L.latLng(Number(S.d.lat), Number(S.d.lng)));
    mapaMini.on('click', e => por(e.latlng));
    setTimeout(() => mapaMini && mapaMini.invalidateSize(), 120);
  }
  async function geocodificar(silencioso) {
    const d = S.d, q = [d.endereco, d.bairro, d.cidade, d.uf, d.pais].filter(Boolean).join(', ');
    if (!q) return;
    const b = document.querySelector('#anCorpo [data-acao="geo"]'); if (b) b.textContent = u('localizando');
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent(q), { headers: { 'Accept-Language': 'pt-BR' } });
      const j = await r.json();
      if (!j[0]) throw 0;
      S.d.lat = Math.round(Number(j[0].lat) * 1e6) / 1e6; S.d.lng = Math.round(Number(j[0].lon) * 1e6) / 1e6; S.sujo = true;
      render();
    } catch (_) { if (!silencioso) toast(u('naoAchou')); if (b) b.textContent = u('localizar'); }
  }

  // ---------- fotos: reduz para no máximo 1000 px (JPEG) ----------
  function comprimir(arq) {
    return new Promise((ok, falha) => {
      const url = URL.createObjectURL(arq), img = new Image();
      img.onload = () => {
        const k = Math.min(1, 1000 / Math.max(img.width, img.height));
        const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
        ok(cv.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => { URL.revokeObjectURL(url); falha(); };
      img.src = url;
    });
  }
  async function adicionarFotos(lista) {
    const vagas = 6 - (S.d.fotos || []).length;
    for (const f of [...lista].slice(0, vagas)) { try { S.d.fotos.push(await comprimir(f)); } catch (_) { /* ignora arquivo inválido */ } }
    S.sujo = true; render();
  }

  // =====================================================
  // INÍCIO
  // =====================================================
  function iniciar() {
    const ov = $('anOverlay'); if (!ov) return;
    $('anFechar').onclick = fechar;
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) fechar(); });
    $('anVoltar').onclick = () => { if (S.alt && S.passo <= 3) return sairAlt(); if (S.passo > 0) irPara(S.passo - 1); };
    $('anAvancar').onclick = avancar;
    $('anSair').onclick = () => { B().sair(); S.lista = []; novoAnuncio(); S.passo = 0; S.erro = ''; S.modo = 'wizard'; S.alt = null; S.sol = null; S.loisAbertas = null; render(); if ($('anCorpo')) $('anCorpo').scrollTop = 0; };
    $('anMeus').onclick = async () => { if (S.sujo && S.id) { try { await salvarRascunho(true); } catch (_) { /* ok */ } } mostrarPainel(); };
    $('anPassos').addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b && !b.disabled) irPara(Number(b.dataset.ir)); });
    if ($('anEtapas')) $('anEtapas').addEventListener('click', e => {
      const b = e.target.closest('[data-etapa]'); if (!b || b.disabled) return;
      const i = Number(b.dataset.etapa);
      if (i === 0) return acao('pacote');
      if (i === 1) return irPara(B().usuario() && anuncia(B().usuario()) ? (S.d.subcategoria ? 2 : nivel2() ? 2 : 1) : 0);
      if (i === 2 && podeIr(6)) return irPara(6);
    });
    // troca de idioma com a tela aberta
    new MutationObserver(() => { if (!ov.hidden) render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  // anúncios aprovados na demonstração voltam para a vitrine
  document.addEventListener('winvestor:pronto', () => { if (!online()) Local.publicados().forEach(im => W().publicar && W().publicar(im)); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();

  document.addEventListener('click', e => { const b = e.target.closest('[data-anunciar-perfil]'); if (b) abrir(b.dataset.anunciarPerfil); });
  // painel do imóvel: o botão de solicitação só aparece para o anunciante dono (sessão do navegador); outras pessoas não veem nada
  async function meuAnuncio(id) {
    try {
      const us = B().usuario(); if (!us || !anuncia(us)) return null;
      const a = (await B().listar()).find(x => x.id === id && x.status === 'publicado'); if (!a) return null;
      return { aberta: !!a.solicAberta, titulo: u('donoT'), btn: u('solicBtn'), aviso: u('solicAb') };
    } catch (_) { return null; }
  }
  async function abrirSolicitacao(id) {
    await abrir(); if (S.modo !== 'painel') return;
    const a = S.lista.find(x => x.id === id); if (!a || a.solicAberta) return;
    S.sol = { id, tipo: 'alterar', msg: '', erro: '' }; render();
  }
  // "Voltar" do cabeçalho: um passo para trás dentro do anunciar; na primeira tela, fecha a janela
  function voltar() {
    const v = $('anVoltar');
    if (S.modo === 'wizard' && v && !v.hidden && !v.disabled) return v.click();
    if (S.modo === 'regras') { if (S.lista && S.lista.length) return mostrarPainel(); S.modo = 'wizard'; S.erro = ''; return render(); }
    fechar();
  }
  window.Anunciar = { abrir, fechar, acesso, meuAnuncio, abrirSolicitacao, voltar };
  // usado pelo Data Room e pelo Painel de Governança
  window.WinConta = { backend: () => B(), online, ui: u, idioma: idi, esc, ddis: DDIS, formatarTel };
})();

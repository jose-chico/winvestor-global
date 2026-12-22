// =====================================================
// WINVESTOR.GLOBAL — FORMULÁRIO DINÂMICO DO ANUNCIAR (fonte única: front-end e back-end)
// Bloco base (todos) + campos específicos por grupo de subcategoria
// + bloco financeiro (Trilha B — Investimento) + lastro documental e mídia.
// Cada campo: { id, rotulo, tipo, obrig?, opcoes?, unidade?, quando? }
// tipos: texto | area_texto | numero | moeda | pct | opcoes | multi | sim_nao | data | url
// O índice de completude pesa 2 para campos obrigatórios e 1 para complementares.
// =====================================================
(function (raiz) {
  const PADRAO = ['Econômico', 'Médio', 'Alto', 'Luxo'];
  const OCUPACAO = ['Vago', 'Locado', 'Uso próprio'];

  // ---------- US Market (diretoria 07/12): imóvel nos EUA ----------
  const SQFT_M2 = 0.092903;   // 1 sq ft = 0,092903 m²
  const PAIS_US = /^(estados unidos|united states|usa|us|eua|ee\.? ?uu\.?)$/i;
  const ehUS = a => !!a && ((a.plano && a.plano.mercado === 'us') || PAIS_US.test(String(a.pais || '').trim()));
  const usSo = a => ehUS(a);
  const naoUS = a => !ehUS(a);
  // País do imóvel → chave de regra de licença (diretoria 22/12: CRECI é exclusivo do Brasil; nos demais países vale a licença local)
  const PAIS_CHAVES = [['br', /^(brasil|brazil)$/i], ['jp', /^(jap[aã]o|japan|jap[oó]n)$/i], ['sa', /^(ar[aá]bia saudita|saudi arabia|arabia saudita|ksa)$/i], ['in', /^([ií]ndia|india)$/i],
    ['eu', /^(portugal|espanha|spain|espa[ñn]a|fran[cç]a|france|francia|alemanha|germany|alemania|reino unido|united kingdom|uk|inglaterra|england|it[aá]lia|italy|italia|irlanda|ireland|holanda|pa[ií]ses baixos|netherlands|gr[eé]cia|greece|su[ií][cç]a|switzerland)$/i]];
  const paisChave = a => { if (!a) return 'br'; if (ehUS(a)) return 'us'; const p = String(a.pais || '').trim(); if (!p) return 'br'; for (const [k, re] of PAIS_CHAVES) if (re.test(p)) return k; return 'outro'; };
  const licencaLocalCabe = a => intermediado(a) && !['br', 'us'].includes(paisChave(a));
  const ROTULO_LICENCA = { jp: 'Licença Takken (MLIT ou província)', sa: 'Licença REGA / Fal (Real Estate General Authority)', in: 'Registro RERA do corretor (quando exigido)',
    eu: 'Licença / registro do país (PT: AMI · ES: registro regional · FR: Carte Pro · DE: §34c GewO · UK: redress scheme + AML/HMRC)', outro: 'Licença profissional local (órgão do país do imóvel)' };
  const m2deSqft = v => (v === '' || v == null || !isFinite(Number(v)) ? null : Math.round(Number(v) * SQFT_M2 * 10) / 10);
  const sqftDeM2 = v => (v === '' || v == null || !isFinite(Number(v)) ? null : Math.round(Number(v) / SQFT_M2));
  const ACRES_SQFT = 43560;
  // estratégias do ativo (filtros de Investir) — mesmos textos de grupos.js
  const ESTRATEGIAS = ['Renda de locação (Yield)', 'Short-Term Rental (Temporada)', 'Ativo corporativo / Sale & Leaseback', 'Galpão logístico locado', 'Terra produtiva / Agronegócio', 'Incorporação em captação (SPE / SCP)', 'Loteamento / Desenvolvimento urbano', 'Parceria em terreno (Permuta / JV)', 'Operação estruturada (CRI / Built-to-Suit)', 'Built-to-Suit (BTS)', 'CRI (Certificado de Recebíveis Imobiliários)', 'Fundos & Club Deals'];
  const CONDICOES = ['Aceita permuta', 'Aceita parcelamento'];
  const TIPOS_US = ['Single-Family Home', 'Condo', 'Townhouse', 'Multi-Family', 'Land/Lot', 'Commercial'];
  const ESTRATEGIAS_US = ['Ready to Move', 'Pre-Construction', 'Short-Term Rental Allowed', 'Tenant Occupied'];
  // campos extras do formulário para imóveis nos EUA (unidades e termos do mercado americano)
  const US_CAMPOS = [
    { id: 'condado', rotulo: 'County', tipo: 'texto', quando: usSo },
    { id: 'tipoUS', rotulo: 'Property Type', tipo: 'opcoes', opcoes: TIPOS_US, obrig: true, quando: usSo },
    { id: 'areaSqft', rotulo: 'Living / Building Area', tipo: 'numero', unidade: 'sq ft', obrig: true, quando: a => usSo(a) && a.tipoUS !== 'Land/Lot' },
    { id: 'lotSqft', rotulo: 'Lot Size', tipo: 'numero', unidade: 'sq ft', quando: usSo },
    { id: 'lotAcres', rotulo: 'Lot Size (alternative)', tipo: 'numero', unidade: 'acres', quando: usSo },
    { id: 'meiosBanhos', rotulo: 'Half Baths', tipo: 'numero', quando: a => usSo(a) && a.tipoUS !== 'Land/Lot' },
    { id: 'anoConstrucao', rotulo: 'Year Built', tipo: 'numero', quando: a => usSo(a) && a.tipoUS !== 'Land/Lot' },
    { id: 'garagemUS', rotulo: 'Garage / Parking (spaces)', tipo: 'numero', quando: a => usSo(a) && a.tipoUS !== 'Land/Lot' },
    { id: 'hoa', rotulo: 'HOA / Condo Fee (USD)', tipo: 'moeda', quando: usSo },
    { id: 'hoaPeriodo', rotulo: 'HOA / Condo Fee frequency', tipo: 'opcoes', opcoes: ['Monthly', 'Quarterly'], quando: usSo },
    { id: 'propertyTax', rotulo: 'Property Taxes (USD / year)', tipo: 'moeda', quando: usSo },
    { id: 'estrategiaUS', rotulo: 'Strategy / Status', tipo: 'multi', opcoes: ESTRATEGIAS_US, quando: usSo }
  ];

  // ---------- bloco base (todos os anúncios) ----------
  const BASE = [
    { id: 'titulo', rotulo: 'Título do anúncio', tipo: 'texto', obrig: true },
    { id: 'descricao', rotulo: 'Descrição', tipo: 'area_texto' },
    { id: 'pais', rotulo: 'País', tipo: 'texto', obrig: true },
    { id: 'cep', rotulo: 'CEP / código postal', tipo: 'texto' },
    { id: 'uf', rotulo: 'UF / Estado', tipo: 'texto', obrig: true, quando: a => /^brasil$/i.test(a.pais || '') || ehUS(a) },
    { id: 'cidade', rotulo: 'Cidade', tipo: 'texto', obrig: true },
    { id: 'bairro', rotulo: 'Bairro', tipo: 'texto' },
    { id: 'endereco', rotulo: 'Endereço', tipo: 'texto' },
    { id: 'condicoes', rotulo: 'Condições aceitas (opcional — usadas nos filtros de Comprar)', tipo: 'multi', opcoes: CONDICOES },
    { id: 'estrategia', rotulo: 'Estratégia do ativo (opcional — usada nos filtros de Investir)', tipo: 'opcoes', opcoes: ESTRATEGIAS },
    { id: 'licencaLocal', rotulo: 'Licença profissional local (órgão do país do imóvel)', rotuloFn: a => ROTULO_LICENCA[paisChave(a)] || ROTULO_LICENCA.outro, tipo: 'texto', quando: a => licencaLocalCabe(a) },
    { id: 'licencaLocalValidade', rotulo: 'Validade da licença (mês/ano)', tipo: 'data', quando: a => licencaLocalCabe(a) },
    { id: 'pino', rotulo: 'Exibição do endereço', tipo: 'opcoes', opcoes: ['Exato', 'Aproximado'], obrig: true },
    { id: 'lat', rotulo: 'Posição no mapa', tipo: 'numero', obrig: true },
    { id: 'moeda', rotulo: 'Moeda', tipo: 'opcoes', opcoes: ['BRL', 'USD', 'EUR', 'GBP', 'JPY', 'SAR', 'INR'], obrig: true },
    { id: 'valor', rotulo: 'Valor pedido', tipo: 'moeda', obrig: true },
    { id: 'iptu', rotulo: 'IPTU / ITR anual', tipo: 'moeda' },
    { id: 'condominio', rotulo: 'Condomínio mensal', tipo: 'moeda' },
    { id: 'permuta', rotulo: 'Aceita permuta', tipo: 'sim_nao' },
    { id: 'permutaPerfil', rotulo: 'Perfil da permuta', tipo: 'texto', quando: a => a.permuta === 'Sim' },
    { id: 'financiamento', rotulo: 'Aceita financiamento', tipo: 'sim_nao' },
    { id: 'situacao', rotulo: 'Estágio de obra', tipo: 'opcoes', opcoes: ['na_planta', 'em_construcao', 'pronto', 'usado'], obrig: true },
    // condição de mobiliário: Residencial e Comercial (Lista de Tipos de Imóveis da diretoria)
    { id: 'mobiliario', rotulo: 'Mobiliário', tipo: 'opcoes', opcoes: ['porteira_fechada', 'mobiliado', 'semimobiliado', 'vazio'], obrig: true, quando: a => ['residencial', 'comercial'].includes(a.categoria) },
    { id: 'posse', rotulo: 'Posse', tipo: 'opcoes', opcoes: ['Imediata', 'Em até 90 dias', 'Ocupado — negociar'] }
  ];

  // ---------- bloco financeiro (Trilha B) ----------
  const FINANCEIRO = [
    { id: 'modalidade', rotulo: 'Modalidade da oportunidade', tipo: 'opcoes', opcoes: ['Aquisição total', 'Participação (equity)', 'Dívida / crédito', 'Cota de SPE', 'Permuta financeira'], obrig: true },
    { id: 'estagio', rotulo: 'Estágio do projeto', tipo: 'opcoes', opcoes: ['Terreno', 'Aprovação', 'Lançamento', 'Obras', 'Operação'], obrig: true },
    { id: 'vgv', rotulo: 'VGV estimado', tipo: 'moeda', obrig: true },
    { id: 'capex', rotulo: 'CAPEX total', tipo: 'moeda' },
    { id: 'aporteMinimo', rotulo: 'Aporte mínimo', tipo: 'moeda', obrig: true },
    { id: 'tir', rotulo: 'TIR projetada', tipo: 'pct', obrig: true },
    { id: 'vpl', rotulo: 'VPL', tipo: 'moeda' },
    { id: 'payback', rotulo: 'Payback', tipo: 'numero', unidade: 'anos' },
    { id: 'yield', rotulo: 'Yield / cap rate', tipo: 'pct' },
    { id: 'obraPct', rotulo: 'Obra executada', tipo: 'pct', quando: a => ['Obras', 'Operação'].includes(a.estagio) },
    { id: 'prazo', rotulo: 'Prazo do investimento', tipo: 'numero', unidade: 'meses' }
  ];

  // ---------- campos específicos por grupo ----------
  const n = (id, rotulo, unidade, obrig) => ({ id, rotulo, tipo: 'numero', unidade, obrig: !!obrig });
  const GRUPOS = {
    casa: [n('areaConstruida', 'Área construída', 'm²', 1), n('areaTerreno', 'Área do terreno', 'm²', 1), n('quartos', 'Quartos', '', 1), n('suites', 'Suítes'), n('banheiros', 'Banheiros', '', 1), n('vagas', 'Vagas de garagem'), n('pavimentos', 'Pavimentos'), n('ano', 'Ano de construção'),
      { id: 'padrao', rotulo: 'Padrão', tipo: 'opcoes', opcoes: PADRAO }, { id: 'lazer', rotulo: 'Lazer e segurança', tipo: 'multi', opcoes: ['Piscina', 'Churrasqueira', 'Jardim', 'Academia', 'Portaria 24h'] }],
    apto: [n('areaPrivativa', 'Área privativa', 'm²', 1), n('areaTotal', 'Área total', 'm²'), n('quartos', 'Quartos', '', 1), n('suites', 'Suítes'), n('banheiros', 'Banheiros', '', 1), n('vagas', 'Vagas de garagem'), n('andar', 'Andar'), n('ano', 'Ano de construção'),
      { id: 'padrao', rotulo: 'Padrão', tipo: 'opcoes', opcoes: PADRAO }, { id: 'lazer', rotulo: 'Lazer do condomínio', tipo: 'multi', opcoes: ['Piscina', 'Academia', 'Salão de festas', 'Playground', 'Portaria 24h'] }],
    terreno: [n('area', 'Área do terreno', 'm²', 1), n('frenteM', 'Frente', 'm', 1), n('profundidade', 'Profundidade', 'm'), { id: 'topografia', rotulo: 'Topografia', tipo: 'opcoes', opcoes: ['Plano', 'Aclive', 'Declive'], obrig: true },
      { id: 'zoneamento', rotulo: 'Zoneamento', tipo: 'texto' }, { id: 'esquina', rotulo: 'Esquina', tipo: 'sim_nao' }, { id: 'infra', rotulo: 'Infraestrutura', tipo: 'multi', opcoes: ['Água', 'Esgoto', 'Energia', 'Asfalto'] }],
    terreno_com: [n('area', 'Área do terreno', 'm²', 1), n('frenteM', 'Frente', 'm', 1), { id: 'zoneamento', rotulo: 'Zoneamento', tipo: 'texto', obrig: true }, n('coeficiente', 'Coeficiente de aproveitamento'),
      { id: 'usoPermitido', rotulo: 'Usos permitidos', tipo: 'multi', opcoes: ['Comercial', 'Serviços', 'Misto', 'Industrial'] }, { id: 'topografia', rotulo: 'Topografia', tipo: 'opcoes', opcoes: ['Plano', 'Aclive', 'Declive'] }, { id: 'infra', rotulo: 'Infraestrutura', tipo: 'multi', opcoes: ['Água', 'Esgoto', 'Energia', 'Asfalto'] }],
    sala: [n('areaPrivativa', 'Área privativa', 'm²', 1), n('divisoes', 'Salas / divisões'), n('banheiros', 'Banheiros'), n('vagas', 'Vagas de garagem'), n('andar', 'Andar'),
      { id: 'arCondicionado', rotulo: 'Ar-condicionado', tipo: 'sim_nao' }, { id: 'certificacao', rotulo: 'Certificação (LEED, AQUA…)', tipo: 'texto' }, { id: 'ocupacao', rotulo: 'Ocupação', tipo: 'opcoes', opcoes: OCUPACAO, obrig: true }, { id: 'aluguelAtual', rotulo: 'Aluguel atual (mensal)', tipo: 'moeda', quando: a => a.ocupacao === 'Locado' }],
    galpao: [n('areaConstruida', 'Área construída', 'm²', 1), n('areaTerreno', 'Área do terreno', 'm²', 1), n('peDireito', 'Pé-direito', 'm', 1), n('docas', 'Docas'), n('cargaPiso', 'Carga de piso', 't/m²'), n('distRodovia', 'Distância da rodovia', 'km'), n('energia', 'Energia disponível', 'kVA'),
      { id: 'sprinkler', rotulo: 'Sprinklers', tipo: 'sim_nao' }, { id: 'ocupacao', rotulo: 'Ocupação', tipo: 'opcoes', opcoes: OCUPACAO, obrig: true }, { id: 'aluguelAtual', rotulo: 'Aluguel atual (mensal)', tipo: 'moeda', quando: a => a.ocupacao === 'Locado' }],
    loja: [n('area', 'Área', 'm²', 1), n('frenteM', 'Frente', 'm'), { id: 'mezanino', rotulo: 'Mezanino', tipo: 'sim_nao' }, { id: 'fluxo', rotulo: 'Fluxo de pedestres', tipo: 'opcoes', opcoes: ['Alto', 'Médio', 'Baixo'] },
      { id: 'ocupacao', rotulo: 'Ocupação', tipo: 'opcoes', opcoes: OCUPACAO, obrig: true }, { id: 'aluguelAtual', rotulo: 'Aluguel atual (mensal)', tipo: 'moeda', quando: a => a.ocupacao === 'Locado' }],
    fazenda: [n('areaHa', 'Área total', 'ha', 1), n('areaProdutivaHa', 'Área produtiva', 'ha', 1), n('reservaHa', 'Reserva legal / APP', 'ha'), { id: 'aptidao', rotulo: 'Aptidão', tipo: 'multi', opcoes: ['Pecuária', 'Agricultura', 'Reflorestamento', 'Equestre', 'Misto'], obrig: true },
      { id: 'agua', rotulo: 'Recursos hídricos', tipo: 'multi', opcoes: ['Rio', 'Nascente', 'Poço', 'Represa'] }, { id: 'car', rotulo: 'Nº do CAR', tipo: 'texto', obrig: true }, { id: 'ccir', rotulo: 'Nº do CCIR', tipo: 'texto' },
      { id: 'geo', rotulo: 'Georreferenciada (SIGEF)', tipo: 'sim_nao' }, { id: 'benfeitorias', rotulo: 'Benfeitorias', tipo: 'area_texto' }, n('distCidade', 'Distância da cidade', 'km')],
    chacara: [n('area', 'Área total', 'm²', 1), n('areaConstruida', 'Área construída', 'm²'), n('quartos', 'Quartos'), { id: 'agua', rotulo: 'Recursos hídricos', tipo: 'multi', opcoes: ['Rio', 'Nascente', 'Poço', 'Represa'] },
      { id: 'benfeitorias', rotulo: 'Benfeitorias', tipo: 'area_texto' }, n('distCidade', 'Distância da cidade', 'km')],
    loteamento: [n('areaGleba', 'Área da gleba', 'm²', 1), n('lotesTotal', 'Total de lotes', '', 1), n('lotesDisponiveis', 'Lotes disponíveis'), n('loteMedio', 'Área média do lote', 'm²'),
      { id: 'aprovacao', rotulo: 'Aprovação', tipo: 'opcoes', opcoes: ['Em aprovação', 'Aprovado', 'Registrado'], obrig: true }, { id: 'infra', rotulo: 'Infraestrutura', tipo: 'multi', opcoes: ['Água', 'Esgoto', 'Energia', 'Asfalto', 'Drenagem'] }],
    varejo: [n('abl', 'ABL (área bruta locável)', 'm²', 1), n('unidades', 'Lojas / unidades'), n('vacancia', 'Vacância', '%'), { id: 'ancoras', rotulo: 'Âncoras / inquilinos principais', tipo: 'texto' },
      { id: 'noi', rotulo: 'NOI anual', tipo: 'moeda', obrig: true }, { id: 'contratos', rotulo: 'Contratos', tipo: 'opcoes', opcoes: ['Típicos', 'Atípicos (BTS / sale-leaseback)', 'Misto'] }],
    hotel: [n('uhs', 'Unidades habitacionais (UHs)', '', 1), n('ocupacaoMedia', 'Ocupação média', '%', 1), { id: 'diariaMedia', rotulo: 'Diária média', tipo: 'moeda' }, { id: 'bandeira', rotulo: 'Bandeira / operadora', tipo: 'texto' },
      { id: 'ebitda', rotulo: 'EBITDA anual', tipo: 'moeda' }, n('areaTerreno', 'Área do terreno', 'm²')],
    incorporacao: [n('unidades', 'Unidades', '', 1), n('areaConstruidaTotal', 'Área construída total', 'm²'), n('vendasPct', 'Unidades vendidas', '%'),
      { id: 'registroIncorporacao', rotulo: 'Registro de incorporação (RI)', tipo: 'sim_nao', obrig: true }, { id: 'alvara', rotulo: 'Alvará de construção', tipo: 'sim_nao' }, { id: 'entrega', rotulo: 'Previsão de entrega', tipo: 'data' }]
  };

  const MAPA_GRUPO = {};
  const liga = (g, ids) => ids.forEach(id => { MAPA_GRUPO[id] = g; });
  liga('apto', ['apto_padrao', 'apto_alto_padrao', 'duplex', 'triplex', 'cobertura', 'studio_loft', 'garden', 'flat']);
  liga('casa', ['casa_rua', 'casa_condominio', 'villa', 'casa_vila', 'geminada', 'casa_praia', 'casa_campo', 'chale']);
  liga('sala', ['sala_comercial', 'conjunto_comercial', 'andar_corporativo', 'predio_monousuario']);
  liga('loja', ['loja_rua', 'loja_shopping', 'ponto_comercial', 'clinica']);
  liga('hotel', ['hotel', 'resort', 'pousada', 'condo_hotel']);
  liga('galpao', ['galpao_logistico', 'galpao_industrial', 'condominio_logistico', 'centro_distribuicao', 'armazem', 'data_center']);
  liga('fazenda', ['fazenda_agricultura', 'fazenda_pecuaria', 'dupla_aptidao', 'haras', 'area_florestal']);
  liga('chacara', ['sitio', 'chacara']);
  liga('terreno', ['lote_residencial']);
  liga('terreno_com', ['terreno_comercial', 'area_incorporacao', 'area_industrial']);
  liga('loteamento', ['gleba_urbana', 'loteamento_aprovado', 'loteamento_fechado', 'loteamento_aberto']);
  liga('casa', ['sobrado']); liga('sala', ['predio_multiusuario']); liga('galpao', ['terminal_intermodal']); liga('chacara', ['gleba_rural']);
  liga('terreno_com', ['condominio_desenvolvimento']); liga('sala', ['hospital', 'retrofit_urbano']); liga('loja', ['posto_automotivo']); liga('galpao', ['usina_solar']); liga('terreno_com', ['cemiterio']); liga('varejo', ['shopping_center']); liga('hotel', ['parque_tematico']);
  // obra em andamento na frente Investir: soma os campos de incorporação
  const EM_OBRA = ['na_planta', 'em_construcao'];


  // ---------- lastro documental (checklist; anexos entram com o armazenamento de arquivos) ----------
  const LASTRO = [
    { id: 'matricula', rotulo: 'Matrícula atualizada', obrig: true, quando: naoUS },
    { id: 'onus', rotulo: 'Certidão de ônus reais', obrig: true, quando: naoUS },
    // EUA: prova de propriedade e do mandato (Deed / Parcel ID / MLS Listing Agreement)
    { id: 'deed', rotulo: 'Deed (escritura / título de propriedade)', obrig: true, quando: usSo },
    { id: 'parcelId', rotulo: 'Parcel ID / Tax ID (Property Tax record)', obrig: true, quando: usSo },
    { id: 'mls', rotulo: 'MLS Listing Agreement', obrig: true, quando: a => usSo(a) && intermediado(a) },
    { id: 'escritura', rotulo: 'Escritura' },
    { id: 'iptuItr', rotulo: 'Comprovante de IPTU / ITR' },
    { id: 'habiteSe', rotulo: 'Habite-se', quando: a => naoUS(a) && !['terreno', 'terreno_com', 'fazenda', 'chacara', 'loteamento'].includes(grupoDe(a.subcategoria)) && ['pronto', 'usado'].includes(a.situacao) },
    { id: 'cnd', rotulo: 'Certidões negativas (CND)' },
    { id: 'projeto', rotulo: 'Projeto aprovado / memorial', quando: a => a.frente === 'investimento' && !ehEmpreendedor(a) },
    // Contrato de Anunciantes, cláusula 4ª: corretor e imobiliária só publicam com autorização ESCRITA do proprietário (fica no cofre, nunca é exibida)
    { id: 'mandato', rotulo: 'Mandato / autorização escrita do proprietário', obrig: true, sigiloso: true, quando: a => intermediado(a) },
    // Contrato de Empreendedores, cláusula 2ª: documentação mínima do projeto
    { id: 'societario', rotulo: 'Societário: contrato social, CNPJ, quadro societário ou SPE', obrig: true, quando: a => ehEmpreendedor(a) },
    { id: 'tecnico', rotulo: 'Técnico / regulatório do estágio (estudos, licenças, aprovações ou memorial)', obrig: true, quando: a => ehEmpreendedor(a) },
    { id: 'economico', rotulo: 'Econômico-financeiro: orçamento / CAPEX, cronograma e VGV', obrig: true, quando: a => ehEmpreendedor(a) }
  ];

  // ---------- perfil de quem anuncia (contratos separados) ----------
  const PERFIS_ANUNCIO = ['proprietario', 'corretor', 'imobiliaria', 'incorporador', 'empreendedor'];
  const MODALIDADES = [
    { id: 'cri', rotulo: 'CRI (ativo existente)' },
    { id: 'projeto_unico', rotulo: 'Projeto inicial' },
    { id: 'cotas', rotulo: 'Sociedade / Cotas' },
    { id: 'unidades', rotulo: 'Comercialização de unidades' }
  ];
  function intermediado(a) { return !!a && (a.perfilAnuncio === 'corretor' || a.perfilAnuncio === 'imobiliaria'); }
  function ehEmpreendedor(a) { return !!a && a.perfilAnuncio === 'empreendedor'; }
  // conferência simples (Fase 1): o nome de quem assina o mandato precisa bater com o proprietário da matrícula.
  // Fase 2: a IA lê os dois documentos e faz essa conferência sozinha.
  const LIGA = ['de', 'da', 'do', 'das', 'dos', 'e', 'del', 'la', 'van', 'von'];
  const tokens = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(t => t.length > 1 && !LIGA.includes(t));
  function nomesConferem(a, b) {
    const x = tokens(a), y = tokens(b);
    if (x.length < 2 || y.length < 2) return false;
    const [menor, maior] = x.length <= y.length ? [x, y] : [y, x];
    return menor[0] === maior[0] && menor.every(t => maior.includes(t));
  }

  function grupoDe(sub) { return MAPA_GRUPO[sub] || null; }
  const ativo = (c, a) => !c.quando || c.quando(a);
  const preenchido = (v) => !(v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'number' && isNaN(v)));

  // lista de todos os campos aplicáveis ao anúncio, com o valor de cada um
  function campos(a) {
    a = a || {};
    const esp = a.esp || {}, fin = a.fin || {}, lastro = a.lastro || {};
    const lista = [];
    BASE.forEach(c => ativo(c, a) && lista.push({ ...c, rotulo: c.rotuloFn ? c.rotuloFn(a) : c.rotulo, bloco: 'base', valor: a[c.id] }));
    if (ehUS(a)) US_CAMPOS.forEach(c => ativo(c, a) && lista.push({ ...c, bloco: 'base', valor: a[c.id] }));
    const g = grupoDe(a.subcategoria);
    // EUA: as áreas em m² são substituídas pelos campos em sq ft (o m² é calculado na exibição)
    const semM2 = c => ehUS(a) && c.unidade === 'm²';
    if (g) GRUPOS[g].forEach(c => !semM2(c) && ativo(c, esp) && lista.push({ ...c, bloco: 'esp', valor: esp[c.id] }));
    if (g && a.frente === 'investimento' && EM_OBRA.includes(a.situacao)) GRUPOS.incorporacao.forEach(c => !semM2(c) && ativo(c, esp) && !lista.some(x => x.bloco === 'esp' && x.id === c.id) && lista.push({ ...c, bloco: 'esp', valor: esp[c.id] }));
    if (a.frente === 'investimento') FINANCEIRO.forEach(c => ativo(c, fin) && lista.push({ ...c, bloco: 'fin', valor: fin[c.id] }));
    lista.push({ id: 'perfilAnuncio', rotulo: 'Anunciar como (perfil)', obrig: true, bloco: 'tipo', valor: PERFIS_ANUNCIO.includes(a.perfilAnuncio) ? a.perfilAnuncio : '' });
    if (ehEmpreendedor(a)) lista.push({ id: 'modalidade', rotulo: 'Modalidade do projeto', obrig: true, bloco: 'tipo', valor: MODALIDADES.some(m => m.id === a.modalidade) ? a.modalidade : '' });
    LASTRO.forEach(c => ativo(c, a) && lista.push({ ...c, tipo: 'check', bloco: 'lastro', valor: lastro[c.id] ? true : '' }));
    if (intermediado(a)) {
      lista.push({ id: 'donoMatricula', rotulo: 'Proprietário que consta na matrícula', obrig: true, bloco: 'lastro', valor: a.donoMatricula });
      lista.push({ id: 'donoMandato', rotulo: 'Quem assina o mandato', obrig: true, bloco: 'lastro', valor: a.donoMandato });
      lista.push({ id: 'mandatoConfere', rotulo: 'Mandato confere com a matrícula', obrig: true, bloco: 'lastro', valor: nomesConferem(a.donoMatricula, a.donoMandato) ? true : '' });
    }
    lista.push({ id: 'fotos', rotulo: 'Fotos (mínimo 1)', tipo: 'fotos', obrig: true, bloco: 'midia', valor: (a.fotos || []).length ? a.fotos : '' });
    lista.push({ id: 'video', rotulo: 'Vídeo / tour virtual', tipo: 'url', bloco: 'midia', valor: a.video });
    return lista;
  }

  // índice de completude (0–100) + o que falta
  function completude(a) {
    const lista = campos(a);
    let total = 0, feito = 0;
    const faltamObrig = [], faltamComp = [];
    lista.forEach(c => {
      const p = c.obrig ? 2 : 1; total += p;
      if (preenchido(c.valor)) feito += p;
      else (c.obrig ? faltamObrig : faltamComp).push({ id: c.id, bloco: c.bloco, rotulo: c.rotulo });
    });
    // a taxonomia completa é pré-requisito
    if (!a || !a.frente || !a.categoria || !a.subcategoria) faltamObrig.unshift({ id: 'subcategoria', bloco: 'tipo', rotulo: 'Tipo do imóvel' });
    return { pct: total ? Math.round((feito / total) * 100) : 0, faltamObrig, faltamComp };
  }

  // ---------- anúncio aprovado → campos que a vitrine, o mapa e o globo já usam ----------
  const REGIAO_PAIS = { brasil: 'brasil', eua: 'eua', 'estados unidos': 'eua', usa: 'eua', portugal: 'europa', espanha: 'europa', franca: 'europa', italia: 'europa',
    alemanha: 'europa', 'reino unido': 'europa', suica: 'europa', grecia: 'europa', emirados: 'golfo', 'emirados arabes unidos': 'golfo', dubai: 'golfo',
    'arabia saudita': 'golfo', catar: 'golfo', qatar: 'golfo', bahrein: 'golfo', kuwait: 'golfo', oma: 'golfo', japao: 'japao' };
  const semAcento = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  function regiaoDe(pais, lat, lng) {
    const r = REGIAO_PAIS[semAcento(pais)]; if (r) return r;
    if (lng < -30) return lat > 12 ? 'eua' : 'brasil';
    if (lng < 40) return 'europa';
    if (lng < 75) return 'golfo';
    return 'japao';
  }
  function tipoDe(a) {
    const s = a.subcategoria, g = grupoDe(s);
    if (g === 'apto') return 'Apartamento';
    if (g === 'casa' || g === 'chacara') return 'Casa';
    if (g === 'hotel') return 'Resort';
    if (['terreno', 'terreno_com', 'fazenda', 'loteamento'].includes(g)) return 'Terreno';
    return 'Comercial';
  }
  const num = v => { const x = Number(v); return isFinite(x) ? x : 0; };
  // cot: { USDBRL, EURBRL } (números)
  // números públicos de empreendimento/loteamento (lotes, vendas, aprovação, entrega) para o painel do imóvel
  function empDe(a) {
    const esp = a.esp || {}, g = grupoDe(a.subcategoria);
    if (!(g === 'loteamento' || g === 'incorporacao' || (a.frente === 'investimento' && EM_OBRA.includes(a.situacao)))) return null;
    const N = v => (num(v) > 0 ? num(v) : null), e = {};
    ['lotesTotal', 'lotesDisponiveis', 'loteMedio', 'areaGleba', 'unidades', 'vendasPct', 'areaConstruidaTotal'].forEach(k => { const v = N(esp[k]); if (v !== null) e[k] = v; });
    if (esp.aprovacao) e.aprovacao = String(esp.aprovacao).slice(0, 40);
    if (esp.entrega) e.entrega = String(esp.entrega).slice(0, 20);
    if (Array.isArray(esp.infra)) e.infra = esp.infra.slice(0, 8).map(x => String(x).slice(0, 30));
    e.tipo = g === 'loteamento' ? 'lotes' : 'unidades';
    return e;
  }
  // dados do imóvel nos EUA (USD e sq ft como principais; BRL e m² são conversões)
  function dadosUS(a) {
    if (!ehUS(a)) return null;
    const lotSqft = num(a.lotSqft) || (num(a.lotAcres) ? Math.round(num(a.lotAcres) * ACRES_SQFT) : 0);
    return { tipo: a.tipoUS || '', condado: a.condado || '', sqft: num(a.areaSqft) || 0, m2: m2deSqft(a.areaSqft) || 0, lotSqft, lotM2: m2deSqft(lotSqft) || 0,
      lotAcres: num(a.lotAcres) || (lotSqft ? Math.round(lotSqft / ACRES_SQFT * 100) / 100 : 0), meiosBanhos: a.meiosBanhos == null ? '' : a.meiosBanhos, ano: a.anoConstrucao || '', garagem: a.garagemUS == null ? '' : a.garagemUS,
      hoa: num(a.hoa) || 0, hoaPeriodo: a.hoaPeriodo || '', propertyTax: num(a.propertyTax) || 0, estrategia: Array.isArray(a.estrategiaUS) ? a.estrategiaUS : [], quartos: (a.esp || {}).quartos || '', banheiros: (a.esp || {}).banheiros || '' };
  }
  function paraVitrine(a, cot) {
    const taxa = a.moeda === 'USD' ? num(cot && cot.USDBRL) || 5.4 : a.moeda === 'EUR' ? num(cot && cot.EURBRL) || 6.2 : ({ GBP: 7.0, JPY: 0.0353, SAR: 1.4133, INR: 0.0631 }[a.moeda] ? num(cot && cot[a.moeda + 'BRL']) || { GBP: 7.0, JPY: 0.0353, SAR: 1.4133, INR: 0.0631 }[a.moeda] : 1);
    const fin = a.fin || {}, esp = a.esp || {};
    const aluguelAno = num(esp.aluguelAtual) * 12;
    const rent = num(fin.yield) || num(fin.tir) || (aluguelAno && num(a.valor) ? (aluguelAno / num(a.valor)) * 100 : 0);
    const c = completude(a).pct;
    // endereço aproximado: a posição pública fica arredondada (~1 km)
    const pos = v => (a.pino === 'Aproximado' ? Math.round(num(v) * 100) / 100 : num(v));
    return {
      tipo: tipoDe(a), regiao: regiaoDe(a.pais, num(a.lat), num(a.lng)), lat: pos(a.lat), lng: pos(a.lng),
      precoBRL: Math.round(num(a.valor) * taxa), moeda: a.moeda || 'BRL', valor: num(a.valor),
      rentabilidade: Math.round(rent * 10) / 10, match: Math.min(98, Math.round(60 + c * 0.38)), completude: c,
      moedaForte: a.moeda === 'USD' || a.moeda === 'EUR' || a.moeda === 'GBP',
      finalidade: a.frente === 'investimento' ? 'investir' : 'comprar', estrategia: ESTRATEGIAS.includes(a.estrategia) ? a.estrategia : '', condicoes: Array.isArray(a.condicoes) ? a.condicoes.filter(c => CONDICOES.includes(c)) : [],
      titulo: typeof a.titulo === 'string' ? { pt: a.titulo } : a.titulo, fotos: a.fotos || [],
      emp: empDe(a), us: dadosUS(a)
    };
  }

  // ---------- checklist do comitê de auditoria (Painel de Governança) ----------
  const CHECKLIST_COMITE = [
    { id: 'kyc', rotulo: 'Anunciante qualificado (Nível 2 / KYC)' },
    { id: 'titularidade', rotulo: 'Titularidade confere com a matrícula (e com o mandato escrito, quando houver)' },
    { id: 'onus', rotulo: 'Sem ônus impeditivos (certidão de ônus reais)' },
    { id: 'valores', rotulo: 'Valores coerentes com o mercado da região' },
    { id: 'localizacao', rotulo: 'Localização confere (mapa e endereço)' },
    { id: 'midia', rotulo: 'Fotos e descrição adequadas' },
    // itens que só valem para alguns perfis (contratos separados)
    { id: 'mandato', rotulo: 'Mandato escrito conferido: quem assina é o proprietário da matrícula', quando: d => intermediado(d) },
    { id: 'creci', rotulo: 'CRECI ativo conferido no CRECI / COFECI (consulta manual até a Fase 2)', quando: d => intermediado(d) && paisChave(d) === 'br' },
    { id: 'licencaLocal', rotulo: 'Licença profissional local conferida no órgão do país do imóvel (ou isenção legal para anúncio direto; consulta manual)', quando: d => licencaLocalCabe(d) },
    { id: 'licencaUS', rotulo: 'State Real Estate License e Brokerage conferidos no órgão do estado emissor (consulta manual)', quando: d => intermediado(d) && ehUS(d) },
    { id: 'projeto', rotulo: 'Documentação do projeto compatível com a modalidade e o estágio declarado', quando: d => ehEmpreendedor(d) }
  ];
  const checklistPara = d => CHECKLIST_COMITE.filter(i => !i.quando || i.quando(d || {}));
  const checklistCompleto = (c, d) => checklistPara(d).every(i => c && c[i.id] === true);
  // selos públicos de verificação: só o que o comitê efetivamente conferiu (Guia do Desenvolvedor, item 1)
  function selosDe(d, checklist) {
    const c = checklist || {}, s = ['docs'];
    if (c.titularidade) s.push('matricula');
    if (intermediado(d) && c.mandato) s.push('mandato');
    if (intermediado(d) && paisChave(d) === 'br' && c.creci) s.push('creci');
    if (licencaLocalCabe(d) && c.licencaLocal) s.push('creci');
    if (intermediado(d) && ehUS(d) && c.licencaUS) s.push('creci');
    if (ehEmpreendedor(d) && c.projeto) s.push('projeto');
    return s;
  }

  // ---------- conteúdo do Data Room (só depois de KYC + NDA) ----------
  // im: imóvel publicado. Anúncios do ANUNCIAR trazem os dados reais; os da vitrine de demonstração vêm simulados.
  function dataRoom(im) {
    const d = im.dados;
    if (!d) {
      return {
        simulado: true,
        documentos: LASTRO.filter(c => c.id !== 'projeto' || im.frente === 'investimento').map(c => ({ id: c.id, rotulo: c.rotulo, status: 'conferido', arquivo: c.id + '-' + im.id + '.pdf' })),
        endereco: { cidade: im.cidade, uf: im.uf || '', pais: im.pais, lat: im.lat, lng: im.lng },
        caracteristicas: {}, financeiro: im.frente === 'investimento' ? { yield: im.rentabilidade } : null,
        auditoria: { em: null, checklist: checklistPara({}).map(i => ({ ...i, ok: true })) }
      };
    }
    const lastro = d.lastro || {};
    return {
      simulado: false,
      documentos: LASTRO.filter(c => (!c.quando || c.quando(d)) && !c.sigiloso).map(c => ({ id: c.id, rotulo: c.rotulo, status: lastro[c.id] ? 'conferido' : 'nao_enviado', arquivo: lastro[c.id] && lastro[c.id].arquivo ? lastro[c.id].arquivo : null })),
      endereco: { cep: d.cep || '', endereco: d.endereco || '', bairro: d.bairro || '', cidade: d.cidade, uf: d.uf || '', pais: d.pais, lat: Number(d.lat), lng: Number(d.lng), condado: d.condado || '' }, us: dadosUS(d),
      caracteristicas: d.esp || {}, financeiro: d.frente === 'investimento' ? (d.fin || {}) : null,
      descricao: d.descricao || '', fotos: d.fotos || [], video: d.video || '',
      condicoes: { moeda: d.moeda, valor: d.valor, iptu: d.iptu, condominio: d.condominio, permuta: d.permuta, permutaPerfil: d.permutaPerfil, financiamento: d.financiamento, posse: d.posse },
      auditoria: { em: im.auditoria && im.auditoria.em, checklist: checklistPara(d).map(i => ({ ...i, ok: !!(im.auditoria && im.auditoria.checklist && im.auditoria.checklist[i.id]) })) }
    };
  }

  const CONDICOES_LOI = ['À vista', 'Financiado', 'Permuta', 'Estruturada'];

  const FORMULARIOS = { paisChave, licencaLocalCabe, ESTRATEGIAS, CONDICOES, dadosUS, ehUS, US_CAMPOS, SQFT_M2, m2deSqft, sqftDeM2, ACRES_SQFT, TIPOS_US, ESTRATEGIAS_US, checklistPara, selosDe, PERFIS_ANUNCIO, MODALIDADES, intermediado, ehEmpreendedor, nomesConferem, CHECKLIST_COMITE, checklistCompleto, dataRoom, CONDICOES_LOI, BASE, FINANCEIRO, GRUPOS, LASTRO, MAPA_GRUPO, grupoDe, campos, completude, preenchido, regiaoDe, tipoDe, paraVitrine };
  if (typeof module !== 'undefined' && module.exports) module.exports = FORMULARIOS;
  else raiz.FORMULARIOS = FORMULARIOS;
})(typeof window !== 'undefined' ? window : globalThis);

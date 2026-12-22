// =====================================================
// WINVESTOR.GLOBAL — CONTRATOS (front-end e back-end usam este mesmo arquivo)
// Textos integrais enviados pela diretoria (nov/2026):
//   · Contrato de Anunciantes de Imóveis e Carteiras (Proprietários, Corretores, Imobiliárias e Incorporadoras)
//   · Contrato Específico para Empreendedores e Projetos
// O Quadro Resumo é preenchido automaticamente com os dados do cadastro/KYC e do anúncio.
// Fase 2: preenchimento assistido por IA (Vertex AI) e assinatura eletrônica certificada.
// A versão oficial é a em português; as telas em outros idiomas mostram o texto oficial com aviso.
// =====================================================
(function (raiz) {
  const VERSOES = { anunciantes: 'CA-WG-1.1-2026-12', empreendedores: 'CE-WG-1.0-2026-11' };
  const FORO = '[Cidade/UF da sede da Winvestor.Global — a definir]';
  const tipoDoPerfil = p => (p === 'empreendedor' ? 'empreendedores' : 'anunciantes');

  const TEXTOS = {
    anunciantes: {
      titulo: 'Contrato de Anunciantes de Imóveis e Carteiras',
      subtitulo: 'Contrato de Adesão, Vitrine Ativa e Intermediação · Instrumento aplicável a Proprietários, Corretores de Imóveis, Imobiliárias e Incorporadoras (apresentado após aprovação do KYC e antes do pagamento)',
      preambulo: 'Formalização pós-KYC e pré-pagamento: Este Contrato é gerado com preenchimento automático/assistido por inteligência artificial (IA) conforme os dados cadastrados e aprovados na varredura KYC, devendo ser aceito e assinado eletronicamente pelo Anunciante antes da liberação do pagamento e da chancela do anúncio.',
      clausulas: [
        { t: 'Cláusula 1ª — Partes, Objeto e Quadro Resumo Dinâmico', p: ['Pelo presente instrumento eletrônico, de um lado WINVESTOR.GLOBAL, plataforma digital de inteligência preditiva, exposição e conexão de ativos imobiliários, doravante denominada PLATAFORMA, e, de outro lado, o anunciante qualificado no perfil de Proprietário, Corretor de Imóveis, Imobiliária ou Incorporadora, aprovado na etapa KYC, doravante denominado ANUNCIANTE, celebram o presente Contrato para licenciamento de vitrine ativa, busca ativa e intermediação/êxito nas condições do Quadro Resumo.'], quadro: true },
        { t: 'Cláusula 2ª — Vitrine Ativa, Busca Inteligente e Aceleração Opcional', p: [
          'Vitrine ativa e inteligência preditiva: todos os planos contemplam o motor de inteligência preditiva, análise comportamental e busca ativa para conectar o imóvel ou carteira a compradores e investidores no Brasil e em polos internacionais, sem promessa de venda ou negócio em prazo certo.',
          'Aceleração opcional: a contratação de campanhas adicionais de Aceleração nas janelas de 15 dias, 1 mês (30 dias) ou até 3 meses (90 dias) é facultativa, cobrada separadamente e não substitui nem abate as remunerações variáveis previstas na Cláusula 3ª.'] },
        { t: 'Cláusula 3ª — Taxa de Plataforma & Tecnologia (no Êxito)', p: ['Sem prejuízo dos valores da assinatura/pacote e eventual Aceleração, o Anunciante obriga-se a pagar à Winvestor.Global a Taxa de Plataforma & Tecnologia abaixo sempre que a venda, transação ou financiamento decorrer de apresentação, conexão, lead ou intermediação originada na plataforma. A taxa remunera a infraestrutura tecnológica, a verificação documental e a conexão internacional, é calculada conforme o país do imóvel indicado no Quadro Resumo (1,0% no Brasil; 0,5% nos demais países, inclusive Estados Unidos) e não se confunde com a comissão de intermediação local, devida somente ao corretor ou à imobiliária habilitados no país do imóvel:'],
          tabela: [
            ['Proprietário (Avulso)', '1,0% (Brasil) ou 0,5% (demais países, inclusive Estados Unidos) sobre a compra e venda concluída + 1,0% sobre financiamento bancário, quando aplicável.', 'Incide sobre o valor total do negócio fechado e, quando houver financiamento bancário, sobre o montante financiado.'],
            ['Corretor de Imóveis e Imobiliária', '1,0% (Brasil) ou 0,5% (demais países, inclusive Estados Unidos) sobre a compra e venda concluída + 1,0% sobre financiamento bancário, quando aplicável.', 'Incide sobre o valor da operação concluída com comprador ou investidor originado pela plataforma, respeitando a atuação profissional habilitada. A comissão de intermediação local, quando devida, é do corretor ou da imobiliária habilitados e não integra esta taxa.'],
            ['Incorporadora (Unidades / Carteira)', 'Taxa de Plataforma & Tecnologia acordada no Quadro Resumo (referência de 1,0% no Brasil ou 0,5% nos demais países, sobre venda concluída + 1,0% sobre financiamento bancário, quando aplicável, sem duplicidade de cobrança).', 'Incide sobre cada unidade ou ativo comercializado por meio da plataforma, vedada a cobrança em duplicidade sobre o mesmo fechamento.']] },
        { t: 'Cláusula 4ª — Campos Obrigatórios, Sem Chancela Sem Documentação, CRECI/COFECI e Sigilo', p: [
          'Sem campos obrigatórios não há chancela nem publicação: o Anunciante declara ciência e concordância de que sem o preenchimento integral dos campos obrigatórios e o envio da documentação exigida, não é possível, sob qualquer hipótese, a chancela, validação institucional ou publicação ativa do anúncio na Winvestor.Global. Investidores e compradores — inclusive à distância ou no exterior — exigem segurança jurídica e comprovação documental, sendo esta regra essencial da plataforma.',
          'CRECI ativo, checagem COFECI e multa por irregularidade: Corretores e Imobiliárias declaram sob as penas da lei possuir inscrição ativa e regular no CRECI, sujeita à validação/checagem perante o COFECI e conselho regional, devendo mantê-la válida durante toda a vigência. A irregularidade, suspensão, cancelamento ou falsidade autoriza a PLATAFORMA a bloquear/excluir imediatamente os anúncios, rescindir por justa causa sem reembolso do período pago e aplicar multa contratual de 20% (vinte por cento) sobre o valor do pacote (ou piso mínimo fixado), sem prejuízo de perdas e danos e comunicações legais cabíveis.',
          'Certidão/Matrícula e Mandato do proprietário: é obrigatória para publicação a apresentação de certidão/matrícula atualizada do Registro de Imóveis comprovando a titularidade/legitimidade do imóvel e, quando o anunciante for Corretor ou Imobiliária, o mandato ou autorização escrita do proprietário para intermediação (Lei nº 6.530/1978 e Código Civil).',
          'Sigilo documental vs. Selos públicos de verificação: a vitrine pública exibirá o número do CRECI e os Selos de Verificação Institucional correspondentes aos itens validados, enquanto os arquivos integrais da matrícula do imóvel e do mandato do proprietário permanecem em ambiente protegido/cofre de verificação — não sendo divulgados abertamente na internet; a matrícula (com dados pessoais protegidos conforme a LGPD) poderá ser disponibilizada apenas em Data Room restrito a compradores/investidores qualificados sob sigilo, e o mandato do proprietário permanece confidencial.'] },
        { t: 'Cláusula 5ª — Não-Circunvenção, LGPD, Assinatura Eletrônica e Foro', p: [
          'Não-circunvenção (24 meses): é vedado contornar a PLATAFORMA para concluir o negócio ou financiamento diretamente com comprador, investidor ou parte apresentada pela Winvestor.Global visando afastar a remuneração da Cláusula 3ª, pelo prazo de 24 (vinte e quatro) meses contados da apresentação ou última interação na plataforma, sob pena de pagamento integral da remuneração devida, multa de 10% e encargos legais.',
          'LGPD e uso de dados: as partes comprometem-se a cumprir a Lei nº 13.709/2018 (LGPD) e a Política de Privacidade da Winvestor.Global, sendo proibido exportar, revender ou utilizar indevidamente dados de compradores, investidores ou terceiros obtidos na plataforma.',
          'Assinatura eletrônica e foro: o aceite eletrônico com registro de IP, data, hora e trilha de auditoria tem plena validade jurídica (MP nº 2.200-2/2001 e Lei nº 14.063/2020). Fica eleito o foro da Comarca de ' + FORO + ' para dirimir controvérsias deste Contrato.'] }
      ],
      aceite: 'Declaro que li e concordo integralmente com este Contrato (incluindo obrigatoriedade de campos/documentos para chancela, checagem CRECI/COFECI, percentuais variáveis no fechamento, não-circunvenção de 24 meses e LGPD) e com a Política de Privacidade da Winvestor.Global.'
    },
    empreendedores: {
      titulo: 'Contrato Específico para Empreendedores e Projetos',
      subtitulo: 'Contrato de Vitrine Ativa, Captação, Êxito e VGV para Projetos · Aplicável a projetos imobiliários e de desenvolvimento (CRI, Projeto Único, Sociedade/Cotas e Unidades) após KYC e antes do pagamento',
      preambulo: 'Formalização pós-KYC e pré-pagamento: Este Contrato específico é preenchido com apoio de inteligência artificial (IA) a partir do cadastro e da varredura KYC/KYB do Empreendedor, devendo ser aceito e assinado eletronicamente antes da liberação do pagamento e da chancela do projeto na Winvestor.Global.',
      clausulas: [
        { t: 'Cláusula 1ª — Partes, Projeto e Quadro Resumo Dinâmico', p: ['Pelo presente instrumento eletrônico, de um lado WINVESTOR.GLOBAL, plataforma de inteligência preditiva, exposição e conexão de projetos e investimentos imobiliários, doravante denominada PLATAFORMA, e, de outro lado, o EMPREENDEDOR (pessoa física ou jurídica / SPE / incorporador proponente devidamente qualificado e aprovado no KYC/KYB), celebram o presente Contrato específico para apresentação do projeto, captação, estruturação ou comercialização nas condições do Quadro Resumo.'], quadro: true },
        { t: 'Cláusula 2ª — Documentação Obrigatória do Projeto e Impossibilidade de Chancela Sem Lastro', p: [
          'Sem documentação obrigatória não há chancela nem publicação: o Empreendedor declara ciência e concordância de que sem o preenchimento integral dos campos obrigatórios e o envio da documentação exigida para a modalidade do projeto, não é possível, sob qualquer hipótese, a chancela, validação institucional ou publicação ativa do projeto na Winvestor.Global. Investidores e parceiros — inclusive no exterior — exigem segurança jurídica, lastro e transparência sobre o estágio real do empreendimento.',
          'Documentação mínima exigida conforme o projeto: o Empreendedor deve apresentar no ambiente de verificação: (a) lastro / matrícula do terreno ou do ativo imobiliário (ou matrícula do ativo lastro quando se tratar de CRI) e comprovação da legitimidade/vínculo sobre a área; (b) documentação societária e do empreendedor (documentos do responsável, contrato social/última alteração, CNPJ, quadro societário ou constituição de SPE e regularidade cadastral); (c) documentação técnica, urbanística ou regulatória compatível com o estágio declarado (estudos/projeto, licenças, aprovações ou memorial de incorporação quando aplicável, vedada a apresentação de projeto em fase inicial como aprovado); e (d) dados econômico-financeiros e de VGV (orçamento/CAPEX, cronograma, lastro ou projeção de Valor Geral de Vendas — VGV).',
          'Sigilo de dossiê e liberação controlada: documentos sensíveis do projeto (matrículas completas, contratos societários, planilhas financeiras e projeções de VGV) não ficam expostos abertamente na internet; permanecem protegidos no cofre da PLATAFORMA, exibindo-se na vitrine apenas os Selos de Verificação cabíveis e podendo ser liberados em Data Room restrito a investidores ou estruturadores qualificados sob confidencialidade.'] },
        { t: 'Cláusula 3ª — Taxas, Êxito na Captação/Estruturação e Percentual sobre o VGV', p: ['Pela estruturação de vitrine ativa, inteligência preditiva, busca ativa e conexão com investidores, sócios ou estruturadores, aplicam-se os valores e percentuais abaixo conforme a modalidade contratada:'],
          tabela: [
            ['Modalidade 1 — CRI (Ativo Existente)', 'Percentual de êxito pactuado sobre o capital captado (referência de 1,5% via securitizadora ou faixa acordada), sem 0,5% de VGV.', 'Aplica-se a operações lastreadas em ativo imobiliário já existente, respeitadas as normas aplicáveis de securitização e captação.'],
            ['Modalidade 2 — Projeto Único', 'Percentual de êxito sobre o capital captado (faixa de referência 1,0% a 5,0% conforme Quadro Resumo) + 0,5% sobre o VGV.', 'O percentual de 0,5% incide sobre o VGV do empreendimento (unidades, casas, terrenos ou lotes), nos termos pactuados.'],
            ['Modalidade 3 — Sociedade / Cotas', 'Percentual de êxito sobre o valor da cota/participação alienada + 0,5% sobre o VGV.', 'O percentual de 0,5% incide sobre o VGV do empreendimento conforme o instrumento acordado, sem cobrança duplicada indevida.'],
            ['Comercialização de Unidades', 'Percentual/regra de êxito ou intermediação acordada no Quadro Resumo por unidade comercializada.', 'Aplica-se sobre as unidades (casas, terrenos, lotes ou imóveis do empreendimento) vendidas por meio da plataforma, sem duplicidade sobre a mesma operação.']] },
        { t: 'Cláusula 4ª — Veracidade do Projeto, Não-Circunvenção (24 Meses), LGPD e Foro', p: [
          'Veracidade e responsabilidade técnica/comercial: o Empreendedor responde integralmente pela veracidade das informações, estágio do projeto, estimativas de VGV e autenticidade dos documentos enviados, devendo eventuais ofertas reguladas pelo mercado de capitais observar a legislação vigente e os agentes habilitados.',
          'Não-circunvenção (24 meses): é proibido contornar a PLATAFORMA para captar recursos, estruturar CRI, constituir sociedade ou fechar negócio diretamente com investidor, co-empreendedor ou parceiro apresentado pela Winvestor.Global visando afastar os percentuais da Cláusula 3ª, pelo prazo de 24 (vinte e quatro) meses a partir da apresentação ou última interação, sob pena de pagamento integral da remuneração devida, multa de 10% e encargos legais.',
          'LGPD, assinatura eletrônica e foro: aplicam-se integralmente a Lei nº 13.709/2018 (LGPD), a Política de Privacidade da Winvestor.Global e a validade da assinatura eletrônica com trilha de auditoria (MP nº 2.200-2/2001 e Lei nº 14.063/2020). Fica eleito o foro da Comarca de ' + FORO + ' para dirimir controvérsias deste Contrato.'] }
      ],
      aceite: 'Declaro que li e concordo integralmente com este Contrato Específico de Empreendedor (incluindo obrigatoriedade documental para chancela, regras por modalidade, êxito e VGV, não-circunvenção de 24 meses e LGPD) e com a Política de Privacidade da Winvestor.Global.'
    }
  };

  // remuneração variável que entra no Quadro Resumo, conforme o perfil / a modalidade
  const REMUNERACAO = {
    proprietario: '1,0% (Brasil) ou 0,5% (demais países, inclusive Estados Unidos) sobre a compra e venda concluída + 1,0% sobre o financiamento bancário, quando aplicável',
    corretor: '1,0% (Brasil) ou 0,5% (demais países, inclusive Estados Unidos) sobre a compra e venda concluída + 1,0% sobre o financiamento bancário, quando aplicável',
    imobiliaria: '1,0% (Brasil) ou 0,5% (demais países, inclusive Estados Unidos) sobre a compra e venda concluída + 1,0% sobre o financiamento bancário, quando aplicável',
    incorporador: '1,0% (Brasil) ou 0,5% (demais países) por unidade vendida (referência) + 1,0% sobre o financiamento bancário, quando aplicável, sem duplicidade',
    cri: 'Modalidade 1 — CRI: 1,5% sobre o capital captado (referência), sem 0,5% de VGV',
    projeto_unico: 'Modalidade 2 — Projeto Único: 1,0% a 5,0% sobre o capital captado (a fixar) + 0,5% sobre o VGV',
    cotas: 'Modalidade 3 — Sociedade / Cotas: êxito sobre a cota ou participação alienada + 0,5% sobre o VGV',
    unidades: 'Comercialização de Unidades: êxito por unidade comercializada (a fixar no Quadro Resumo)'
  };
  const NOME_PERFIL = { proprietario: 'Proprietário', corretor: 'Corretor de Imóveis', imobiliaria: 'Imobiliária', incorporador: 'Incorporadora', empreendedor: 'Empreendedor' };
  const NOME_MOD = { cri: 'CRI (ativo existente)', projeto_unico: 'Projeto Único', cotas: 'Sociedade / Cotas', unidades: 'Comercialização de Unidades' };
  const mascarar = doc => { if (String(doc || '').includes('•')) return String(doc); const d = String(doc || '').replace(/\D/g, ''); return d ? d.replace(/\d(?=\d{2})/g, '•') : ''; };

  // ---------- EUA (diretoria 07/12; atualizado em 22/12): assinatura + Taxa de Plataforma & Tecnologia de 0,5% só no êxito, sem comissão de corretagem; a Winvestor.Global não é Real Estate Broker ----------
  const NOTA_US_CHECKOUT = 'Tabela US Market (USD) — Sem comissão de corretagem: assinatura em USD + Taxa de Plataforma & Tecnologia de 0,5% apenas no êxito (venda concluída). Precificação calibrada cerca de 20% abaixo dos custos médios de distribuição internacional nos Estados Unidos. Inclui vitrine global, tradução automática, conversão USD/BRL e sq ft/m², e curadoria de conformidade.';
  const CLAUSULA_US = 'A Winvestor.Global não atua como Real Estate Broker ou intermediária imobiliária nos Estados Unidos. A assinatura e a Taxa de Plataforma & Tecnologia (0,5% sobre a venda concluída, apenas no êxito) remuneram exclusivamente a disponibilização de infraestrutura tecnológica, publicação internacional, conversão multimétrica/multilíngue, verificação documental e exposição qualificada do anúncio, e não constituem comissão de corretagem. Eventual comissão de corretagem é devida somente ao corretor licenciado no estado.';
  const ehQuadroUS = linhas => (linhas || []).some(l => l[0] === 'Tabela US Market (USD)');
  const TEXTOS_US = { anunciantes: { ...TEXTOS.anunciantes,
    subtitulo: 'Contrato de Adesão e Vitrine Ativa — Mercado dos Estados Unidos (US Market, USD) · Aplicável a Proprietários (Owner/FSBO), Corretores (Sales Associate/Agent) e Imobiliárias/Incorporadoras (Brokerage/Developer)',
    clausulas: TEXTOS.anunciantes.clausulas.map((cl, i) => i === 2
      ? { t: 'Cláusula 3ª — Assinatura e Taxa de Plataforma & Tecnologia (no Êxito)', p: [
          'Assinatura/pacote de exposição: a contratação do plano mensal/periódico de publicação e visibilidade internacional em dólar (USD) é devida independentemente do fechamento da transação.',
          'Taxa de Plataforma & Tecnologia no êxito: 0,5% sobre o valor da venda concluída originada na plataforma, cobrada como serviço de tecnologia e infraestrutura, nos termos do Quadro Resumo.',
          'Cláusula obrigatória (EUA): ' + CLAUSULA_US] }
      : i === 3
        ? { t: 'Cláusula 4ª — Campos Obrigatórios, Habilitação Estadual, Titularidade e Sigilo (EUA)', p: [
            'Sem campos obrigatórios não há chancela nem publicação: o Anunciante declara ciência de que sem o preenchimento integral dos campos obrigatórios e o envio da documentação exigida não é possível a chancela, a validação institucional ou a publicação ativa do anúncio.',
            'Habilitação estadual: nos Estados Unidos não existe registro nacional único; a habilitação é estadual. Corretores (Sales Associate/Agent) declaram State Real Estate License ativa, com vínculo ativo a uma Brokerage patrocinadora, e Imobiliárias declaram a licença corporativa da Brokerage e o Qualifying/Principal Broker. O anúncio exibirá obrigatoriamente o nome da Brokerage e o número da licença estadual.',
            'Titularidade: Proprietários (Owner/FSBO) apresentam Deed, Parcel ID/Folio Number ou comprovante de titularidade (Property Deed / Tax Record) e declaração eletrônica de titularidade legítima ou procuração legal; é vedado anunciar imóvel de terceiros sem licença estadual. Corretores apresentam o Listing Agreement / autorização do proprietário.',
            'Fair Housing: os anúncios observam o Fair Housing Act (Equal Housing Opportunity) e não podem conter termos discriminatórios. Os arquivos integrais ficam em ambiente protegido; a vitrine exibe apenas os selos de verificação.'] }
        : cl),
    aceite: TEXTOS.anunciantes.aceite + ' ' + CLAUSULA_US } };
  // texto do contrato conforme o Quadro (US Market troca as cláusulas de remuneração e habilitação)
  const textoDe = (tipo, linhas) => (tipo === 'anunciantes' && ehQuadroUS(linhas) ? TEXTOS_US.anunciantes : TEXTOS[tipo]);

  // Quadro Resumo preenchido com os dados validados do cadastro/KYC e do anúncio
  // us: { nome, tipoPessoa, qualificacao: { documento, razaoSocial, representante, creci, cidade, uf } } · an: { codigo, dados }
  function quadro(us, an) {
    us = us || {}; an = an || {};
    const q = us.qualificacao || {}, d = an.dados || {}, perfil = d.perfilAnuncio;
    const emp = perfil === 'empreendedor', pj = us.tipoPessoa === 'pj';
    const linhas = [];
    linhas.push([emp ? 'Empreendedor / Razão Social / SPE' : 'Anunciante / Razão Social', (pj ? q.razaoSocial || us.nome : us.nome) + (pj && q.representante ? ' · Representante: ' + q.representante : '')]);
    const doc = (pj ? 'CNPJ ' : 'CPF ') + (mascarar(q.documento) || '—');
    const usMkt = !!(d.plano && d.plano.mercado === 'us');
    linhas.push([emp ? 'CNPJ / Documento' : usMkt && (perfil === 'corretor' || perfil === 'imobiliaria') ? 'CPF / CNPJ e State Real Estate License' : 'CPF / CNPJ e CRECI', doc + ((perfil === 'corretor' || perfil === 'imobiliaria') ? (usMkt ? ' · License ' + (q.licencaEUA || '—') + ' / ' + (q.licencaUF || '—') + ' · Brokerage ' + (q.brokerageNome || '—') : ' · CRECI ' + (q.creci || '—')) : '')]);
    if (emp) {
      linhas.push(['Nome e Localização do Projeto', [d.titulo, [d.cidade, d.uf, d.pais].filter(Boolean).join(' / ')].filter(Boolean).join(' · ') || '—']);
      linhas.push(['Modalidade Selecionada', NOME_MOD[d.modalidade] || '— (escolha no passo Tipo)']);
      linhas.push(['Entrada / Curadoria e Mensalidade', 'Taxa inicial/curadoria de referência a partir de R$ 3.000,00, se aplicável + mensalidade do plano (definida na contratação do pacote)']);
      linhas.push(['Aceleração Opcional e Vigência', 'Opcional: 15 dias / 1 mês / até 3 meses, se contratada · Vigência conforme o pacote']);
      linhas.push(['Remuneração de Êxito e VGV', REMUNERACAO[d.modalidade] || '— (depende da modalidade)']);
    } else {
      linhas.push(['Perfil Selecionado', NOME_PERFIL[perfil] || '—']);
      linhas.push(['Pacote, Imóvel/Carteira e Prazo', 'Imóvel ' + (an.codigo || 'em rascunho') + (d.titulo ? ' — ' + d.titulo : '') + ' · Pacote e vigência definidos na contratação do pacote']);
      linhas.push(['Mensalidade e Aceleração', 'Valor do ciclo/pacote + Aceleração opcional (15 dias / 1 mês / até 3 meses), se contratada']);
      if (usMkt) linhas.push(['Taxa de Plataforma & Tecnologia (no êxito)', 'Assinatura/pacote de exposição em USD + 0,5% sobre a venda concluída, apenas no êxito, cobrada como serviço de tecnologia e infraestrutura. Não é comissão de corretagem.']);
      else linhas.push(['Taxa de Plataforma & Tecnologia (no êxito)', REMUNERACAO[perfil] || '—']);
    }
    if (usMkt) linhas.push(['Nota da tabela de preços (checkout EUA)', NOTA_US_CHECKOUT]);
    if (usMkt) linhas.push(['Tabela US Market (USD)', 'Tabela US Market (USD): aplicável a imóveis localizados nos Estados Unidos. Já contempla distribuição internacional para investidores brasileiros e globais, conversão automática de métricas (sq ft / m²) e moedas (USD / BRL), adaptação multilíngue e curadoria de conformidade.']);
    return linhas;
  }

  // texto canônico (para o hash do aceite): mesma versão + mesmo Quadro = mesmo hash
  function canonico(tipo, linhas) {
    const T = textoDe(tipo, linhas);
    return [VERSOES[tipo], T.titulo, T.preambulo, ...T.clausulas.map(c => c.t + '\n' + c.p.join('\n') + (c.tabela ? '\n' + c.tabela.map(r => r.join(' | ')).join('\n') : '')), T.aceite, ...(linhas || []).map(l => l.join(': '))].join('\n');
  }

  const CONTRATOS = { VERSOES, FORO, TEXTOS, TEXTOS_US, textoDe, ehQuadroUS, NOTA_US_CHECKOUT, CLAUSULA_US, REMUNERACAO, tipoDoPerfil, quadro, canonico };
  if (typeof module !== 'undefined' && module.exports) module.exports = CONTRATOS;
  else raiz.CONTRATOS = CONTRATOS;
})(typeof window !== 'undefined' ? window : globalThis);

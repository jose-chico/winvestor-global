// =====================================================
// WINVESTOR.GLOBAL — VALIDAÇÕES (front-end e back-end usam este mesmo arquivo)
// CPF / CNPJ com dígito verificador, maioridade, e-mail e telefone com DDI.
// A consulta cadastral na Receita (situação do CPF/CNPJ) entra na Fase 2, com CNPJ da empresa.
// =====================================================
(function (raiz) {
  const soDigitos = v => String(v || '').replace(/\D/g, '');

  function cpf(v) {
    const d = soDigitos(v);
    if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
    const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
    return dv(9) === Number(d[9]) && dv(10) === Number(d[10]);
  }

  function cnpj(v) {
    const d = soDigitos(v);
    if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
    const dv = n => {
      const pesos = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
      const s = pesos.reduce((t, p, i) => t + Number(d[i]) * p, 0);
      const r = s % 11; return r < 2 ? 0 : 11 - r;
    };
    return dv(12) === Number(d[12]) && dv(13) === Number(d[13]);
  }

  // SSN (EUA): 9 dígitos, sem área 000/666/9xx, grupo 00 ou série 0000
  const ssn = x => { const d = soDigitos(x); return d.length === 9 && !/^(000|666|9)/.test(d) && d.slice(3, 5) !== '00' && d.slice(5) !== '0000'; };
  const mascaraSsn = v => soDigitos(v).slice(0, 9).replace(/(\d{3})(\d)/, '$1-$2').replace(/(\d{3})-(\d{2})(\d)/, '$1-$2-$3');
  const mascaraCpf = v => soDigitos(v).slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  const mascaraCnpj = v => soDigitos(v).slice(0, 14).replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');
  const mascaraCep = v => soDigitos(v).slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');

  // idade em anos completos a partir de 'AAAA-MM-DD'
  function idade(dataNasc, hoje = new Date()) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dataNasc || '')); if (!m) return -1;
    let a = hoje.getFullYear() - Number(m[1]);
    const mes = hoje.getMonth() + 1 - Number(m[2]);
    if (mes < 0 || (mes === 0 && hoje.getDate() < Number(m[3]))) a--;
    return a;
  }

  const email = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
  // telefone internacional: +DDI e 8 a 15 dígitos no total (E.164)
  const telefone = v => /^\+\d{8,15}$/.test('+' + soDigitos(v)) && String(v || '').trim().startsWith('+');

  // Regras do Nível 2 (qualificação). Devolve null quando está tudo certo, ou a mensagem do problema.
  // q: dados do formulário · u: { tipoPessoa: 'pf'|'pj', perfis: [] }
  function qualificacao(q, u) {
    q = q || {}; u = u || {};
    const f = [];
    const req = (k, rot) => { if (!q[k] || !String(q[k]).trim()) f.push(rot); };
    const ext = q.estrangeiro === 'Sim';   // fora do Brasil (ex.: EUA): documento internacional no lugar de CPF/CNPJ
    const docOk = x => String(x || '').trim().length >= 5;
    if (u.tipoPessoa === 'pj') {
      req('razaoSocial', 'Razão social');
      if (ext ? !docOk(q.documento) : !cnpj(q.documento)) return ext ? 'Informe o EIN / registro da empresa.' : 'CNPJ inválido.';
      req('representante', 'Representante legal');
      if (ext ? !docOk(q.representanteCpf) : !cpf(q.representanteCpf)) return ext ? 'Informe o documento (passaporte / ID) do representante.' : 'CPF do representante inválido.';
      req('beneficiarios', 'Beneficiários finais (≥ 25%)');
    } else {
      if (ext && q.docTipo === 'ssn') { if (!ssn(q.documento)) return 'SSN inválido (formato 000-00-0000).'; }
      else if (ext ? !docOk(q.documento) : !cpf(q.documento)) return ext ? 'Informe o passaporte ou Tax ID (SSN/ITIN).' : 'CPF inválido.';
      req('nacionalidade', 'Nacionalidade');
      if (idade(q.nascimento) < 18) return 'É preciso ter 18 anos ou mais.';
      req('estadoCivil', 'Estado civil');
      req('profissao', 'Profissão');
    }
    req('cep', 'CEP'); req('cidade', 'Cidade'); req('endereco', 'Endereço');
    if (q.atuaEUA === 'Sim') {
      // EUA (PDF 07/12): habilitação estadual, brokerage e titularidade conforme o perfil do anúncio
      const pf = q.perfilUS;
      if (!q.estrangeiro) f.push('Marcação de documento internacional');
      if (!u.tipoPessoa || u.tipoPessoa !== 'pj') { if (!['Passport', 'Driver’s License', 'EIN', 'ssn'].includes(q.docTipo)) f.push('Tipo de documento de identidade (Passport, Driver’s License ou EIN)'); }
      if (pf === 'proprietario') { if (q.declaraTitularidade !== true) f.push('Declaração eletrônica de titularidade legítima ou procuração'); }
      else if (pf === 'corretor') { req('licencaEUA', 'State Real Estate License Number'); req('licencaUF', 'State of License'); req('brokerageNome', 'Sponsoring Brokerage Name'); req('brokerageEIN', 'Brokerage EIN / SSN'); }
      else if (pf === 'imobiliaria') { req('licencaEUA', 'Brokerage License Number'); req('licencaUF', 'Estado emissor'); req('qualifyingNome', 'Qualifying / Principal Broker (nome)'); req('qualifyingLicenca', 'Qualifying / Principal Broker (licença)'); }
      else if (pf === 'incorporadora') { req('registroIncorporacao', 'Registro de incorporação'); req('qualifyingNome', 'Qualifying / Principal Broker (nome)'); req('qualifyingLicenca', 'Qualifying / Principal Broker (licença)'); }
    } else if ((u.perfis || []).some(x => x === 'corretor' || x === 'imobiliaria')) req('creci', 'CRECI');
    if (!['Sim', 'Não'].includes(q.pep)) f.push('Pessoa politicamente exposta (PEP)');
    req('origemRecursos', 'Origem dos recursos');
    if (!q.aceite) f.push('Declaração de veracidade');
    return f.length ? 'Faltam: ' + f.join(', ') + '.' : null;
  }

  const VALIDACAO = { soDigitos, cpf, cnpj, idade, email, telefone, ssn, mascaraSsn, mascaraCpf, mascaraCnpj, mascaraCep, qualificacao };
  if (typeof module !== 'undefined' && module.exports) module.exports = VALIDACAO;
  else raiz.VALIDACAO = VALIDACAO;
})(typeof window !== 'undefined' ? window : globalThis);

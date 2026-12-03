// =====================================================
// WINVESTOR.GLOBAL — Globo 3D interativo (three.js r128)
// Terra realista (dia/noite, luzes das cidades, nuvens, atmosfera azul, sol nascendo atrás da borda) · arcos tracejados de fluxo de capital · anel orbital com rótulos
// · polos e imóveis clicáveis · arrastar para girar · rotação lenta e contínua.
// Uso: GloboWG.iniciar(canvas, { texturaDia, texturaDados, aoClicarImovel, aoClicarPolo, aoPassarImovel, aoPronto })
// =====================================================
(function () {
  const GloboWG = {};
  window.GloboWG = GloboWG;

  const RAIO = 2;
  const RAIO_ANEL = RAIO * 1.3;     // anel por fora do globo, como na logomarca
  const ANEL_X = 0.38, ANEL_Z = 0.40; // como na logomarca: sobe para o canto superior direito e passa por baixo na frente
  let intro = null, camDist = 10, acompanharTamanho = false;
  const ALTURA_ANEL = 0.34;
  const SOL = new THREE.Vector3(0.70, 0.56, -0.42).normalize(); // luz vinda de trás, canto superior direito
  const VOLTA_GLOBO = 25;   // segundos por volta do globo (esquerda → direita)
  const CENTRO_LNG = -17;   // começa com o Brasil à esquerda (início do vaivém)
  const VOLTA_ANEL = 75;    // segundos por volta do anel (gira sempre da direita para a esquerda)
  const GELO = new THREE.Color(0.30, 0.82, 1.0);

  const CIDADES = {
    SP: [-23.55, -46.63], RJ: [-22.91, -43.17], BSB: [-15.79, -47.88], FLN: [-27.6, -48.55], FOR: [-3.73, -38.52], PMW: [-10.18, -48.33],
    MIA: [25.76, -80.19], NY: [40.71, -74.0], ORL: [28.54, -81.38], BOS: [42.36, -71.06],
    LIS: [38.72, -9.14], OPO: [41.15, -8.61], LON: [51.5, -0.12], MAD: [40.42, -3.7], MIL: [45.46, 9.19], DUB: [53.35, -6.26],
    DXB: [25.2, 55.27], AUH: [24.45, 54.38], DOH: [25.29, 51.53], RUH: [24.71, 46.68],
    BUE: [-34.6, -58.38], SCL: [-33.45, -70.67], BOG: [4.71, -74.07], MEX: [19.43, -99.13], LAX: [34.05, -118.24], TOR: [43.65, -79.38],
    PAR: [48.86, 2.35], FRA: [50.11, 8.68], LAG: [6.52, 3.38], CAI: [30.04, 31.24], JNB: [-26.2, 28.05], IST: [41.01, 28.98], BOM: [19.08, 72.88], LUA: [-8.84, 13.23],
    TYO: [35.68, 139.69], OSA: [34.69, 135.5], SEL: [37.57, 126.98], SHA: [31.23, 121.47],
    BH: [-19.92, -43.94], POA: [-30.03, -51.23], SSA: [-12.97, -38.5], REC: [-8.05, -34.9], MAO: [-3.12, -60.02],
    SIN: [1.35, 103.82], DEL: [28.61, 77.21], SYD: [-33.87, 151.21], HNL: [21.31, -157.86],
    LIM: [-12.05, -77.04], DKR: [14.69, -17.44], CPT: [-33.92, 18.42], ACC: [5.6, -0.19],
    HOU: [29.76, -95.37], CHI: [41.88, -87.63], JED: [21.49, 39.19], DMM: [26.43, 50.1], FUK: [33.59, 130.4], CTS: [43.06, 141.35], NGO: [35.18, 136.91]
  };
  // anel enxuto (diretoria, Diretrizes de Front-End): Brasil, EUA, Arábia Saudita, Índia, Europa e Japão
  const POLOS = { brasil: 'SP', eua: 'MIA', arabia: 'RUH', india: 'DEL', europa: 'LIS', japao: 'TYO' };
  const CENTRO_REGIAO = { brasil: [-15, -48], eua: [33, -80], europa: [42, -6], arabia: [24, 45], india: [22, 79], golfo: [24.5, 54], japao: [36, 138] };

  let renderer, scene, camera, mundo, giro, anel, terra, canvas, palco, solRaios, solNucleo, solVeu;
  let arcos = [], fontes = [], pinos = [], alvosPolo = [], aneisPolo = [];
  let cabecas, cabecasPos, cabecasCor;
  let opcoes = {};
  let t = 0, ultimo = 0, visivel = true;
  // enquanto a tela de abertura (logo) cobre o site, o relógio do globo fica parado: a sequência dos conectores começa quando ela sai
  let segurado = (function () { const a = document.getElementById('abertura'); return !!a && !a.classList.contains('saiu'); })();
  setTimeout(() => { segurado = false; }, 12000);   // segurança
  let rotAlvo = null, inclAlvo = null, pausaAuto = 0;
  let arrasto = null, velArrasto = 0;
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ray = new THREE.Raycaster();
  const ponteiro = new THREE.Vector2();
  // a Terra gira na mesma inclinação do anel (mesmo eixo), subindo de baixo para cima
  const INCL_BASE = -0.15;   // inclinação que deixa o Brasil acima do anel (pedido do cliente)
  const EIXO_Z = ANEL_Z;
  let faseAuto = 0;

  function ll(lat, lng, r) {
    const phi = (90 - lat) * Math.PI / 180, th = (lng + 180) * Math.PI / 180;
    return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
  }
  // rotação Y que traz a longitude para a frente da câmera
  function rotacaoPara(lng) {
    const L = lng * Math.PI / 180;
    return -Math.atan2(Math.cos(L), -Math.sin(L));
  }
  const suave = x => x * x * (3 - 2 * x);

  function texturaPonto(interna, externa) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, interna); gr.addColorStop(1, externa);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  // ---------- arcos ----------
  const ARCO_VS = `varying float vT; void main(){ vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
  const ARCO_FS = `uniform float uCresce; uniform float uAlfa; uniform float uFluxo; uniform float uTracos; uniform float uHalo; uniform float uSolido; uniform vec3 uCor; varying float vT;
    void main(){
      if (vT > uCresce) discard;
      float traco = step(fract(vT * uTracos - uFluxo), 0.52);
      float ponta = smoothstep(uCresce - 0.25, uCresce, vT) * 0.45;
      float base = mix(traco, 0.55 + 0.45 * traco, uSolido);
      float a = uAlfa * base * (0.6 + 0.4 * ponta);
      if (uHalo > 0.5) a = uAlfa * (0.15 + 0.15 * ponta);
      if (a < 0.01) discard;
      gl_FragColor = vec4(uCor * (1.6 + ponta * 1.0) * a, a);
    }`;

  function criarArco(pa, pb, escalaAltura, solido) {
    const N = 120;
    const om = Math.acos(Math.min(1, Math.max(-1, pa.dot(pb))));
    const amp = Math.min(0.05 + 0.55 * om, 0.42) * escalaAltura;
    const tamanho = Math.min(0.42, 0.05 + 0.55 * om);
    const pts = [], ts = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const s = i / (N - 1);
      const v = pa.clone().multiplyScalar(Math.sin((1 - s) * om)).add(pb.clone().multiplyScalar(Math.sin(s * om))).divideScalar(Math.sin(om));
      v.multiplyScalar(RAIO * (1 + amp * Math.sin(Math.PI * s)));
      pts.push(v); ts[i] = s;
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, 0.0042, 4, false);
    const u = { uCresce: { value: 0 }, uAlfa: { value: 0 }, uFluxo: { value: 0 }, uTracos: { value: Math.max(6, om * 32) }, uHalo: { value: 0 }, uSolido: { value: solido ? 1 : 0 }, uCor: { value: GELO } };
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: ARCO_VS, fragmentShader: ARCO_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    giro.add(new THREE.Mesh(geo, mat));
    // halo suave em volta da linha
    const geoH = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, 0.011, 5, false);
    const matH = new THREE.ShaderMaterial({ uniforms: Object.assign({}, u, { uHalo: { value: 1 } }), vertexShader: ARCO_VS, fragmentShader: ARCO_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    giro.add(new THREE.Mesh(geoH, matH));
    // anel de chegada desenhado na superfície
    const chegada = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    const pf = pb.clone().multiplyScalar(RAIO * 1.003);
    chegada.position.copy(pf); chegada.lookAt(pf.clone().multiplyScalar(2));
    giro.add(chegada);
    return { pts, mat, chegada };
  }

  // Raios que nascem no foco de luz do sol (atrás da Terra), descem e chegam aos países dos botões.
  // Ao chegar, a cidade acende e solta o seu leque de raios para as cidades vizinhas (como no vídeo).
  const EXPLOSOES = {
    SP:  { alvos: ['RJ', 'BSB', 'BH', 'POA', 'FLN', 'MIA', 'LIS'], extras: 6 },
    BSB: { alvos: ['MAO', 'FOR', 'SSA', 'REC', 'PMW'], extras: 3 },
    MIA: { alvos: ['ORL', 'HOU', 'NY'], extras: 5 },
    NY:  { alvos: ['BOS', 'CHI', 'LAX', 'LON'], extras: 5 },
    LIS: { alvos: ['MAD', 'OPO', 'PAR', 'MIL'], extras: 5 },
    LON: { alvos: ['DUB', 'PAR', 'FRA'], extras: 5 },
    DXB: { alvos: ['AUH', 'RUH'], extras: 5 },
    RUH: { alvos: ['JED', 'DMM', 'DXB'], extras: 5 },
    TYO: { alvos: ['OSA', 'FUK', 'CTS', 'NGO'], extras: 5 }
  };
  const VIDA = 8.0, SOME = 2.5;      // cada raio do leque fica aceso ~8 s e apaga suave
  const ESPERA_HUB = 11;             // uma cidade só explode de novo depois desse tempo
  const hubs = {};                   // estado de cada cidade-centro
  let clarões = [], raiosSol = [], proximoRaio = 0.4, modoAbertura = false;

  // raio do sol: fita fina cujo traçado é calculado na GPU entre o foco de luz (fixo) e a cidade (que gira)
  const SOL_VS = `attribute float aLado; uniform vec3 uA; uniform vec3 uB; uniform float uAlt; uniform float uLarg; varying float vT;
    vec3 P(float t){ vec3 a = normalize(uA), b = normalize(uB); float om = acos(clamp(dot(a, b), -1.0, 1.0));
      vec3 d = om < 0.001 ? a : (sin((1.0 - t) * om) * a + sin(t * om) * b) / sin(om);
      return normalize(d) * (mix(length(uA), length(uB), t) + uAlt * sin(3.14159 * t)); }
    void main(){ float t = uv.x; vT = t; vec3 p = P(t);
      vec3 tg = P(min(t + 0.01, 1.0)) - P(max(t - 0.01, 0.0));
      vec3 vista = normalize(cameraPosition - p); vec3 lado = normalize(cross(tg, vista));
      p += lado * aLado * uLarg;
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
  function geoFita(N) {
    const pos = new Float32Array(N * 2 * 3), uv = new Float32Array(N * 2 * 2), lado = new Float32Array(N * 2), idx = [];
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      uv[i * 4] = t; uv[i * 4 + 2] = t; lado[i * 2] = -1; lado[i * 2 + 1] = 1;
      if (i < N - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('aLado', new THREE.BufferAttribute(lado, 1));
    g.setIndex(idx);
    return g;
  }
  function criarRaioSol() {
    const geo = geoFita(110);
    const u = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uAlt: { value: 0.3 }, uLarg: { value: 0.0055 },
      uCresce: { value: 0 }, uAlfa: { value: 0 }, uFluxo: { value: 0 }, uTracos: { value: 24 }, uHalo: { value: 0 }, uSolido: { value: 1 }, uCor: { value: GELO } };
    const mk = (uu) => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uu, vertexShader: SOL_VS, fragmentShader: ARCO_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.frustumCulled = false; scene.add(m); return m; };
    const nucleo = mk(u);
    const halo = mk(Object.assign({}, u, { uHalo: { value: 1 }, uLarg: { value: 0.017 } }));
    return { u, nucleo, halo, ativo: false };
  }

  function montarArcos() {
    const rng = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const texClarao = texturaPonto('rgba(215,240,255,1)', 'rgba(110,190,255,0)');
    Object.entries(EXPLOSOES).forEach(([cod, cfg]) => {
      const [la, lo] = CIDADES[cod], pa = ll(la, lo, 1);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texClarao, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
      sp.position.copy(ll(la, lo, RAIO * 1.01)); giro.add(sp);
      const h = hubs[cod] = { cod, ultimo: -1e9, sp, arcos: [] };
      clarões.push(h);
      const novo = (pb, atraso, altura, dest) => {
        const om = Math.acos(Math.min(1, Math.max(-1, pa.dot(pb))));
        const arco = criarArco(pa, pb, altura, true);
        arco.atraso = atraso; arco.dur = 1.6 + om * 2.6; arco.inicio = -1e9; arco.dest = dest; arco.chegou = true;
        arcos.push(arco); h.arcos.push(arco);
      };
      cfg.alvos.forEach(dest => novo(ll(...CIDADES[dest], 1), 0.2 + rng() * 1.6, 1.1 + rng() * 0.7, dest));
      for (let j = 0; j < cfg.extras; j++) {
        const brg = (j / cfg.extras + rng() * 0.15) * Math.PI * 2, dist = 3 + rng() * 9;
        const la2 = Math.max(-70, Math.min(70, la + dist * Math.cos(brg)));
        const lo2 = lo + dist * Math.sin(brg) / Math.max(0.35, Math.cos(la * Math.PI / 180));
        novo(ll(la2, lo2, 1), 0.3 + rng() * 1.4, 1.6 + rng() * 0.9, null);
      }
    });
    for (let i = 0; i < 18; i++) raiosSol.push(criarRaioSol());
  }


  // ---------- conectores globais (pedido da diretoria · vídeo de referência) ----------
  // Reação em cadeia: o Brasil dispara um leque de linhas finas para vários países AO MESMO TEMPO.
  // Quando cada linha chega, o destino acende e, no mesmo instante, dispara o seu próprio leque.
  // As linhas saem bem separadas umas das outras e ficam acesas; no fim do ciclo a teia apaga e recomeça.
  const NEON = new THREE.Color(0.22, 0.78, 1.0);
  const CON_FS = `uniform float uCresce; uniform float uApaga; uniform float uAlfa; uniform float uHalo; uniform vec3 uCor; varying float vT;
    void main(){
      if (vT > uCresce || vT < uApaga) discard;
      float ponta = uCresce < 0.999 ? smoothstep(uCresce - 0.06, uCresce, vT) : 0.0;
      float a = uAlfa * (uHalo > 0.5 ? 0.15 + 0.25 * ponta : 0.9 + 0.1 * ponta);
      if (a < 0.006) discard;
      vec3 c = mix(uCor, vec3(1.0), 0.06 + 0.75 * ponta);
      gl_FragColor = vec4(c * a * 1.45, a);
    }`;
  // quem cada cidade "chama" quando é alcançada.  'L:XXX' = vai pelo outro lado do globo (cruza o Pacífico)
  // Regras da diretoria: Brasil → EUA, Portugal, Inglaterra, Espanha, Japão, Arábia Saudita, Dubai e Índia (e todos voltam);
  // Arábia Saudita → Índia, Egito e Ásia (e voltam); EUA → Arábia Saudita e Europa (e voltam).
  const LEQUE = {
    // 1ª onda — Brasil: os 8 destinos da diretoria + oeste (Pacífico); o litoral dispara junto por cima do Atlântico
    SP:  ['NY', 'LIS', 'LON', 'MAD', 'RUH', 'DXB', 'DEL', 'L:TYO', 'SCL', 'LIM'],
    FOR: ['DKR'], REC: ['LAG'], RJ: ['CPT'],
    // 2ª onda — cada país que recebe uma perna dispara o seu próprio leque (e os destinos do Brasil voltam para SP)
    NY:  ['SP', 'RUH', 'LON', 'LAX', 'MEX'],        // EUA → Arábia Saudita e Europa (e voltam)
    LIS: ['SP', 'DUB', 'ACC'],
    LON: ['SP', 'FRA', 'IST'],
    MAD: ['SP', 'MIL', 'LUA'],
    RUH: ['SP', 'NY', 'DEL', 'CAI', 'SHA'],         // Arábia Saudita → Índia, Egito e Ásia (e voltam)
    DXB: ['SP', 'BOM', 'SIN', 'JNB'],
    DEL: ['SP', 'RUH', 'SEL'],
    TYO: ['SP', 'SYD', 'HNL'],
    SCL: ['SYD', 'BUE'],
    LIM: ['HNL', 'BOG'],
    DKR: ['MAD', 'LUA'], LAG: ['JNB', 'CAI'], CPT: ['BOM', 'BUE'],
    // 3ª onda — quem foi alcançado na 2ª onda também dispara
    CAI: ['RUH', 'IST', 'LAG'], SHA: ['RUH', 'SEL', 'SIN'],
    LAX: ['HNL', 'MEX'], MEX: ['BOG'], BOG: ['LIM', 'MIA'], BUE: ['SCL', 'CPT'],
    DUB: ['NY'], FRA: ['IST', 'MIL'], IST: ['DXB'], MIL: ['PAR'], ACC: ['LAG', 'DKR'], LUA: ['JNB'],
    BOM: ['SIN'], SIN: ['SYD', 'SHA'], JNB: ['CPT', 'DXB'], SEL: ['TYO'], SYD: ['HNL', 'SIN'], HNL: ['LAX', 'TYO']
  };
  const conectores = [], nosCon = {};
  const DUR_K = [2.4, 1.35];          // duração de cada linha (s) = 2,4 + 1,35 × distância (rad) → ritmo calmo
  const SEGURA = 9, APAGA = 2.4;      // (usados no roteiro do giro)
  // cada linha: cresce até o destino, fica acesa um pouco e depois se apaga da origem para o destino,
  // enquanto as linhas seguintes ainda estão conectando — e a cascata recomeça em ciclo
  const LINHA_FICA = 1.8, LINHA_SOME = 0.75, RESPIRO = 1.2;

  function rumo(pa, pb, longo) {     // direção de saída (ângulo a partir do norte) na origem
    const tg = pb.clone().sub(pa.clone().multiplyScalar(pa.dot(pb))).normalize();
    if (longo) tg.negate();
    const norte = new THREE.Vector3(0, 1, 0).sub(pa.clone().multiplyScalar(pa.y)).normalize();
    const leste = new THREE.Vector3().crossVectors(norte, pa).normalize();
    return Math.atan2(tg.dot(leste), tg.dot(norte));
  }
  // ---------- teia viva ----------
  // Cada perna cresce até o destino; no instante em que chega, aquele país dispara várias pernas para outros
  // países (e muitas voltam para o Brasil). A perna que chegou fica acesa um pouco e se apaga da origem para o
  // destino. Isso nunca para: a teia vai se alastrando, indo e voltando de um país para o outro.
  // Na primeira vez que um país dispara, ele usa o leque completo do LEQUE (regras da diretoria);
  // nas próximas, escolhe 2 ou 3 vizinhos. Um teto de pernas acesas evita que a teia vire um emaranhado.
  const MAX_ATIVAS = 60, MIN_EM_VOO = 8, CHANCE_BRASIL = 0.4;
  const VIZINHOS = {}, ROTA = {}, LONGOS = new Set();
  const jaDisparou = new Set();
  let texNo = null, aberturaFeita = false;
  function prepararGrafo() {
    const liga = (a, b) => { (VIZINHOS[a] = VIZINHOS[a] || new Set()).add(b); (VIZINHOS[b] = VIZINHOS[b] || new Set()).add(a); };
    Object.entries(LEQUE).forEach(([a, lista]) => lista.forEach(d => {
      const longo = d.startsWith('L:'), b = longo ? d.slice(2) : d;
      if (longo) { LONGOS.add(a + '>' + b); LONGOS.add(b + '>' + a); }
      liga(a, b);
    }));
    // separa as pernas de cada país: as que saem quase na mesma direção ganham desvios laterais diferentes
    const P = c => ll(...CIDADES[c], 1);
    Object.entries(VIZINHOS).forEach(([a, viz]) => {
      const lista = [...viz].map(b => ({ b, rumo: rumo(P(a), P(b), LONGOS.has(a + '>' + b)) })).sort((x, y) => x.rumo - y.rumo);
      let grupo = [];
      const fechar = () => { grupo.forEach((r, k) => { r.lado = (k - (grupo.length - 1) / 2) * 0.34; }); grupo = []; };
      lista.forEach(r => { if (grupo.length && r.rumo - grupo[grupo.length - 1].rumo > 0.7) fechar(); grupo.push(r); });
      fechar();
      lista.forEach((r, n) => {
        const volta = a > r.b;                                      // ida e volta passam por caminhos diferentes
        ROTA[a + '>' + r.b] = { a, b: r.b, longo: LONGOS.has(a + '>' + r.b), volta,
          lado: r.lado + (volta ? (r.lado >= 0 ? 0.2 : -0.2) : 0), altura: 0.8 + (n % 4) * 0.26 + (volta ? 0.55 : 0) };
      });
    });
  }
  // a geometria de cada rota é feita uma vez só e reaproveitada sempre que a perna sai de novo
  function geometriaRota(r) {
    if (r.geo) return r;
    const pa = ll(...CIDADES[r.a], 1), pb = ll(...CIDADES[r.b], 1);
    const om0 = Math.acos(Math.min(1, Math.max(-1, pa.dot(pb))));
    const eixo = new THREE.Vector3().crossVectors(pa, pb).normalize();
    const om = r.longo ? Math.PI * 2 - om0 : om0, giroTotal = r.longo ? -om : om;
    const amp = Math.min(0.035 + 0.16 * om, 0.36) * r.altura;
    const N = 120, pts = [];
    for (let k = 0; k < N; k++) {
      const s2 = k / (N - 1), bojo = Math.sin(Math.PI * s2), abre = Math.sin(Math.PI * Math.pow(s2, 0.62));
      const v = pa.clone().applyAxisAngle(eixo, giroTotal * s2);
      v.addScaledVector(eixo, r.lado * abre * Math.min(1, om * 1.4)).normalize();
      pts.push(v.multiplyScalar(RAIO * (1.003 + amp * bojo)));
    }
    const curva = new THREE.CatmullRomCurve3(pts);
    r.geo = [new THREE.TubeGeometry(curva, N, 0.0032, 4, false), new THREE.TubeGeometry(curva, N, 0.011, 4, false)];
    r.dur = DUR_K[0] + DUR_K[1] * om;
    return r;
  }
  function durRota(a, b) {
    const pa = ll(...CIDADES[a], 1), pb = ll(...CIDADES[b], 1);
    const om0 = Math.acos(Math.min(1, Math.max(-1, pa.dot(pb))));
    return DUR_K[0] + DUR_K[1] * (LONGOS.has(a + '>' + b) ? Math.PI * 2 - om0 : om0);
  }
  function no(c) {
    if (nosCon[c]) return nosCon[c];
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texNo, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.position.copy(ll(...CIDADES[c], RAIO * 1.006)); sp.scale.set(0.05, 0.05, 1); sp.renderOrder = 4; giro.add(sp);
    return (nosCon[c] = { sp, chega: -Infinity });
  }
  function lancar(a, b, seg) {
    const r = ROTA[a + '>' + b]; if (!r) return;
    geometriaRota(r);
    const u = { uCresce: { value: 0 }, uApaga: { value: 0 }, uAlfa: { value: 0 }, uCor: { value: NEON } };
    const meshes = r.geo.map((g, h) => {
      const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: Object.assign({}, u, { uHalo: { value: h } }), vertexShader: ARCO_VS, fragmentShader: CON_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      mesh.renderOrder = 3; giro.add(mesh); return mesh;
    });
    no(a); no(b);
    conectores.push({ chave: a + '>' + b, origem: a, destino: b, inicio: seg, dur: r.dur, meshes, chegou: false });
  }
  const embaralhar = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  // um país foi alcançado: dispara o seu leque
  function disparaPais(c, seg, veioDe) {
    const n = nosCon[c] || no(c); n.chega = seg;
    let alvos;
    if (!jaDisparou.has(c) && LEQUE[c]) {
      jaDisparou.add(c);
      alvos = LEQUE[c].map(d => d.replace('L:', ''));
    } else {
      const voando = conectores.filter(k => !k.chegou);
      const emVoo = new Set(voando.map(k => k.chave));
      const livres = [...(VIZINHOS[c] || [])].filter(b => !emVoo.has(c + '>' + b));
      if (!livres.length) return;
      // teia cheia: o país só repassa se houver poucas pernas no ar (assim ela nunca morre nem vira emaranhado)
      const vaga = MAX_ATIVAS - conectores.length;
      const quer = 2 + (Math.random() < 0.45 ? 1 : 0);
      const qtd = Math.min(quer, Math.max(vaga, voando.length < MIN_EM_VOO ? 1 : 0));
      if (qtd <= 0) return;
      alvos = [];
      if (c !== 'SP' && livres.includes('SP') && Math.random() < CHANCE_BRASIL) alvos.push('SP');   // o Brasil também recebe
      const resto = embaralhar(livres.filter(b => b !== 'SP' && b !== veioDe));
      const reserva = livres.filter(b => b === veioDe && b !== 'SP');
      [...resto, ...reserva].forEach(b => { if (alvos.length < qtd) alvos.push(b); });
    }
    alvos.forEach(b => lancar(c, b, seg));
  }
  function montarConectores() {
    texNo = texturaPonto('rgba(150,230,255,1)', 'rgba(40,160,255,0)');
    prepararGrafo();
    Object.keys(VIZINHOS).forEach(no);
    montarRoteiro();
    montarLinhaSol();
  }
  // ---------- a linha que vem do sol ----------
  // uma única linha sai do sol e bate no Brasil; é nesse instante que o Brasil dispara o seu leque.
  // Ela vive no espaço da cena (o sol não gira com o globo), então a curva é refeita a cada quadro
  // enquanto está visível, sempre presa a São Paulo onde quer que o globo esteja.
  const SOL_INI = 0.65, SOL_DUR = 2.5, SOL_BATE = SOL_INI + SOL_DUR, SOL_FICA = 3.5, SOL_SOME = 1.4;
  let linhaSol = null;
  const _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), _s3 = new THREE.Vector3();
  function montarLinhaSol() {
    const u = { uCresce: { value: 0 }, uApaga: { value: 0 }, uAlfa: { value: 0 }, uHalo: { value: 0 }, uCor: { value: NEON } };
    const meshes = [[0.0045, 0]].map(([r, h]) => {
      const m = new THREE.Mesh(new THREE.BufferGeometry(),
        new THREE.ShaderMaterial({ uniforms: Object.assign({}, u, { uHalo: { value: h } }), vertexShader: ARCO_VS, fragmentShader: CON_FS, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
      m.renderOrder = 4; m.frustumCulled = false; m.userData.r = r; m.visible = false; scene.add(m); return m;
    });
    linhaSol = { meshes, sp: ll(...CIDADES.SP, RAIO * 1.004) };
  }
  function atualizarLinhaSol(ct, apaga) {
    if (!linhaSol) return;
    const fimSol = SOL_BATE + SOL_FICA;
    const vis = false;   // a linha que saía do sol foi retirada: quem chega ao Brasil agora é o conector da tela de abertura (SOL_BATE)
    linhaSol.meshes.forEach(m => { m.visible = vis; });
    if (!vis) return;
    giro.updateMatrixWorld();
    const a = _s1.copy(solNucleo.position);                       // o sol (mundo)
    const b = giro.localToWorld(_s2.copy(linhaSol.sp));           // São Paulo (mundo)
    // ponto de controle: acima do meio do caminho, para a linha descer em curva sobre o globo
    const c = _s3.copy(a).add(b).multiplyScalar(0.5);
    c.setLength(Math.max(c.length(), RAIO) * 1.22);
    const curva = new THREE.CatmullRomCurve3(new THREE.QuadraticBezierCurve3(a, c, b).getPoints(40));
    const p = Math.min(1, (ct - SOL_INI) / SOL_DUR);
    const alfa = (ct < fimSol ? 1 : Math.max(0, 1 - (ct - fimSol) / SOL_SOME)) * apaga;
    linhaSol.meshes.forEach(m => {
      m.geometry.dispose();
      m.geometry = new THREE.TubeGeometry(curva, 80, m.userData.r, 8, false);
      m.material.uniforms.uCresce.value = suave(p);
      m.material.uniforms.uAlfa.value = alfa;
    });
  }
  // ---------- o giro acompanha os conectores ----------
  // Na abertura o globo acompanha a primeira onda: o Brasil à esquerda enquanto a linha do sol chega,
  // depois gira junto com as pernas rumo à Europa / Arábia e segue o leque da Arábia (Índia, Egito, Ásia).
  // Quando esse leque chega, o globo já entra direto no loop, girando sem parar.
  const LNG_INICIO = CENTRO_LNG;
  let roteiro = null, FIM_GIRO = 12;
  function montarRoteiro() {
    const tRUH = SOL_BATE + durRota('SP', 'RUH');
    const fimRUH = tRUH + Math.max(...LEQUE.RUH.filter(d => d !== 'SP').map(d => durRota('RUH', d.replace('L:', ''))));
    FIM_GIRO = fimRUH;
    roteiro = [[0, LNG_INICIO], [SOL_BATE + 0.2, LNG_INICIO], [tRUH, 22], [fimRUH, 52]];
  }
  function seguirConectores(ct) {
    if (!roteiro) return LNG_INICIO;
    for (let k = 1; k < roteiro.length; k++) {
      const [t0, a] = roteiro[k - 1], [t1, b] = roteiro[k];
      if (ct <= t1) { const e = suave(Math.max(0, Math.min(1, (ct - t0) / (t1 - t0 || 1)))); return a + (b - a) * e; }
    }
    return roteiro[roteiro.length - 1][1];
  }
  let cicloAtual = 0, velLoop = 0;
  const inicioLoop = () => 0;        // sem vaivém: o globo gira em loop (esquerda → direita) desde o começo
  function atualizarConectores(seg) {
    if (!linhaSol) return;
    cicloAtual = seg;
    // abertura: a linha do sol bate no Brasil e o Brasil inteiro (e o litoral) dispara junto
    if (!aberturaFeita && seg >= SOL_BATE) {
      aberturaFeita = true;
      ['SP', 'FOR', 'REC', 'RJ'].forEach(c => disparaPais(c, SOL_BATE, null));
    }
    atualizarLinhaSol(seg, 1);
    // pernas que chegaram disparam o leque do destino; as que terminaram de apagar saem da cena
    for (let i = 0; i < conectores.length; i++) {
      const c = conectores[i];
      if (!c.chegou && seg >= c.inicio + c.dur) { c.chegou = true; disparaPais(c.destino, c.inicio + c.dur, c.origem); }
    }
    for (let i = conectores.length - 1; i >= 0; i--) {
      const c = conectores[i];
      const p = (seg - c.inicio) / c.dur;
      const cresce = p <= 0 ? 0 : p >= 1 ? 1 : suave(p);
      const q = (seg - c.inicio - c.dur - LINHA_FICA) / (c.dur * LINHA_SOME);   // apagando: a cauda corre atrás da ponta
      if (q >= 1) { c.meshes.forEach(ms => { giro.remove(ms); ms.material.dispose(); }); conectores.splice(i, 1); continue; }
      const apagou = q <= 0 ? 0 : suave(q);
      c.meshes.forEach(ms => { const un = ms.material.uniforms; un.uCresce.value = cresce; un.uApaga.value = apagou; un.uAlfa.value = cresce > 0 ? 1 : 0; });
    }
    // cada país acende quando é alcançado, com um clarão no instante em que dispara o seu leque
    Object.values(nosCon).forEach(n => {
      const dt = seg - n.chega;
      const aceso = dt < 0 ? 0 : dt < 5 ? 1 : Math.max(0, 1 - (dt - 5) / 1.5);
      const clarao = dt >= 0 && dt < 1.1 ? Math.pow(1 - dt / 1.1, 2) : 0;
      const w = giro.localToWorld(_w.copy(n.sp.position)), nn = _n2.copy(w).normalize();
      const frente = Math.max(0, Math.min(1, nn.dot(_v2.copy(camera.position).sub(w).normalize()) * 4));
      const k = 0.05 + 0.11 * clarao;
      n.sp.scale.set(k, k, 1);
      n.sp.material.opacity = Math.min(1, 0.85 * aceso + 0.4 * clarao) * frente;
    });
  }
  // os leques das cidades (efeito "explosão") ficam desligados: a teia de conectores ocupa esse papel
  const LEQUES = false;

  function disparar(cod, seg) {
    if (!LEQUES) return;
    const h = hubs[cod];
    if (!h || seg - h.ultimo < (modoAbertura ? 5 : ESPERA_HUB)) return;
    h.ultimo = seg;
    h.arcos.forEach(a => { a.inicio = seg + a.atraso; a.chegou = false; });
  }

  // posição atual (no mundo) de uma cidade, já com o giro da Terra
  function posMundo(cod, raio) {
    return giro.localToWorld(ll(...CIDADES[cod], raio));
  }

  // durante a vinheta a câmera está colada na Terra: "visível" = de frente para a câmera e dentro da tela
  const _p = new THREE.Vector3(), _n = new THREE.Vector3();
  function naTela(cod, margem) {
    _p.copy(posMundo(cod, RAIO)); _n.copy(_p).normalize();
    if (_n.dot(camera.position.clone().sub(_p)) <= 0.02) return 0;
    _p.project(camera);
    const m = margem || 0.92;
    if (_p.z > 1 || Math.abs(_p.x) > m || Math.abs(_p.y) > m) return 0;
    return 1 - 0.5 * Math.max(Math.abs(_p.x), Math.abs(_p.y));   // mais perto do centro = mais peso
  }
  // ponto de onde os raios saem: onde o sol aparece para a câmera (na borda da Terra, quando ele está atrás dela)
  function pontoSol(v) {
    const C = camera.position, d = _v2.copy(solNucleo.position).sub(C).normalize();
    v.copy(C).addScaledVector(d, -C.dot(d));          // ponto da linha câmera→sol mais perto do centro da Terra
    if (v.length() < RAIO * 1.04) v.setLength(RAIO * 1.04);
    return v;
  }
  function lancarRaioSol(seg) {
    const livre = raiosSol.find(r => !r.ativo);
    if (!livre) return;
    // cidades-centro visíveis (de frente para a câmera); prefere as que ainda não explodiram
    const vis = Object.keys(hubs).filter(c => modoAbertura ? naTela(c) > 0 : posMundo(c, 1).normalize().z > 0.12);
    if (!vis.length) return;
    const frescas = vis.filter(c => seg - hubs[c].ultimo >= (modoAbertura ? 5 : ESPERA_HUB));
    const lista = frescas.length ? frescas : vis;
    // prefere as cidades mais de frente (onde o investidor está olhando)
    const pesos = lista.map(c => modoAbertura ? naTela(c) + 0.2 : Math.pow(Math.max(0.05, posMundo(c, 1).normalize().z), 2));
    let sorteio = Math.random() * pesos.reduce((s, p) => s + p, 0), cod = lista[0];
    for (let i = 0; i < lista.length; i++) { sorteio -= pesos[i]; if (sorteio <= 0) { cod = lista[i]; break; } }
    const A = pontoSol(new THREE.Vector3());   // sai exatamente de onde o sol aparece na tela
    const B = posMundo(cod, RAIO * 1.005);
    const om = A.clone().normalize().angleTo(B.clone().normalize());
    Object.assign(livre, { ativo: true, cod, inicio: seg, dur: 1.7 + om * 1.0, chegou: false });
    livre.u.uA.value.copy(A);
    livre.u.uAlt.value = 0.18 + Math.random() * 0.3;
    livre.u.uTracos.value = 14 + om * 14;
  }

  const _w = new THREE.Vector3(), _n2 = new THREE.Vector3(), _v2 = new THREE.Vector3();
  function atualizarArcos(seg) {
    giro.updateMatrixWorld();
    // novos raios saindo do foco de luz, sem parar
    if (seg >= proximoRaio) { lancarRaioSol(seg); proximoRaio = seg + (modoAbertura ? 0.22 + Math.random() * 0.25 : 0.55 + Math.random() * 0.7); }
    raiosSol.forEach(r => {
      if (!r.ativo) return;
      const d = seg - r.inicio, p = d / r.dur;
      r.u.uB.value.copy(posMundo(r.cod, RAIO * 1.005));   // acompanha a cidade enquanto a Terra gira
      pontoSol(r.u.uA.value);                              // e continua saindo do sol mesmo com a câmera se mexendo
      r.u.uCresce.value = p >= 1 ? 1 : suave(Math.max(0, p));
      r.u.uFluxo.value = seg * 1.2;
      const desde = d - r.dur;
      r.u.uAlfa.value = desde < 3 ? 1 : Math.max(0, 1 - (desde - 3) / 1.5);
      if (p >= 1 && !r.chegou) { r.chegou = true; disparar(r.cod, seg); }
      if (desde > 4.5) { r.ativo = false; r.u.uAlfa.value = 0; }
    });
    // leques das cidades
    arcos.forEach(a => {
      a.mat.uniforms.uFluxo.value = seg * 1.4;
      const d = seg - a.inicio, p = d / a.dur;
      const desde = d - a.dur;
      if (p <= 0 || desde > VIDA + SOME) { a.mat.uniforms.uAlfa.value = 0; a.chegada.material.opacity = 0; return; }
      const alfa = desde < VIDA ? 1 : Math.max(0, 1 - (desde - VIDA) / SOME);
      a.mat.uniforms.uCresce.value = p >= 1 ? 1 : suave(p);
      a.mat.uniforms.uAlfa.value = alfa;
      if (p >= 1) {
        if (!a.chegou) { a.chegou = true; if (a.dest) disparar(a.dest, seg); }
        const r = Math.min(1, desde / 0.5);
        const s = 0.012 + 0.02 * r + (desde < 0.8 ? Math.sin(desde / 0.8 * Math.PI) * 0.03 : 0);
        a.chegada.scale.set(s, s, s);
        a.chegada.material.opacity = 0.85 * alfa * (intro ? (intro.vel || 0) : 1);   // sem círculos no close da vinheta
      } else a.chegada.material.opacity = 0;
    });
    // clarão da cidade ao explodir, depois brilho aceso enquanto o leque vive
    // na vinheta a câmera está mais perto: brilhos menores para não virarem manchas
    const fe = intro ? 0.35 + 0.65 * (intro.vel || 0) : 1;
    clarões.forEach(h => {
      const d = seg - h.ultimo;
      if (d < 0 || d > 14) { h.sp.material.opacity = 0; return; }
      // some suavemente quando a cidade vai para trás da Terra (sem corte reto no brilho)
      const w = giro.localToWorld(_w.copy(h.sp.position)), n = _n2.copy(w).normalize();
      const frente = Math.max(0, Math.min(1, n.dot(_v2.copy(camera.position).sub(w).normalize()) * 4));
      if (d > 1.6) {
        const resto = d < 11 ? 1 : Math.max(0, 1 - (d - 11) / 2.5);
        h.sp.material.opacity = 0.42 * resto * frente; h.sp.scale.set(0.2 * fe, 0.2 * fe, 1); return;
      }
      const sobe = suave(Math.min(1, d / 0.5)), desce = 1 - suave(Math.min(1, Math.max(0, (d - 0.5) / 1.6)));
      h.sp.material.opacity = (0.42 + (sobe * desce) * 0.4) * frente;
      const s = Math.max(0.2, 0.14 + 0.28 * Math.min(1, d / 1.2)) * fe;
      h.sp.scale.set(s, s, 1);
    });
  }

  // ---------- polos ----------
  function montarPolos() {
    const tex = texturaPonto('rgba(200,235,255,.95)', 'rgba(120,190,255,0)');
    const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#bfe6ff'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.stroke(); return new THREE.CanvasTexture(c); })();
    Object.entries(POLOS).forEach(([regiao, cod], i) => {
      const p = ll(...CIDADES[cod], RAIO * 1.004);
      const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0xd8f0ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      brilho.position.copy(p); brilho.scale.set(0.16, 0.16, 1); giro.add(brilho);
      const pulso = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      pulso.position.copy(p); pulso.lookAt(p.clone().multiplyScalar(2)); giro.add(pulso);
      aneisPolo.push({ pulso, fase: i / 4 });
      const alvo = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      alvo.position.copy(p); alvo.userData = { regiao }; giro.add(alvo); alvosPolo.push(alvo);
    });
  }

  // ---------- imóveis ----------
  const texPino = () => texturaPonto('rgba(255,214,140,.95)', 'rgba(255,170,60,0)');
  let _texPino;
  GloboWG.definirImoveis = function (lista) {
    pinos.forEach(p => { giro.remove(p.grupo); });
    pinos = [];
    if (!giro) return;
    _texPino = _texPino || texPino();
    lista.forEach(im => {
      const grupo = new THREE.Group();
      // sem haste nem ponto visível: só a área de clique invisível sobre a cidade do imóvel
      const alvo = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      alvo.position.copy(ll(im.lat, im.lng, RAIO * 1.01)); alvo.userData = { imovel: im };
      const ponto = { scale: { set() {} } };
      grupo.add(alvo);
      giro.add(grupo);
      pinos.push({ grupo, ponto, alvo, im });
    });
  };

  // ---------- anel ----------
  let anelTex, anelCanvas, anelFaixa, faixasRotulo = [];
  const REGIOES_ANEL = ['brasil', 'eua', 'arabia', 'india', 'europa', 'japao'];   // mesma ordem dos rótulos
  GloboWG.definirRotulos = function (rotulos) {
    if (!anelCanvas) return;
    const g = anelCanvas.getContext('2d'), W = anelCanvas.width, H = anelCanvas.height;
    g.clearRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, 'rgba(6,12,24,.78)'); gr.addColorStop(.5, 'rgba(6,12,24,.52)'); gr.addColorStop(1, 'rgba(6,12,24,.78)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // filetes internos
    g.fillStyle = 'rgba(232,190,110,.45)'; g.fillRect(0, 14, W, 2); g.fillRect(0, H - 16, W, 2);
    const fonte = 'px "JetBrains Mono", Menlo, monospace';
    g.font = '500 ' + Math.round(H * 0.36) + fonte; g.textBaseline = 'middle';
    const espac = H * 0.11, gap = H * 1.1;
    const larg = r => /[\u0600-\u06FF]/.test(r) ? g.measureText(r).width : r.split('').reduce((w, ch) => w + g.measureText(ch).width + espac, -espac);
    const bloco = rotulos.reduce((w, r) => w + larg(r) + gap, 0);
    const rep = Math.max(1, Math.floor(W / bloco));
    const sobra = (W - bloco * rep) / (rotulos.length * rep);
    let x = sobra / 2;
    faixasRotulo = [];
    for (let k = 0; k < rotulos.length * rep; k++) {
      const r = rotulos[k % rotulos.length];
      g.fillStyle = 'rgba(232,190,110,.95)'; g.beginPath(); g.arc(x + gap * 0.3, H / 2, H * 0.05, 0, Math.PI * 2); g.fill();
      let cx = x + gap * 0.62;
      g.fillStyle = 'rgba(236,242,250,.92)';
      if (/[\u0600-\u06FF]/.test(r)) g.fillText(r, cx, H / 2 + 2);
      else for (const ch of r) { g.fillText(ch, cx, H / 2 + 2); cx += g.measureText(ch).width + espac; }
      // área clicável de cada nome (em coordenada u da textura, 0..1)
      faixasRotulo.push({ u0: x / W, u1: (x + larg(r) + gap) / W, regiao: REGIOES_ANEL[k % rotulos.length] });
      x += larg(r) + gap + sobra;
    }
    anelTex.needsUpdate = true;
  };

  function montarAnel() {
    anel = new THREE.Group();
    anel.rotation.order = 'ZXY';   // gira só em torno do próprio eixo: a faixa não muda de posição
    anel.rotation.x = ANEL_X; anel.rotation.z = ANEL_Z;   // faixa descendo da esquerda para a direita, por cima do globo
    scene.add(anel);
    anelCanvas = document.createElement('canvas'); anelCanvas.width = 8192; anelCanvas.height = 170;
    anelTex = new THREE.CanvasTexture(anelCanvas);
    anelTex.wrapS = THREE.RepeatWrapping;
    anelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const faixa = new THREE.CylinderGeometry(RAIO_ANEL, RAIO_ANEL, ALTURA_ANEL, 256, 1, true);
    anelFaixa = new THREE.Mesh(faixa, new THREE.MeshBasicMaterial({ map: anelTex, transparent: true, side: THREE.FrontSide, depthWrite: false }));
    anel.add(anelFaixa);
    anel.add(new THREE.Mesh(faixa, new THREE.MeshBasicMaterial({ color: 0x050b16, transparent: true, opacity: 0.55, side: THREE.BackSide, depthWrite: false })));
    [ALTURA_ANEL / 2, -ALTURA_ANEL / 2].forEach(y => {
      const borda = new THREE.Mesh(new THREE.TorusGeometry(RAIO_ANEL, 0.011, 6, 320), new THREE.MeshBasicMaterial({ color: 0xe8b866, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
      borda.rotation.x = Math.PI / 2; borda.position.y = y; anel.add(borda);
    });
  }

  // ---------- sol nascendo atrás da borda ----------
  function texturaRaios() {
    const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'); g.translate(S / 2, S / 2); g.globalCompositeOperation = 'lighter';
    let sem = 11; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 520; i++) {
      const ang = rnd() * Math.PI * 2, comp = S * (0.10 + Math.pow(rnd(), 1.6) * 0.40), larg = 0.5 + rnd() * 0.8;
      const gr = g.createLinearGradient(0, 0, Math.cos(ang) * comp, Math.sin(ang) * comp);
      const a = 0.08 + rnd() * 0.30;
      gr.addColorStop(0, `rgba(210,230,255,${a})`); gr.addColorStop(0.5, `rgba(140,190,255,${a * 0.45})`); gr.addColorStop(1, 'rgba(120,170,255,0)');
      g.strokeStyle = gr; g.lineWidth = larg; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ang) * comp, Math.sin(ang) * comp); g.stroke();
    }
    return new THREE.CanvasTexture(c);
  }
  function texturaBrilho(paradas) {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'), gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    paradas.forEach(([p, cor]) => gr.addColorStop(p, cor));
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    return new THREE.CanvasTexture(c);
  }
  function montarSol() {
    const dir = new THREE.Vector2(SOL.x, SOL.y).normalize();
    const pos = new THREE.Vector3(dir.x * RAIO * 1.02, dir.y * RAIO * 1.02 + 0.12, -0.35);
    const mk = (tex, esc, op, depthTest) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, depthTest, blending: THREE.AdditiveBlending }));
      sp.position.copy(pos); sp.scale.set(esc, esc, 1); sp.renderOrder = 5; scene.add(sp); return sp;
    };
    const texR = texturaRaios();
    solRaios = mk(texR, 6.8, 0.9, true);
    const sobre = mk(texR, 6.8, 0.05, false); sobre.renderOrder = 6; solRaios.userData.sobre = sobre;
    solVeu = mk(texturaBrilho([[0, 'rgba(200,225,255,.55)'], [0.25, 'rgba(120,175,255,.20)'], [1, 'rgba(60,110,255,0)']]), 1.9, 0.5, false);
    solNucleo = mk(texturaBrilho([[0, 'rgba(255,255,255,1)'], [0.14, 'rgba(240,248,255,.95)'], [0.38, 'rgba(170,210,255,.40)'], [1, 'rgba(120,170,255,0)']]), 0.75, 1, false);
  }

  // ---------- cena ----------
  GloboWG.iniciar = function (cv, opts) {
    canvas = cv; palco = cv.parentElement; opcoes = opts || {};
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) { return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

    mundo = new THREE.Group(); mundo.rotation.order = 'ZXY'; mundo.rotation.x = INCL_BASE; mundo.rotation.z = EIXO_Z; scene.add(mundo);
    giro = new THREE.Group(); giro.rotation.y = rotacaoPara(CENTRO_LNG); mundo.add(giro);

    let faltam = 2;
    const carregou = () => { if (--faltam === 0) { palco.classList.add('pronto'); opcoes.aoPronto && opcoes.aoPronto(); } };
    const loader = new THREE.TextureLoader();
    const texDia = loader.load(opcoes.texturaDia, carregou), texDados = loader.load(opcoes.texturaDados, carregou);
    [texDia, texDados].forEach(tx => { tx.anisotropy = renderer.capabilities.getMaxAnisotropy(); });
    texDados.wrapS = THREE.RepeatWrapping;
    terra = new THREE.Mesh(new THREE.SphereGeometry(RAIO, 128, 128), new THREE.ShaderMaterial({
      uniforms: { dia: { value: texDia }, dados: { value: texDados }, uSol: { value: SOL }, uTempo: { value: 0 } },
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vNW;
        void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vNW = normalize(mat3(modelMatrix) * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D dia; uniform sampler2D dados; uniform vec3 uSol; uniform float uTempo;
        varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying vec3 vNW;
        void main(){
          vec3 cor = texture2D(dia, vUv).rgb;
          vec3 d = texture2D(dados, vUv).rgb;
          float nuvem = texture2D(dados, vUv + vec2(uTempo * 0.0016, 0.0)).g;
          float luzes = d.r, agua = d.b;
          float mu = dot(vNW, uSol);
          float diaF = smoothstep(-0.18, 0.32, mu);
          float f = clamp(dot(vN, vV), 0.0, 1.0);
          // lado iluminado
          vec3 c = cor * (0.35 + 1.6 * max(mu, 0.0));
          c = mix(c, vec3(0.95, 0.97, 1.0) * (0.35 + 1.1 * max(mu, 0.0)), nuvem * 0.85);
          vec3 h = normalize(uSol + vV);
          c += vec3(0.75, 0.85, 1.0) * pow(max(dot(vNW, normalize(uSol + vec3(0.0,0.0,1.0))), 0.0), 60.0) * agua * 0.6 * diaF;
          // lado noturno: azul profundo + nuvens azuladas + luzes das cidades
          vec3 n = cor * vec3(0.10, 0.09, 0.26) + vec3(0.022, 0.014, 0.058);
          n += smoothstep(0.08, 0.7, nuvem) * vec3(0.24, 0.22, 0.46) * 0.6;
          // luzes das cidades como brasa: vermelho-laranja no halo, amarelo-branco no miolo, cintilando
          vec2 cel = floor(vUv * vec2(900.0, 450.0));
          float semente = fract(sin(dot(cel, vec2(12.9898, 78.233))) * 43758.5453);
          float cintila = 0.78 + 0.22 * sin(uTempo * (1.5 + semente * 2.5) + semente * 6.2832);
          vec3 brasa = mix(vec3(0.85, 0.22, 0.03), vec3(1.0, 0.55, 0.12), smoothstep(0.05, 0.45, luzes));
          brasa = mix(brasa, vec3(1.0, 0.86, 0.55), smoothstep(0.55, 0.95, luzes));
          vec3 cidade = brasa * (luzes * 2.0 + pow(luzes, 2.2) * 2.4) * cintila;
          n += cidade * (1.0 - nuvem * 0.55);
          c = mix(n, c, diaF);
          // borda azul (atmosfera vista de lado), mais forte do lado do sol
          float borda = pow(1.0 - f, 2.6);
          float ladoSol = 0.35 + 1.4 * smoothstep(-0.4, 0.6, mu);
          c += vec3(0.30, 0.58, 1.0) * borda * 0.9 * ladoSol;
          c += vec3(0.55, 0.75, 1.0) * pow(1.0 - f, 1.4) * smoothstep(0.1, 0.9, mu) * 0.55;
          gl_FragColor = vec4(c, 1.0); }`
    }));
    giro.add(terra);

    const atmo = new THREE.Mesh(new THREE.SphereGeometry(RAIO * 1.12, 96, 96), new THREE.ShaderMaterial({
      uniforms: { uSol: { value: SOL } },
      vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vNW; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vNW = normalize(mat3(modelMatrix) * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uSol; varying vec3 vN; varying vec3 vV; varying vec3 vNW; void main(){ float f = dot(vN, vV);
        float a = pow(clamp(0.62 + f, 0.0, 1.0), 5.0);
        float ladoSol = 0.35 + 1.6 * smoothstep(-0.5, 0.7, dot(vNW, uSol));
        vec3 c = mix(vec3(0.15, 0.50, 1.0), vec3(0.50, 0.88, 1.0), smoothstep(0.3, 1.2, ladoSol)) * a * ladoSol * 1.15;
        gl_FragColor = vec4(c, a); }`,
      side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
    }));
    mundo.add(atmo);

    montarSol();

    // estrelas discretas
    const est = [];
    for (let i = 0; i < 1600; i++) {
      const v = new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(30 + Math.random() * 10);
      if (v.z < -4) est.push(v.x, v.y, v.z);
    }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(est, 3));
    scene.add(new THREE.Points(ge, new THREE.PointsMaterial({ color: 0xd4def4, size: 0.06, transparent: true, opacity: 0.7, depthWrite: false })));

    montarArcos();
    montarConectores();
    montarPolos();
    montarAnel();
    GloboWG.definirRotulos(opcoes.rotulos || ['BRASIL', 'ESTADOS UNIDOS', 'EUROPA', 'ARÁBIA SAUDITA / DUBAI', 'JAPÃO']);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => GloboWG.definirRotulos(GloboWG._rotulos || opcoes.rotulos || ['BRASIL', 'ESTADOS UNIDOS', 'EUROPA', 'ARÁBIA SAUDITA / DUBAI', 'JAPÃO']));

    ligarInteracao();
    new ResizeObserver(ajustar).observe(palco); ajustar();
    new IntersectionObserver(e => { visivel = e[0].isIntersecting; }).observe(palco);
    ultimo = performance.now();
    requestAnimationFrame(quadro);
    return true;
  };
  const _defRot = GloboWG.definirRotulos;
  GloboWG.definirRotulos = function (r) { GloboWG._rotulos = r; _defRot(r); };

  function ajustar() {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = 30;
    const meiaAlt = Math.tan(camera.fov * Math.PI / 360);
    const precisaL = (RAIO_ANEL * 1.04) / (meiaAlt * camera.aspect);
    const precisaA = (RAIO * 1.32) / meiaAlt;
    const dist = Math.max(precisaL, precisaA);
    camDist = dist;
    if (!intro && !fatorMerg) { camera.position.set(0, 0.3, dist); camera.lookAt(0, 0, 0); }
    camera.updateProjectionMatrix();
  }

  // ---------- abertura cinematográfica (estilo vinheta) ----------
  // A câmera começa rente ao horizonte da Terra, com o sol nascendo; vai se afastando,
  // o anel dourado chega voando e se fecha em volta do globo; no fim chama aoFim().
  const MIX_SOL = 0.5, CAM_INI = new THREE.Vector3(0.5, 0.75, RAIO * 2.05);
  const _ini = new THREE.Vector3(), _fim = new THREE.Vector3(), _alvo = new THREE.Vector3();
  GloboWG.abertura = function (op) {
    intro = { t0: t, dur: (op && op.dur) || 7, aoFim: op && op.aoFim, aoEncaixar: op && op.aoEncaixar, encaixou: false };
    anel.visible = false;
    // os raios começam junto com a vinheta: o Brasil já acende e o sol dispara vários raios seguidos
    modoAbertura = true; proximoRaio = t;
    enquadrarAbertura();
    // todas as cidades-centro que aparecem na tela já começam a explodir, uma atrás da outra
    const naFrente = Object.keys(hubs).map(c => [c, naTela(c)]).filter(v => v[1] > 0).sort((a, b) => b[1] - a[1]);
    naFrente.forEach((v, i) => disparar(v[0], t + 0.2 + i * 0.7));
    if (!naFrente.length) disparar('SP', t);
    // durante a abertura o sol fica atrás do horizonte (a Terra encobre o brilho)
    [solNucleo, solVeu].forEach(s => { s.material.depthTest = true; s.material.needsUpdate = true; });
  };
  // começo da vinheta: olha mais para a superfície (lado da noite, cidades acesas) com o sol nascendo no canto
  function alvoInicial(v) {
    return v.copy(solNucleo.position).multiplyScalar(MIX_SOL);
  }
  // gira a Terra para que, já no primeiro quadro, os países dos botões estejam na tela (e não o oceano)
  function enquadrarAbertura() {
    _ini.copy(CAM_INI);
    camera.position.copy(_ini);
    camera.lookAt(alvoInicial(_alvo));
    camera.updateMatrixWorld(); camera.projectionMatrix && camera.updateProjectionMatrix();
    mundo.rotation.x = INCL_BASE; rotAlvo = inclAlvo = null;
    const peso = c => (['SP','RJ','BSB','BH','POA','FLN','SSA','REC','FOR','MAO','PMW'].includes(c) ? 1.6 : 1);
    // só as cidades dos botões (centros e destinos da rede); centros valem mais
    const cods = [...new Set(Object.keys(EXPLOSOES).concat(...Object.values(EXPLOSOES).map(x => x.alvos)))];
    const pesoBase = peso;
    const peso2 = c => pesoBase(c) * (EXPLOSOES[c] ? 3 : 1);
    let melhor = { s: -1, y: 0 };
    for (let j = 0; j <= 18; j++) for (let i = 0; i < 180; i++) {
      mundo.rotation.x = -1.0 + j * 0.1;
      giro.rotation.y = i / 180 * Math.PI * 2; mundo.updateMatrixWorld(true);
      let s = 0; cods.forEach(c => { const v = naTela(c, 0.75); if (v > 0) s += peso2(c) * (0.5 + v); });
      if (s > melhor.s) melhor = { s, y: giro.rotation.y, x: mundo.rotation.x };
    }
    giro.rotation.y = melhor.y; mundo.rotation.x = melhor.x; mundo.updateMatrixWorld(true);
    intro.xIni = melhor.x;
  }
  // posição (px da janela) de uma cidade na tela; null se estiver atrás da Terra. Usado pela tela de abertura.
  GloboWG.posTela = function (cod) {
    try {
      const c = CIDADES[cod || 'SP']; if (!c || !canvas) return null;
      giro.updateMatrixWorld(); camera.updateMatrixWorld();
      const p = giro.localToWorld(ll(...c, RAIO * 1.004)), n = p.clone().normalize();
      if (n.dot(camera.position.clone().sub(p)) <= 0) return null;
      p.project(camera);
      const r = canvas.getBoundingClientRect();
      return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height };
    } catch (e) { return null; }
  };
  GloboWG.liberar = function () { segurado = false; };
  GloboWG.pularAbertura = function () { if (intro) intro.t0 = Math.min(intro.t0, t - intro.dur * 0.985); };
  GloboWG.acompanharTamanho = function (v) { acompanharTamanho = v; if (!v) ajustar(); };
  function passoAbertura(dt) {
    const u = Math.min(1, (t - intro.t0) / intro.dur);
    // câmera: do horizonte até a posição normal
    const pe = Math.min(1, Math.max(0, (u - 0.03) / 0.8));
    const e = 0.5 - 0.5 * Math.cos(Math.PI * pe);      // aproximação bem suave (seno)
    _ini.copy(CAM_INI); _fim.set(0, 0.3, camDist);
    intro.vel = e;
    if (intro.xIni !== undefined) mundo.rotation.x = intro.xIni + (INCL_BASE - intro.xIni) * e;   // volta para a inclinação normal junto com a câmera
    camera.position.lerpVectors(_ini, _fim, e);
    // começa olhando para o sol nascendo atrás do horizonte e termina olhando o centro do globo
    alvoInicial(_alvo).multiplyScalar(1 - e);
    camera.lookAt(_alvo);
    // anel: chega de perto da câmera, girando, e se fecha em volta do globo
    const ua = Math.min(1, Math.max(0, (u - 0.34) / 0.62)), ea = 1 - Math.pow(1 - ua, 4);
    anel.visible = ua > 0;
    const s = 1 + 3.4 * (1 - ea);
    anel.scale.set(s, s, s);
    anel.rotation.x = ANEL_X + 1.15 * (1 - ea);
    anel.rotation.z = ANEL_Z - 0.55 * (1 - ea);
    anel.rotation.y -= dt * 1.6 * (1 - ea);
    // o encaixe no lugar começa antes do fim, para o movimento não parar
    if (u >= 0.86 && !intro.encaixou) { intro.encaixou = true; if (intro.aoEncaixar) intro.aoEncaixar(); }
    if (u >= 1) {
      anel.scale.set(1, 1, 1); anel.rotation.x = ANEL_X; anel.rotation.z = ANEL_Z; anel.visible = true;
      [solNucleo, solVeu].forEach(s => { s.material.depthTest = false; s.material.needsUpdate = true; });
      const fim = intro.aoFim; intro = null; modoAbertura = false; ajustar();
      if (fim) fim();
    }
  }

  // ---------- foco ----------
  // acha o giro e a inclinação que trazem o ponto para a frente da câmera (considera o eixo inclinado)
  function mirar(lat, lng) {
    const v = ll(lat, lng, 1), Y = new THREE.Vector3(0, 1, 0);
    let melhor = { z: -9, y: 0, x: INCL_BASE };
    const testar = (y, x) => {
      const w = v.clone().applyAxisAngle(Y, y).applyEuler(new THREE.Euler(x, 0, EIXO_Z, 'ZXY'));
      const z = w.z - Math.abs(w.x) * 0.15 - Math.abs(w.y - 0.05) * 0.15;
      if (z > melhor.z) melhor = { z, y, x };
    };
    for (let i = 0; i < 144; i++) for (let j = 0; j <= 12; j++) testar(i / 144 * Math.PI * 2, -0.5 + j * 0.1);
    const y0 = melhor.y, x0 = melhor.x;
    for (let i = -20; i <= 20; i++) for (let j = -5; j <= 5; j++) testar(y0 + i * 0.0022, Math.max(-0.5, Math.min(0.7, x0 + j * 0.02)));
    return melhor;
  }
  function irPara(lat, lng) {
    const m = mirar(lat, lng);
    let alvo = m.y;
    const atual = giro.rotation.y;
    alvo += Math.round((atual - alvo) / (Math.PI * 2)) * Math.PI * 2;
    rotAlvo = { de: atual, para: alvo, t0: t, dur: 1.6 };
    inclAlvo = { de: mundo.rotation.x, para: m.x, t0: t, dur: 1.6 };
    pausaAuto = t + 7;
  }
  GloboWG.focar = (lat, lng) => irPara(lat, lng);

  // ---------- mergulho: globo → mapa ----------
  // gira até o ponto e aproxima a câmera até "entrar" na superfície; aoChegar abre o mapa
  let mergulho = null, fatorMerg = 0;
  GloboWG.mergulhar = function (lat, lng, aoChegar) {
    irPara(lat, lng);
    mergulho = { t0: t + 0.5, dur: 1.6, ida: true, cb: aoChegar };
    pausaAuto = t + 1e6;
  };
  GloboWG.emergir = function () {
    if (fatorMerg <= 0 && !mergulho) { pausaAuto = t + 2; return; }
    mergulho = { t0: t, dur: 1.1, ida: false };
    pausaAuto = t + 3;
  };
  function passoMergulho() {
    if (mergulho) {
      const p = Math.min(1, Math.max(0, (t - mergulho.t0) / mergulho.dur));
      fatorMerg = mergulho.ida ? suave(p) : 1 - suave(p);
      if (mergulho.ida && p >= 0.8 && mergulho.cb) { const cb = mergulho.cb; mergulho.cb = null; cb(); }   // o mapa já começa a aparecer no fim da aproximação
      if (p >= 1) { const cb = mergulho.cb; mergulho = null; if (cb) cb(); }
    }
    if (fatorMerg > 0 || mergulho) {
      const f = fatorMerg;
      camera.position.set(0, 0.3 * (1 - f), camDist + (RAIO * 1.85 - camDist) * f);
      camera.lookAt(0, 0, 0);
      if (!intro) anel.visible = f < 0.3;
    }
  }
  GloboWG.focarRegiao = regiao => { const c = CENTRO_REGIAO[regiao]; if (c) irPara(c[0], c[1]); };
  GloboWG.focarPonto = (lat, lng) => irPara(lat, lng);

  // ---------- interação ----------
  function lerPonteiro(e) {
    const r = canvas.getBoundingClientRect();
    ponteiro.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ponteiro.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    return r;
  }
  function acertar(e) {
    lerPonteiro(e);
    ray.setFromCamera(ponteiro, camera);
    const alvos = [terra].concat(alvosPolo, pinos.map(p => p.alvo), anelFaixa && anel.visible ? [anelFaixa] : []);
    const hits = ray.intersectObjects(alvos, false);
    for (const h of hits) {
      if (h.object === terra) {                 // superfície do globo: qual país está sob o cursor
        if (!opcoes.paisEm) return null;
        const p = giro.worldToLocal(h.point.clone()), r = p.length();
        const lat = 90 - Math.acos(Math.max(-1, Math.min(1, p.y / r))) * 180 / Math.PI;
        let lng = Math.atan2(p.z, -p.x) * 180 / Math.PI - 180;
        if (lng < -180) lng += 360;
        const pais = opcoes.paisEm(lat, lng);
        return pais ? { pais } : null;
      }
      if (h.object === anelFaixa) {             // clicou num nome do anel
        const u = h.uv ? ((h.uv.x % 1) + 1) % 1 : -1;
        const f = faixasRotulo.find(f => u >= f.u0 && u <= f.u1);
        return f ? { regiao: f.regiao, anel: true } : null;
      }
      return h.object.userData;
    }
    return null;
  }
  function ligarInteracao() {
    canvas.addEventListener('pointerdown', e => {
      arrasto = { x: e.clientX, y: e.clientY, mov: 0, ry: giro.rotation.y, rx: mundo.rotation.x, ultX: e.clientX, ultT: performance.now() };
      rotAlvo = inclAlvo = null; velArrasto = 0;
    });
    window.addEventListener('pointermove', e => {
      if (arrasto) {
        const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
        arrasto.mov = Math.max(arrasto.mov, Math.abs(dx) + Math.abs(dy));
        if (arrasto.mov > 4) {
          canvas.classList.add('arrastando');
          if (canvas.setPointerCapture && !arrasto.cap) { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} arrasto.cap = true; }
          const k = 2.6 / canvas.clientWidth * Math.PI;
          giro.rotation.y = arrasto.ry + dx * k;
          if (e.pointerType === 'mouse') mundo.rotation.x = Math.max(-0.5, Math.min(0.8, arrasto.rx + dy * k * 0.6));
          const agora = performance.now();
          velArrasto = (e.clientX - arrasto.ultX) * k / Math.max(1, (agora - arrasto.ultT) / 1000);
          arrasto.ultX = e.clientX; arrasto.ultT = agora;
          pausaAuto = t + 4;
        }
        return;
      }
      if (e.target !== canvas) return;
      const d = acertar(e);
      canvas.style.cursor = d ? 'pointer' : '';
      if (opcoes.aoPassar) { const pr = palco.getBoundingClientRect(); opcoes.aoPassar(d, e.clientX - pr.left, e.clientY - pr.top); }
      if (opcoes.aoPassarImovel) {
        if (d && d.imovel) {
          const r = canvas.getBoundingClientRect(), pr = palco.getBoundingClientRect();
          opcoes.aoPassarImovel(d.imovel, e.clientX - pr.left, e.clientY - pr.top);
        } else opcoes.aoPassarImovel(null);
      }
    });
    window.addEventListener('pointerup', e => {
      if (!arrasto) return;
      const clique = arrasto.mov <= 4;
      arrasto = null; canvas.classList.remove('arrastando');
      if (!clique || e.target !== canvas) return;
      const d = acertar(e);
      if (!d) return;
      if (d.imovel && opcoes.aoClicarImovel) opcoes.aoClicarImovel(d.imovel);
      if (d.regiao && opcoes.aoClicarPolo) opcoes.aoClicarPolo(d.regiao);
      if (d.pais && opcoes.aoClicarPais) opcoes.aoClicarPais(d.pais);
    });
    canvas.addEventListener('pointerleave', () => { opcoes.aoPassarImovel && opcoes.aoPassarImovel(null); opcoes.aoPassar && opcoes.aoPassar(null); });
  }

  // ---------- loop ----------
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    if (!visivel || document.hidden) return;
    const k = reduzir.matches ? 0.3 : 1;
    if (!segurado) t += dt * k;

    if (rotAlvo) {
      const p = Math.min(1, (t - rotAlvo.t0) / rotAlvo.dur), e = suave(p);
      giro.rotation.y = rotAlvo.de + (rotAlvo.para - rotAlvo.de) * e;
      mundo.rotation.x = inclAlvo.de + (inclAlvo.para - inclAlvo.de) * e;
      if (p >= 1) rotAlvo = inclAlvo = null;
    } else if (!arrasto) {
      if (Math.abs(velArrasto) > 0.002) { giro.rotation.y += velArrasto * dt; velArrasto *= Math.pow(0.04, dt); }
      if (t > pausaAuto) {
        // o globo gira junto com os conectores: segue as pontas das linhas em voo, de país em país
        if (cicloAtual >= inicioLoop() && typeof window.__conT !== 'number') {
          // as conexões já apareceram: agora o globo fica girando sem parar, da esquerda para a direita
          velLoop = Math.min(1, velLoop + dt / 1.6);               // retoma rápido, sem tranco
          giro.rotation.y += (Math.PI * 2 / VOLTA_GLOBO) * dt * suave(velLoop);
        } else {
          const alvoY = rotacaoPara(seguirConectores(cicloAtual));
          const dif = Math.atan2(Math.sin(alvoY - giro.rotation.y), Math.cos(alvoY - giro.rotation.y));
          giro.rotation.y += dif * Math.min(1, dt * 1.6);
        }
        if (!intro) mundo.rotation.x += (INCL_BASE - mundo.rotation.x) * Math.min(1, dt * 0.4);
      }
    }
    anel.rotation.y -= (Math.PI * 2 / VOLTA_ANEL) * dt * k;   // sempre da direita para a esquerda

    if (acompanharTamanho) ajustar();
    if (intro) passoAbertura(dt * k);
    passoMergulho();
    atualizarArcos(t);
    atualizarConectores(t);
    terra.material.uniforms.uTempo.value = t;
    solRaios.material.rotation = solRaios.userData.sobre.material.rotation = t * 0.02;
    solRaios.material.opacity = 0.82 + Math.sin(t * 1.3) * 0.05 + Math.sin(t * 3.1) * 0.03;
    const pis = 1 + Math.sin(t * 2.2) * 0.025; solNucleo.scale.set(0.75 * pis, 0.75 * pis, 1);
    aneisPolo.forEach(a => {
      const p = (t / 3 + a.fase) % 1, s = 0.08 + p * 0.22;
      a.pulso.scale.set(s, s, s); a.pulso.material.opacity = 0.75 * (1 - p) * (intro ? (intro.vel || 0) : 1);
    });
    const pul = 0.11 + Math.sin(t * 2.4) * 0.015;
    pinos.forEach(p => p.ponto.scale.set(pul, pul, 1));
    renderer.render(scene, camera);
  }
})();

// =====================================================
// WINVESTOR.GLOBAL — Globo 3D interativo (three.js r128)
// Globo dourado noturno · arcos tracejados de fluxo de capital · anel orbital com rótulos
// · polos e imóveis clicáveis · arrastar para girar · rotação lenta e contínua.
// Uso: GloboWG.iniciar(canvas, { textura, aoClicarImovel, aoClicarPolo, aoPassarImovel, aoPronto })
// =====================================================
(function () {
  const GloboWG = {};
  window.GloboWG = GloboWG;

  const RAIO = 2;
  const RAIO_ANEL = RAIO * 1.38;
  const ALTURA_ANEL = 0.15;
  const VOLTA_GLOBO = 60;   // segundos por volta (esquerda → direita)
  const VOLTA_ANEL = 75;    // segundos por volta (sentido contrário)
  const GELO = new THREE.Color(0.30, 0.70, 1.0);

  const CIDADES = {
    SP: [-23.55, -46.63], RJ: [-22.91, -43.17], BSB: [-15.79, -47.88], FLN: [-27.6, -48.55], FOR: [-3.73, -38.52], PMW: [-10.18, -48.33],
    MIA: [25.76, -80.19], NY: [40.71, -74.0], ORL: [28.54, -81.38], BOS: [42.36, -71.06],
    LIS: [38.72, -9.14], OPO: [41.15, -8.61], LON: [51.5, -0.12], MAD: [40.42, -3.7], MIL: [45.46, 9.19], DUB: [53.35, -6.26],
    DXB: [25.2, 55.27], AUH: [24.45, 54.38], DOH: [25.29, 51.53], RUH: [24.71, 46.68]
  };
  // capital do exterior → Brasil (sentido da seta = sentido do fluxo)
  const LIGACOES = [
    ['MIA', 'SP'], ['NY', 'SP'], ['ORL', 'FLN'], ['BOS', 'RJ'], ['MIA', 'FOR'], ['NY', 'RJ'],
    ['LIS', 'SP'], ['OPO', 'FOR'], ['LON', 'SP'], ['MAD', 'RJ'], ['MIL', 'SP'], ['DUB', 'FLN'], ['LIS', 'BSB'], ['LIS', 'RJ'],
    ['DXB', 'SP'], ['AUH', 'RJ'], ['DOH', 'SP'], ['RUH', 'BSB'], ['DXB', 'PMW'],
    ['NY', 'LON'], ['LON', 'DXB'], ['LIS', 'MIA'], ['DXB', 'RUH'], ['NY', 'DXB'], ['MIA', 'MAD'], ['SP', 'BSB'], ['SP', 'RJ']
  ];
  const POLOS = { brasil: 'SP', eua: 'MIA', europa: 'LIS', golfo: 'DXB' };
  const CENTRO_REGIAO = { brasil: [-15, -48], eua: [33, -80], europa: [42, -6], golfo: [25, 52] };

  let renderer, scene, camera, mundo, giro, anel, terra, canvas, palco;
  let arcos = [], fontes = [], pinos = [], alvosPolo = [], aneisPolo = [];
  let cabecas, cabecasPos, cabecasCor;
  let opcoes = {};
  let t = 0, ultimo = 0, visivel = true;
  let rotAlvo = null, inclAlvo = null, pausaAuto = 0;
  let arrasto = null, velArrasto = 0;
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ray = new THREE.Raycaster();
  const ponteiro = new THREE.Vector2();
  const INCL_BASE = 0.28;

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
  const ARCO_VS = `attribute float aT; varying float vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
  const ARCO_FS = `uniform float uCresce; uniform float uAlfa; uniform float uFluxo; uniform float uTracos; uniform vec3 uCor; varying float vT;
    void main(){
      if (vT > uCresce) discard;
      float traco = step(fract(vT * uTracos - uFluxo), 0.52);
      float ponta = smoothstep(uCresce - 0.18, uCresce, vT);
      float a = uAlfa * (traco * (0.55 + 0.45 * ponta));
      if (a < 0.01) discard;
      gl_FragColor = vec4(uCor * (1.0 + ponta * 0.6) * a, a);
    }`;

  function criarArco(pa, pb, escalaAltura) {
    const N = 120;
    const om = Math.acos(Math.min(1, Math.max(-1, pa.dot(pb))));
    const amp = Math.min(0.05 + 0.55 * om, 0.42) * escalaAltura;
    const pts = [], ts = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const s = i / (N - 1);
      const v = pa.clone().multiplyScalar(Math.sin((1 - s) * om)).add(pb.clone().multiplyScalar(Math.sin(s * om))).divideScalar(Math.sin(om));
      v.multiplyScalar(RAIO * (1 + amp * Math.sin(Math.PI * s)));
      pts.push(v); ts[i] = s;
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    geo.setAttribute('aT', new THREE.BufferAttribute(ts, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uCresce: { value: 0 }, uAlfa: { value: 0 }, uFluxo: { value: 0 }, uTracos: { value: Math.max(10, om * 70) }, uCor: { value: GELO } },
      vertexShader: ARCO_VS, fragmentShader: ARCO_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const linha = new THREE.Line(geo, mat);
    giro.add(linha);
    // anel de chegada desenhado na superfície
    const chegada = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    const pf = pb.clone().multiplyScalar(RAIO * 1.003);
    chegada.position.copy(pf); chegada.lookAt(pf.clone().multiplyScalar(2));
    giro.add(chegada);
    return { pts, mat, chegada };
  }

  function montarArcos() {
    const rng = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const periodos = [6, 7.5, 10, 12];
    LIGACOES.forEach(([a, b]) => {
      const arco = criarArco(ll(...CIDADES[a], 1), ll(...CIDADES[b], 1), 1);
      arco.periodo = periodos[Math.floor(rng() * 4)]; arco.fase = rng();
      arcos.push(arco);
    });
    // leques curtos saindo dos polos
    Object.values(POLOS).concat(['NY', 'LON']).forEach(cod => {
      const [la, lo] = CIDADES[cod];
      for (let j = 0; j < 5; j++) {
        const brg = rng() * Math.PI * 2, dist = 4 + rng() * 11;
        const la2 = la + dist * Math.cos(brg), lo2 = lo + dist * Math.sin(brg) / Math.max(0.3, Math.cos(la * Math.PI / 180));
        const arco = criarArco(ll(la, lo, 1), ll(la2, lo2, 1), 1.25);
        arco.periodo = periodos[Math.floor(rng() * 4)]; arco.fase = rng();
        arcos.push(arco);
      }
    });
    // pontas luminosas
    cabecasPos = new Float32Array(arcos.length * 3);
    cabecasCor = new Float32Array(arcos.length * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(cabecasPos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(cabecasCor, 3));
    cabecas = new THREE.Points(g, new THREE.PointsMaterial({ map: texturaPonto('rgba(190,230,255,.9)', 'rgba(120,190,255,0)'), size: 0.13, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    giro.add(cabecas);
  }

  function atualizarArcos(seg) {
    arcos.forEach((a, i) => {
      const ph = (seg / a.periodo + a.fase) % 1;
      let cresce, alfa;
      if (ph < 0.40) { cresce = suave(ph / 0.40); alfa = 1; }
      else if (ph < 0.72) { cresce = 1; alfa = 1; }
      else if (ph < 0.92) { cresce = 1; alfa = 1 - suave((ph - 0.72) / 0.20); }
      else { cresce = 0; alfa = 0; }
      a.mat.uniforms.uCresce.value = cresce;
      a.mat.uniforms.uAlfa.value = alfa;
      a.mat.uniforms.uFluxo.value = seg * 1.4;
      const k = Math.min(a.pts.length - 1, Math.floor(cresce * (a.pts.length - 1)));
      const p = a.pts[k];
      cabecasPos[i * 3] = p.x; cabecasPos[i * 3 + 1] = p.y; cabecasPos[i * 3 + 2] = p.z;
      const brilho = ph < 0.40 ? 1 : 0;
      cabecasCor[i * 3] = cabecasCor[i * 3 + 1] = cabecasCor[i * 3 + 2] = brilho;
      // anel de chegada
      if (ph >= 0.40 && ph < 0.92) {
        const r = Math.min(1, (ph - 0.40) / 0.15);
        const s = 0.012 + 0.022 * r;
        a.chegada.scale.set(s, s, s);
        a.chegada.material.opacity = 0.9 * alfa;
      } else a.chegada.material.opacity = 0;
    });
    cabecas.geometry.attributes.position.needsUpdate = true;
    cabecas.geometry.attributes.color.needsUpdate = true;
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
      const alt = 0.08 + (im.match - 75) / 25 * 0.12;
      const base = ll(im.lat, im.lng, RAIO * 1.002), topo = ll(im.lat, im.lng, RAIO * (1 + alt));
      const haste = new THREE.Line(new THREE.BufferGeometry().setFromPoints([base, topo]), new THREE.LineBasicMaterial({ color: 0xf2cd84, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
      const ponto = new THREE.Sprite(new THREE.SpriteMaterial({ map: _texPino, color: 0xffe2a8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      ponto.position.copy(topo); ponto.scale.set(0.12, 0.12, 1);
      const alvo = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      alvo.position.copy(topo); alvo.userData = { imovel: im };
      grupo.add(haste, ponto, alvo);
      giro.add(grupo);
      pinos.push({ grupo, ponto, alvo, im });
    });
  };

  // ---------- anel ----------
  let anelTex, anelCanvas;
  GloboWG.definirRotulos = function (rotulos) {
    if (!anelCanvas) return;
    const g = anelCanvas.getContext('2d'), W = anelCanvas.width, H = anelCanvas.height;
    g.clearRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, 'rgba(8,10,16,.70)'); gr.addColorStop(.5, 'rgba(8,10,16,.45)'); gr.addColorStop(1, 'rgba(8,10,16,.70)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.font = '500 40px "JetBrains Mono", Menlo, monospace'; g.textBaseline = 'middle';
    const repeticoes = 3, total = rotulos.length * repeticoes, passo = W / total;
    for (let k = 0; k < total; k++) {
      const x = k * passo + 50;
      g.fillStyle = 'rgba(217,174,98,.95)'; g.beginPath(); g.arc(x, H / 2, 6, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(232,224,206,.88)';
      g.fillText(rotulos[k % rotulos.length].split('').join(' '), x + 26, H / 2 + 2);
    }
    anelTex.needsUpdate = true;
  };

  function montarAnel() {
    anel = new THREE.Group();
    anel.rotation.x = 0.2; anel.rotation.z = -0.1;
    scene.add(anel);
    anelCanvas = document.createElement('canvas'); anelCanvas.width = 6144; anelCanvas.height = 110;
    anelTex = new THREE.CanvasTexture(anelCanvas);
    anelTex.wrapS = THREE.RepeatWrapping;
    anelTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const faixa = new THREE.CylinderGeometry(RAIO_ANEL, RAIO_ANEL, ALTURA_ANEL, 256, 1, true);
    anel.add(new THREE.Mesh(faixa, new THREE.MeshBasicMaterial({ map: anelTex, transparent: true, side: THREE.FrontSide, depthWrite: false })));
    anel.add(new THREE.Mesh(faixa, new THREE.MeshBasicMaterial({ color: 0x120e06, transparent: true, opacity: 0.45, side: THREE.BackSide, depthWrite: false })));
    [ALTURA_ANEL / 2, -ALTURA_ANEL / 2].forEach(y => {
      const borda = new THREE.Mesh(new THREE.TorusGeometry(RAIO_ANEL, 0.007, 6, 320), new THREE.MeshBasicMaterial({ color: 0xe0b26a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
      borda.rotation.x = Math.PI / 2; borda.position.y = y; anel.add(borda);
    });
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

    mundo = new THREE.Group(); mundo.rotation.x = INCL_BASE; mundo.rotation.z = -0.06; scene.add(mundo);
    giro = new THREE.Group(); giro.rotation.y = rotacaoPara(-35); mundo.add(giro);

    const tex = new THREE.TextureLoader().load(opcoes.textura, () => { palco.classList.add('pronto'); opcoes.aoPronto && opcoes.aoPronto(); });
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    terra = new THREE.Mesh(new THREE.SphereGeometry(RAIO, 96, 96), new THREE.ShaderMaterial({
      uniforms: { mapa: { value: tex } },
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D mapa; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vec3 c = texture2D(mapa, vUv).rgb;
          float f = clamp(dot(vN, vV), 0.0, 1.0);
          c *= 0.40 + 0.60 * pow(f, 0.55);
          c += pow(1.0 - f, 3.0) * vec3(0.32, 0.48, 0.80) * 0.35;
          gl_FragColor = vec4(c, 1.0); }`
    }));
    giro.add(terra);

    const atmo = new THREE.Mesh(new THREE.SphereGeometry(RAIO * 1.1, 64, 64), new THREE.ShaderMaterial({
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = dot(vN, vV);
        float a = pow(clamp(0.6 + f, 0.0, 1.0), 4.5) * 0.42;
        gl_FragColor = vec4(mix(vec3(0.95,0.72,0.40), vec3(0.40,0.58,0.95), 0.6) * a, a); }`,
      side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
    }));
    mundo.add(atmo);

    // estrelas discretas
    const est = [];
    for (let i = 0; i < 380; i++) {
      const v = new THREE.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(30 + Math.random() * 10);
      if (v.z < -4) est.push(v.x, v.y, v.z);
    }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(est, 3));
    scene.add(new THREE.Points(ge, new THREE.PointsMaterial({ color: 0xaab4c8, size: 0.055, transparent: true, opacity: 0.4, depthWrite: false })));

    montarArcos();
    montarPolos();
    montarAnel();
    GloboWG.definirRotulos(opcoes.rotulos || ['BRASIL', 'ESTADOS UNIDOS', 'EUROPA', 'GOLFO']);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => GloboWG.definirRotulos(GloboWG._rotulos || opcoes.rotulos || ['BRASIL', 'ESTADOS UNIDOS', 'EUROPA', 'GOLFO']));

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
    const precisaL = (RAIO_ANEL * 1.1) / (meiaAlt * camera.aspect);
    const precisaA = (RAIO * 1.32) / meiaAlt;
    const dist = Math.max(precisaL, precisaA);
    camera.position.set(0, 0.3, dist); camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  // ---------- foco ----------
  function irPara(lat, lng) {
    let alvo = rotacaoPara(lng);
    const atual = giro.rotation.y;
    alvo += Math.round((atual - alvo) / (Math.PI * 2)) * Math.PI * 2;
    rotAlvo = { de: atual, para: alvo, t0: t, dur: 1.6 };
    inclAlvo = { de: mundo.rotation.x, para: Math.max(-0.5, Math.min(0.7, lat * Math.PI / 180 * 0.85)), t0: t, dur: 1.6 };
    pausaAuto = t + 7;
  }
  GloboWG.focar = (lat, lng) => irPara(lat, lng);
  GloboWG.focarRegiao = regiao => { const c = CENTRO_REGIAO[regiao]; if (c) irPara(c[0], c[1]); };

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
    const alvos = [terra].concat(alvosPolo, pinos.map(p => p.alvo));
    const hits = ray.intersectObjects(alvos, false);
    for (const h of hits) {
      if (h.object === terra) return null;      // atrás do globo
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
    });
    canvas.addEventListener('pointerleave', () => opcoes.aoPassarImovel && opcoes.aoPassarImovel(null));
  }

  // ---------- loop ----------
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    if (!visivel || document.hidden) return;
    const k = reduzir.matches ? 0.3 : 1;
    t += dt * k;

    if (rotAlvo) {
      const p = Math.min(1, (t - rotAlvo.t0) / rotAlvo.dur), e = suave(p);
      giro.rotation.y = rotAlvo.de + (rotAlvo.para - rotAlvo.de) * e;
      mundo.rotation.x = inclAlvo.de + (inclAlvo.para - inclAlvo.de) * e;
      if (p >= 1) rotAlvo = inclAlvo = null;
    } else if (!arrasto) {
      if (Math.abs(velArrasto) > 0.002) { giro.rotation.y += velArrasto * dt; velArrasto *= Math.pow(0.04, dt); }
      if (t > pausaAuto) {
        giro.rotation.y += (Math.PI * 2 / VOLTA_GLOBO) * dt * k;
        mundo.rotation.x += (INCL_BASE - mundo.rotation.x) * Math.min(1, dt * 0.4);
      }
    }
    anel.rotation.y -= (Math.PI * 2 / VOLTA_ANEL) * dt * k;

    atualizarArcos(t);
    aneisPolo.forEach(a => {
      const p = (t / 3 + a.fase) % 1, s = 0.08 + p * 0.22;
      a.pulso.scale.set(s, s, s); a.pulso.material.opacity = 0.75 * (1 - p);
    });
    const pul = 0.11 + Math.sin(t * 2.4) * 0.015;
    pinos.forEach(p => p.ponto.scale.set(pul, pul, 1));
    renderer.render(scene, camera);
  }
})();

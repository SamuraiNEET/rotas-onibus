// Sombra dos veículos do mapa: suave, no chão, com a forma do próprio veículo e na direção do sol de verdade.
// Serve para qualquer modelo com a frente em +Z, em metros e com o chão em y = 0. Cada veículo tem a sua.
// Uso:
//   import { criarSombra } from './sombra-veiculo.js';
//   const sombra = criarSombra(THREE, gltf.scene);
//   sombra.lat = -20.47; sombra.lng = -54.62;     // posição do GPS; null enquanto não houver
//   sombra.rumo = 90;                             // para onde o veículo aponta: 0 norte, 90 leste
//   sombra.nuvens = 0;                            // 0 = céu limpo, 1 = nublado, chuva ou mapa à noite
//   sombra.atualizar(renderer);                   // a cada quadro, antes de desenhar a cena
// sombra.data: deixe null para usar a hora do aparelho, ou ponha um Date para simular outra hora.
// Sem sol (noite, nuvens, chuva) ou sem GPS, a luz passa para um ponto fixo da cena, LUZ_RESERVA. Na troca a sombra
// enfraquece até sumir e volta do outro lado, sem pular.
// Depois de atualizar: sombra.altura e sombra.azimute (graus) e sombra.direcao (vetor para o sol, no espaço do
// modelo), útil para virar a luz da cena para o mesmo lado; sombra.reserva (true quando vale a luz fixa).
// Ao trocar de veículo, chame sombra.descartar(). Peça que não deve fazer sombra: objeto.userData.semSombra = true.

const G = Math.PI / 180;

// Posição do sol, em graus: altura sobre o horizonte e azimute (0 norte, 90 leste). A mesma conta do app.
export function posicaoSol(data, lat, lng) {
  const d = data.getTime() / 86400000 - 10957.5;
  const g = (357.529 + .98560028 * d) * G, q = 280.459 + .98564736 * d;
  const l = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * G, e = (23.439 - .00000036 * d) * G;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / G, dec = Math.asin(Math.sin(e) * Math.sin(l));
  const h = ((280.46061837 + 360.98564736629 * d + lng - ra) % 360) * G, f = lat * G;
  const altura = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(h)) / G;
  const azimute = (Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(f) - Math.tan(dec) * Math.cos(f)) / G + 540) % 360;
  return { altura, azimute };
}

// Luz usada quando não há sol ou GPS, no espaço da cena.
export const LUZ_RESERVA = { x: -4, y: 8, z: -3 };

const RAIOS_SOL = 51, RAIOS_CEU = 85; // divisores de 255, para a soma em 8 bits fechar exata
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const espiral = i => i * 2.399963; // ângulo de ouro: espalha os raios por igual

// Todas as peças do veículo numa malha só, no espaço do modelo. Os pontos são arredondados para uma grade de poucos
// centímetros e os triângulos que somem ou se repetem saem: a borda é suave, então a sombra não muda e fica leve.
function juntarPecas(T, modelo) {
  modelo.updateWorldMatrix(true, true);
  const inv = modelo.matrixWorld.clone().invert(), m = new T.Matrix4(), v = new T.Vector3(), pos = [], idx = [];
  const passo = new T.Box3().setFromObject(modelo).getSize(v).length() / 200, pontos = new Map(), vistos = new Set();
  modelo.traverseVisible(o => {
    const mt = Array.isArray(o.material) ? o.material[0] : o.material;
    // brilhos e manchas de luz não fazem sombra
    if (!o.isMesh || o.userData.semSombra || mt.isShaderMaterial || mt.blending === T.AdditiveBlending) return;
    const p = o.geometry.attributes.position, ix = o.geometry.index, novo = new Uint32Array(p.count);
    m.multiplyMatrices(inv, o.matrixWorld);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      const x = Math.round(v.x / passo), y = Math.max(0, Math.round(v.y / passo)), z = Math.round(v.z / passo), k = x + ',' + y + ',' + z;
      let n = pontos.get(k); if (n === undefined) { pontos.set(k, n = pontos.size); pos.push(x * passo, y * passo, z * passo); }
      novo[i] = n;
    }
    for (let i = 0, n = ix ? ix.count : p.count; i + 2 < n; i += 3) {
      const t = [0, 1, 2].map(j => novo[ix ? ix.getX(i + j) : i + j]), k = [...t].sort((a, b) => a - b).join();
      if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2] || vistos.has(k)) continue;
      vistos.add(k); idx.push(...t);
    }
  });
  return { pos: new T.Float32BufferAttribute(pos, 3), idx: new T.Uint32BufferAttribute(idx, 1) };
}

export function criarSombra(T, modelo, {
  forca = .5,          // preto máximo da sombra no chão (0 a 1); nenhuma parte passa disso
  contato = 1,         // peso da sombra embaixo do veículo, que existe até sem sol (0 a 1)
  suavidade = 4,       // tamanho do sol em graus: maior = borda mais suave (o real é 0,27)
  comprimento = 2.5,   // no máximo tantas vezes a altura do veículo, para a sombra do fim da tarde caber no mapa
  resolucao = 512,
} = {}) {
  const { pos, idx } = juntarPecas(T, modelo), caixa = new T.Box3().setFromBufferAttribute(pos);
  const cena = new T.Scene(), cam = new T.Camera();

  // O veículo é achatado no chão uma vez por raio de luz, e a média dos raios dá a borda suave: firme perto dos
  // pneus e mais difusa longe. Cada raio fica um pouco mais perto da câmera, então conta uma vez só por ponto.
  function projetor(n, lados) {
    const geo = new T.InstancedBufferGeometry(); geo.setAttribute('position', pos); geo.setIndex(idx); geo.instanceCount = n;
    const raios = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3), ordem = new Float32Array(n);
    for (let i = 0; i < n; i++) ordem[i] = 1 - 2 * (i + 1) / (n + 1);
    geo.setAttribute('raio', raios); geo.setAttribute('ordem', new T.InstancedBufferAttribute(ordem, 1));
    const area = new T.Vector4(), mat = new T.ShaderMaterial({
      side: T.DoubleSide, transparent: true, depthFunc: T.LessDepth, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor,
      uniforms: { area: { value: area }, peso: { value: 1 / n } },
      vertexShader: `attribute vec3 raio; attribute float ordem; uniform vec4 area;
        void main(){ vec2 p = position.xz - raio.xz / raio.y * position.y; gl_Position = vec4((p - area.xy) / area.zw, ordem, 1.); }`,
      fragmentShader: 'uniform float peso; void main(){ gl_FragColor = vec4(peso); }',
    });
    const malha = new T.Mesh(geo, mat); malha.frustumCulled = false;
    const alvo = new T.WebGLRenderTarget(lados, lados, { generateMipmaps: false });
    return { n, malha, raios, area, alvo, geo, mat };
  }

  const cor0 = new T.Color();
  function desenhar(ren, p) {
    // área do chão que a sombra ocupa: a caixa do veículo projetada por todos os raios
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < p.n; i++) for (const y of [0, caixa.max.y]) {
      const dx = p.raios.getX(i) / p.raios.getY(i) * y, dz = p.raios.getZ(i) / p.raios.getY(i) * y;
      x0 = Math.min(x0, caixa.min.x - dx); x1 = Math.max(x1, caixa.max.x - dx);
      z0 = Math.min(z0, caixa.min.z - dz); z1 = Math.max(z1, caixa.max.z - dz);
    }
    const folga = 1.06; // borda vazia em volta
    p.area.set((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 * folga, (z1 - z0) / 2 * folga);
    p.raios.needsUpdate = true;
    const alvo0 = ren.getRenderTarget(), a0 = ren.getClearAlpha(), auto = ren.autoClear; ren.getClearColor(cor0);
    cena.add(p.malha); ren.setRenderTarget(p.alvo); ren.setClearColor(0, 0); ren.autoClear = true; ren.render(cena, cam);
    cena.remove(p.malha); ren.setRenderTarget(alvo0); ren.setClearColor(cor0, a0); ren.autoClear = auto;
  }

  const sol = projetor(RAIOS_SOL, resolucao), ceu = projetor(RAIOS_CEU, resolucao / 4);
  for (let i = 0; i < ceu.n; i++) { // luz do céu, vinda de todos os lados
    const y = Math.max(.62, Math.sqrt(1 - (i + .5) / ceu.n)), r = Math.sqrt(1 - y * y), a = espiral(i);
    ceu.raios.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r);
  }

  const u = {
    mapaSol: { value: sol.alvo.texture }, areaSol: { value: sol.area }, forcaSol: { value: 0 },
    mapaCeu: { value: ceu.alvo.texture }, areaCeu: { value: ceu.area }, forcaCeu: { value: contato }, forca: { value: forca },
    quadro: { value: new T.Vector4() }, passo: { value: 2 / resolucao }, limite: { value: 1e6 },
  };
  const plano = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: u,
    vertexShader: 'uniform vec4 quadro; varying vec2 p; void main(){ p = quadro.xy + position.xy * quadro.zw; gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, 0., p.y, 1.); }',
    fragmentShader: `uniform sampler2D mapaSol, mapaCeu; uniform vec4 areaSol, areaCeu; uniform float forca, forcaSol, forcaCeu, passo, limite; varying vec2 p;
      float ler(sampler2D m, vec4 a, float passo){
        vec2 c = (p - a.xy) / a.zw * .5 + .5; float s = 0.;
        for(int i = -1; i <= 1; i++) for(int j = -1; j <= 1; j++) s += texture2D(m, c + vec2(i, j) * passo).r * float((2 - abs(i)) * (2 - abs(j)));
        return s / 16.;
      }
      void main(){
        float a = 1. - (1. - ler(mapaSol, areaSol, passo) * forcaSol) * (1. - ler(mapaCeu, areaCeu, passo * 3.2) * forcaCeu);
        gl_FragColor = vec4(0., 0., 0., forca * a * (1. - smoothstep(limite * .7, limite, length(p))));
      }`,
  }));
  plano.name = 'sombra'; plano.position.y = .01; plano.renderOrder = 1; plano.frustumCulled = false; plano.userData.semSombra = true;
  modelo.add(plano);

  const dir = new T.Vector3(), ultima = new T.Vector3(), lado = new T.Vector3(), cima = new T.Vector3(), eixoY = new T.Vector3(0, 1, 0), r = new T.Vector3(), giro = new T.Quaternion();
  const alturaMinima = Math.atan(1 / comprimento) / G;
  const alcance = Math.hypot(Math.max(-caixa.min.x, caixa.max.x), Math.max(-caixa.min.z, caixa.max.z)) + caixa.max.y / Math.tan((alturaMinima - suavidade) * G);
  let pronta = false;

  const sombra = {
    lat: null, lng: null, data: null, rumo: 0, nuvens: 0, reserva: true, altura: null, azimute: null, direcao: new T.Vector3(0, 1, 0), plano,
    alcance,             // o mais longe que a sombra chega do centro do veículo, em metros
    limite: Infinity,    // some aos poucos ao chegar nesta distância; use quando a tela do veículo é pequena
    triangulos: idx.count / 3,
    atualizar(ren) {
      const gps = sombra.lat != null && sombra.lng != null, s = gps ? posicaoSol(sombra.data || new Date(), sombra.lat, sombra.lng) : null;
      sombra.altura = s && s.altura; sombra.azimute = s && s.azimute;
      // quanto o sol vale agora: 0 sem GPS, com o sol no horizonte ou com o céu fechado
      const vale = s ? suave(1, 7, s.altura) * (1 - Math.min(1, Math.max(0, sombra.nuvens))) : 0;
      sombra.reserva = vale < .5; u.forcaSol.value = Math.abs(2 * vale - 1);
      if (sombra.reserva) dir.copy(LUZ_RESERVA).normalize().applyQuaternion(modelo.getWorldQuaternion(giro).invert());
      else { // frente do veículo = +Z, direita = -X
        const rel = (s.azimute - sombra.rumo) * G, h = Math.max(s.altura, alturaMinima) * G;
        dir.set(-Math.sin(rel) * Math.cos(h), Math.sin(h), Math.cos(rel) * Math.cos(h));
      }
      sombra.direcao.copy(dir);
      if (!pronta) desenhar(ren, ceu);
      // só refaz quando a luz muda de lado em relação ao veículo (meio grau)
      if (!pronta || (u.forcaSol.value > 0 && ultima.angleTo(dir) > .5 * G)) {
        lado.crossVectors(dir, eixoY); if (lado.lengthSq() < 1e-6) lado.set(1, 0, 0); lado.normalize(); cima.crossVectors(lado, dir);
        for (let i = 0; i < sol.n; i++) {
          const q = Math.sqrt((i + .5) / sol.n) * Math.tan(suavidade * G), a = espiral(i);
          r.copy(dir).addScaledVector(lado, Math.cos(a) * q).addScaledVector(cima, Math.sin(a) * q); sol.raios.setXYZ(i, r.x, r.y, r.z);
        }
        desenhar(ren, sol); ultima.copy(dir);
      }
      pronta = true; u.limite.value = Math.min(1e6, sombra.limite);
      const a = sol.area, b = ceu.area, x0 = Math.min(a.x - a.z, b.x - b.z), x1 = Math.max(a.x + a.z, b.x + b.z), z0 = Math.min(a.y - a.w, b.y - b.w), z1 = Math.max(a.y + a.w, b.y + b.w);
      u.quadro.value.set((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);
    },
    descartar() {
      plano.removeFromParent(); plano.geometry.dispose(); plano.material.dispose();
      for (const p of [sol, ceu]) { p.alvo.dispose(); p.geo.dispose(); p.mat.dispose(); }
    },
  };
  return sombra;
}

// Luzes dos veículos do mapa: farol, freio e setas em LED, com alcance em metros. Serve para qualquer GLB no padrão
// do projeto (materiais Luz_* nas lentes, Led_* nos LEDs e pontos luz_* / seta_*).
// Uso:
//   import { criarLuzes } from './luzes-veiculo.js';
//   const luzes = criarLuzes(THREE, gltf.scene);
//   luzes.farol = true; luzes.freio = true;
//   luzes.seta = 'esquerda';              // 'direita', 'alerta' ou null
//   luzes.noite = 1;                      // 0 = dia, 1 = noite
//   luzes.alcance = 'mapa';               // 'mapa' = encurtado para caber na tela; 'real' = metros de verdade
//   luzes.atualizar(performance.now(), camera);   // a cada quadro
// O tipo (moto, carro, carreta ou onibus) vem escrito no GLB; sem nada escrito, vale moto. Para forçar: { veiculo: 'carreta' }.
// Opções: { feixe: false } quando o app já desenha a luz no chão; { ciclo: 1400 } tempo de cada piscada, em ms.

// Força de cada luz em candelas. A luz que chega ao chão é força / distância² (em lux).
//   moto: farol 7500 cd dá 3 lux a 50 m; freio e setas dentro das faixas da norma de moto
//   carreta: soma dos dois lados no farol e no freio; setas são por lado. Freio de 60 a 260 cd por lanterna,
//   seta dianteira de 175 a 1000, traseira de 50 a 500 (norma ONU R148)
//   carro: 25000 cd dá 5 lux a 71 m, dentro da faixa medida pelo IIHS em farol baixo de carro (5 lux entre 40 e 122 m);
//   freio é a soma das lanternas; setas por lado, nas mesmas faixas da R148
export const FORCAS = {
  moto: { farol: 7500, freio: 80, seta_dianteira: 200, seta_traseira: 100 },
  carro: { farol: 25000, freio: 200, seta_dianteira: 300, seta_traseira: 150 },
  carreta: { farol: 15000, freio: 260, seta_dianteira: 350, seta_traseira: 200 },
  onibus: { farol: 15000, freio: 260, seta_dianteira: 350, seta_traseira: 200 }, // veículo pesado, igual à carreta
};
export const FORCA = FORCAS.moto;
// Abertura do feixe de cada lâmpada, em graus, de lado a lado (onde a luz cai à metade). Escolhas do projeto.
// Com dois faróis os feixes se somam e, de longe, o conjunto abre mais: carro cerca de 34 graus, carreta e ônibus cerca de 39.
//   moto: LEDs lado a lado, um feixe só e estreito
//   4 rodas ou mais: um feixe de cada farol, mais aberto; a distância entre eles vem dos pontos luz_farol do modelo
export const ABERTURA = { moto: 15, carro: 26, carreta: 30, onibus: 30 };
// Tamanho do brilho em relação à moto; lampada: meia largura do feixe na saída do farol, em metros.
const PORTE = { moto: { brilho: 1, lampada: .12, frente: .12 }, carro: { brilho: 1.05, lampada: .22, frente: .2 }, carreta: { brilho: 1.5, lampada: .25, frente: .3 }, onibus: { brilho: 1.5, lampada: .25, frente: .3 } };
// Quanto do alcance real aparece no modo 'mapa'.
export const ESCALA_MAPA = { farol: .2, freio: .3, seta_dianteira: .3, seta_traseira: .3 };

// Distâncias em metros: forte até 10 lux; útil até 3 lux; some em 1 lux.
export function alcances(modo = 'real', veiculo = 'moto') {
  const r = {}, forca = FORCAS[veiculo] || FORCA;
  for (const k in forca) {
    const e = modo === 'mapa' ? ESCALA_MAPA[k] : 1, m = lux => Math.round(Math.sqrt(forca[k] / lux) * e * 10) / 10;
    r[k] = { forte: m(10), util: m(3), fim: m(1) };
  }
  return r;
}

const COR = {
  farol: { lente: '#fff2d0', led: '#ffffff', brilho: '#fff0c4', tam: .55, acesa: .55 },
  freio: { lente: '#ff1408', led: '#ff7a68', brilho: '#ff1a10', tam: .5, acesa: .6 },
  seta: { lente: '#ff8200', led: '#ffe08a', brilho: '#ff9500', tam: .36, acesa: .6 },
};
const cor = k => COR[k] || COR.seta;
const canalDoPonto = nome => /^luz_farol(_\d+)?$/.test(nome) ? 'farol' : /^luz_freio(_\d+)?$/.test(nome) ? 'freio'
  : /^seta_(dianteira|traseira)_(esquerda|direita)$/.test(nome) ? 'seta_' + nome.split('_').pop() : null;

function texturaBrilho(T, c0) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32), n = parseInt(c0.slice(1), 16);
  const rgb = [n >> 16, n >> 8 & 255, n & 255].join();
  g.addColorStop(0, `rgba(${rgb},.6)`); g.addColorStop(.3, `rgba(${rgb},.32)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

// Mancha de luz no chão. No plano, +Z é a direção da luz e a origem fica embaixo da lâmpada.
// No farol, a origem é o meio do veículo e lado é a distância dali até cada lâmpada (0 = um feixe só).
function criarMancha(T, k, forca, { lado = 0, lampada = 0, graus = 0 } = {}) {
  const farol = k === 'farol', geo = new T.PlaneGeometry(2, 2); geo.rotateX(-Math.PI / 2);
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    uniforms: { cor: { value: new T.Color(cor(farol ? k : k === 'freio' ? k : 'seta').brilho) }, forca: { value: forca }, lado: { value: lado }, lampada: { value: lampada }, abre: { value: Math.tan(graus * Math.PI / 360) }, escala: { value: 1 }, nivel: { value: 0 }, tam: { value: 1 } },
    vertexShader: 'uniform float tam; varying vec2 p; void main(){ p = position.xz * tam; gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, 0., p.y, 1.); }',
    fragmentShader: `uniform vec3 cor; uniform float forca, lado, lampada, abre, escala, nivel; varying vec2 p;
      float brilho(float d){ return clamp(log(forca / (d * d)) / log(10.), 0., 1.); } // 1 até 10 lux, cerca de metade em 3 lux, 0 em 1 lux
      // feixe de uma lâmpada: a largura cresce com a distância e o ângulo é o mesmo no mapa e em metros reais
      float feixe(float x){ float w = lampada + abre * max(p.y, 0.); return brilho(max(length(vec2(x, p.y)) / escala, .01)) * exp(-.693 * x * x / (w * w)); }
      void main(){
        ${farol
          ? 'float a = feixe(p.x - lado); if (lado > 0.) a = 1. - (1. - a) * (1. - feixe(p.x + lado)); a *= smoothstep(.6, 3.5, p.y / escala);'
          : 'float d = max(length(p) / escala, .01), a = brilho(d), ang = atan(abs(p.x), p.y); a *= a * (1. - smoothstep(.1, 1.9, ang)) * smoothstep(0., 2.6, d);'}
        gl_FragColor = vec4(cor, a * nivel);
        #include <colorspace_fragment>
      }`,
  });
  const m = new T.Mesh(geo, mat); m.renderOrder = 5; m.frustumCulled = false; m.visible = false; return m;
}

export function criarLuzes(T, modelo, { feixe = true, ciclo = 1400, veiculo } = {}) {
  if (!veiculo) modelo.traverse(o => { veiculo ||= o.userData.veiculo; });
  if (!FORCAS[veiculo]) veiculo = 'moto';
  const forca = FORCAS[veiculo], porte = PORTE[veiculo];
  const pecas = [], brilhos = [], manchas = [], pontos = [], p = new T.Vector3(), cam = new T.Vector3(), nivel = {}, tex = {};
  let antes = null;
  modelo.traverse(o => {
    const canal = canalDoPonto(o.name); if (canal) pontos.push([canal, o]);
    const [, tipo, k] = (o.isMesh && /^(Luz|Led)_(farol|freio|seta_esquerda|seta_direita)$/.exec(o.material.name)) || [];
    if (!tipo) return;
    const c = cor(k), led = tipo === 'Led'; // material próprio, para cada veículo acender sozinho
    o.material = o.material.clone(); o.material.emissive = new T.Color(led ? c.led : c.lente); o.material.emissiveIntensity = 0;
    pecas.push({ k, m: o.material, max: led ? 1.6 : c.acesa });
  });
  for (const [k, o] of pontos) {
    const c = cor(k), base = o.parent || modelo; tex[c.brilho] ??= texturaBrilho(T, c.brilho);
    const s = new T.Sprite(new T.SpriteMaterial({ map: tex[c.brilho], transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    s.renderOrder = 10; s.visible = false; o.add(s); brilhos.push({ k, o, s });
    if (!feixe) continue;
    const q = o.name.startsWith('seta_') ? o.name.replace(/_(esquerda|direita)$/, '') : k, junta = q === 'farol' || q === 'freio';
    // farol e freio: um plano só, no centro; no farol ele desenha o feixe de cada lâmpada
    if (junta && manchas.some(x => x.q === q)) continue;
    const lado = q === 'farol' ? Math.max(...pontos.filter(x => x[0] === 'farol').map(x => Math.abs(x[1].position.x))) : 0;
    const m = criarMancha(T, q, forca[q], { lado, lampada: porte.lampada, graus: ABERTURA[veiculo] });
    m.position.set(junta ? 0 : o.position.x, .02, o.position.z);
    const fora = Math.sign(o.position.x); // setas apontam na diagonal, para fora
    m.rotation.y = q === 'farol' ? 0 : q === 'freio' ? Math.PI : q === 'seta_dianteira' ? fora * .7 : fora * (Math.PI - .7);
    base.add(m); manchas.push({ k, q, m, lado });
  }

  const luzes = {
    farol: false, freio: false, seta: null, noite: 0, alcance: 'mapa',
    atualizar(ms, camera) {
      const dt = antes === null ? 1 : Math.min(.1, Math.max(0, ms - antes) / 1000), n = Math.min(1, Math.max(0, luzes.noite)); antes = ms;
      const aceso = ms % ciclo < ciclo / 2, lado = l => (aceso && (luzes.seta === l || luzes.seta === 'alerta') ? 1 : 0);
      // com o farol ligado, a lanterna traseira fica acesa fraca; o freio acende forte
      const alvo = { farol: luzes.farol ? 1 : 0, freio: luzes.freio ? 1 : luzes.farol ? .22 : 0, seta_esquerda: lado('esquerda'), seta_direita: lado('direita') };
      for (const k in alvo) { const v = nivel[k] ?? 0, q = v + (alvo[k] - v) * Math.min(1, dt * 16); nivel[k] = Math.abs(alvo[k] - q) < .004 ? alvo[k] : q; }
      for (const { k, m, max } of pecas) m.emissiveIntensity = nivel[k] * max;
      cam.setFromMatrixPosition(camera.matrixWorld);
      for (const { k, o, s } of brilhos) {
        const f = nivel[k]; s.visible = f > .01; if (!s.visible) continue;
        o.getWorldPosition(p); const dist = p.distanceTo(cam);
        s.material.opacity = Math.min(1, f * (.72 + .28 * n) * Math.min(1.7, Math.max(.8, dist / 6)));
        // um pouco à frente, na direção da câmera, para a carroceria não cortar o brilho
        p.lerp(cam, Math.min(.5, porte.frente / dist)); o.worldToLocal(p); s.position.copy(p);
        // de longe o brilho cresce, para continuar visível no mapa
        s.scale.setScalar(cor(k).tam * porte.brilho * (.55 + .45 * f) * (1 + .25 * n) * Math.min(1.9, Math.max(1, dist / 14)));
      }
      for (const { k, q, m, lado } of manchas) {
        // de dia a luz no chão quase não aparece; a lanterna fraca não chega a iluminar o chão
        const f = (k === 'freio' && !luzes.freio ? 0 : nivel[k]) * (q === 'farol' ? .25 + .55 * n : .1 + .36 * n), e = luzes.alcance === 'real' ? 1 : ESCALA_MAPA[q], u = m.material.uniforms;
        m.visible = f > .01; u.nivel.value = f; u.escala.value = e; u.tam.value = Math.sqrt(forca[q]) * e + lado;
      }
    },
  };
  return luzes;
}

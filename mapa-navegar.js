/* Navegação inclinada do Mapa do Brasil.
   Desenha a cena inteira num único canvas do tamanho da tela, a cada quadro, a partir dos traçados que já estão na memória.
   Não usa quadros do Leaflet nem transformações CSS: por isso não pisca, e zoom, giro e inclinação variam de forma contínua. */
(() => {
'use strict';
const {visoes, TIPO, DIA, NOITE, FONTE, LARGURA, icone, texto26} = MapaBrasil.interno;
const RAD = Math.PI/180, lim = (v, a, b) => v < a ? a : v > b ? b : v, suave = t => { t = lim(t, 0, 1); return t*t*t*(t*(6*t - 15) + 10); };
const ORDEM = ['serv','local','terc','sec','prim','trunk','auto'];
const COR_VIA = {serv:'via', local:'via', terc:'terc', sec:'terc', prim:'prim', trunk:'trunk', auto:'auto'}, COR_BORDA = {prim:'primB', trunk:'trunkB', auto:'autoB'};
const NEVOA = {dia:'#dfeaf2', noite:'#0c1523'};
const ROTA = {dia:['#1a66e0','#0c3f99','#ffffff','#9aa6b6'], noite:['#4b93ff','#0b2c66','#ffffff','#5b6779']};   /* miolo, borda, setas, já percorrido */
/* cor escolhida para a linha: borda mais escura e setas que contrastam (escuras sobre cor clara) */
const corRota = (h, noite) => { if(!/^#[0-9a-f]{6}$/i.test(h || '')) return null; const v = [1, 3, 5].map(i => parseInt(h.slice(i, i+2), 16)), hx = f => '#' + v.map(k => Math.round(k*f).toString(16).padStart(2, '0')).join(''); return [h, hx(.5), .3*v[0] + .59*v[1] + .11*v[2] > 155 ? '#1b2430' : '#ffffff', noite ? '#5b6779' : '#9aa6b6']; };

/* ângulos escolhidos pelo motorista, guardados no aparelho. Sem argumento, lê; com {reta, curva}, muda na hora e guarda. {} volta ao recomendado. */
const PADRAO = {reta:52, curva:64}, CHAVE = 'navAngulos', vivos = new Set();
function angulos(v){
  let a = null; if(v) a = v; else try{ a = JSON.parse(localStorage.getItem(CHAVE) || 'null'); }catch(e){}
  const num = (x, p, lo, hi) => Number.isFinite(+x) && x !== null && x !== '' ? lim(Math.round(+x), lo, hi) : p, o = {reta:num(a && a.reta, PADRAO.reta, 30, 64), curva:num(a && a.curva, PADRAO.curva, 45, 68)}; o.curva = Math.max(o.curva, o.reta);
  if(v){ try{ localStorage.setItem(CHAVE, JSON.stringify(o)); }catch(e){} for(const f of vivos) f(o); } return o;
}

window.MapaNavegar = function(canvas, op){
  op = Object.assign(angulos(), { zoom:19.5, zoomMin:17.5, zoomMax:22, nomeAFrente:10, veiculo:true}, op);   /* centro: altura do veículo na tela (0 a 1); veiculo:false quando a página desenha o próprio veículo */
  const ctx = canvas.getContext('2d', {alpha:false});
  /* esc: 0 = dia, 1 = noite. No anoitecer e no amanhecer as cores passam aos poucos de uma tabela para a outra */
  let esc = 0; const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i+2), 16)), mist = (a, b, k = esc) => { if(k <= 0) return a; if(k >= 1) return b; const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i]-v)*k).toString(16).padStart(2, '0')).join(''); };
  const cheia = c => c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(0, 7);
  let W = 0, H = 0, dpr = 1, dprMax = Math.min(2, window.devicePixelRatio || 1), noite = false, T = DIA, R_ = ROTA.dia, nv = 0, ligado = false, raf = 0, tAnt = 0;
  let LAT0 = 0, LNG0 = 0, KX = 1, KY = 110574;
  const blocos = new Map();   /* z14: ruas e áreas; z15: locais */
  let ro = null;              /* rota preparada */
  const cam = {x:0, y:0, rumo:0, norte:false, fora:0, ang:op.reta, z:op.zoom, vz:0, alvoZ:op.zoom}, pos = {d:0, v:0, dm:0, tm:0, tem:false};
  const est = {quadros:0, pior:0, soma:0};

  let ex = {pontos:[], controles:[], desvios:[], linhas:[]}, tracos = [], desv = [], versao = 0;
  const X = lng => (lng - LNG0)*KX, Y = lat => (lat - LAT0)*KY;
  const mede = () => { const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; dpr = dprMax; canvas.width = Math.round(W*dpr); canvas.height = Math.round(H*dpr); };

  /* ---------- traçados: cada via vira pedaços curtos de fita, em metros ---------- */
  function fita(ls, meia, pedaco, ponta){
    const n = ls.length, L = new Float64Array(n*2), R = new Float64Array(n*2);
    for(let i = 0; i < n; i++){
      const a = ls[Math.max(0, i-1)], b = ls[i], c = ls[Math.min(n-1, i+1)];
      let ux = b[0]-a[0], uy = b[1]-a[1], vx = c[0]-b[0], vy = c[1]-b[1]; const lu = Math.hypot(ux, uy) || 1, lv = Math.hypot(vx, vy) || 1;
      ux /= lu; uy /= lu; vx /= lv; vy /= lv; if(!i){ ux = vx; uy = vy; } if(i === n-1){ vx = ux; vy = uy; }
      let nx = -(uy+vy), ny = ux+vx; const m = Math.hypot(nx, ny); if(m < .2){ nx = -uy; ny = ux; } else { nx /= m; ny /= m; }
      const e = meia/Math.max(.55, nx*-uy + ny*ux);
      let ex = 0, ey = 0; if(ponta && !i){ ex = -ux*ponta; ey = -uy*ponta; } if(ponta && i === n-1){ ex = ux*ponta; ey = uy*ponta; }
      L[2*i] = b[0]+nx*e+ex; L[2*i+1] = b[1]+ny*e+ey; R[2*i] = b[0]-nx*e+ex; R[2*i+1] = b[1]-ny*e+ey;
    }
    const out = [];
    for(let i = 0; i < n-1; i += pedaco){
      const j = Math.min(n-1, i+pedaco), p = new Float32Array((j-i+1)*4); let q = 0;
      for(let k = i; k <= j; k++){ p[q++] = L[2*k]; p[q++] = L[2*k+1]; } for(let k = j; k >= i; k--){ p[q++] = R[2*k]; p[q++] = R[2*k+1]; }
      out.push(comCaixa(p));
    }
    return out;
  }
  function comCaixa(p){ let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for(let i = 0; i < p.length; i += 2){ if(p[i] < a) a = p[i]; if(p[i] > c) c = p[i]; if(p[i+1] < b) b = p[i+1]; if(p[i+1] > d) d = p[i+1]; } return {p, cx:(a+c)/2, cy:(b+d)/2, r:Math.hypot(c-a, d-b)/2}; }
  /* corta trechos compridos, para só desenhar o que está perto */
  function parte(ls, max){ const o = [ls[0]]; for(let i = 1; i < ls.length; i++){ const a = ls[i-1], b = ls[i], n = Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])/max); for(let k = 1; k <= n; k++) o.push([a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n]); } return o; }

  async function carrega(fonte, z, x, y){
    const ch = fonte + '/' + x + '/' + y; if(blocos.has(ch)) return; const bl = {fonte, x, y, z, pronto:false}; blocos.set(ch, bl);
    let d; try{ d = await visoes(fonte).tileCache.get({z, x, y}); }catch(e){ blocos.delete(ch); return; }
    const n = 2**z, P = p => { const lng = (x + p.x/512)/n*360 - 180, lat = Math.atan(Math.sinh(Math.PI*(1 - 2*(y + p.y/512)/n)))/RAD; return [X(lng), Y(lat)]; };
    let t0 = performance.now(); const folga = async () => { if(performance.now() - t0 > 4){ await new Promise(r => setTimeout(r)); t0 = performance.now(); } };   /* em fatias curtas, para não travar um quadro */
    if(fonte === 'locais'){ bl.pts = []; for(const f of d.get('locais') || []) if(f.props.g === 1 && f.props.n){ const [a, b] = P(f.geom[0][0]); bl.pts.push({id:f.props.k + a.toFixed(1) + b.toFixed(1), tipo:'local', k:f.props.k, n:f.props.n, x:a, y:b}); } bl.pronto = true; return; }
    bl.vias = {}; ORDEM.forEach(o => bl.vias[o] = {fio:[], miolo:[]}); bl.pe = []; bl.setas = []; bl.meio = []; bl.nomes = []; bl.eixos = []; bl.areas = []; bl.pts = [];
    /* os blocos se sobrepõem uns 70 m na emenda: o traço do meio e a seta ficam só no bloco onde caem, senão saem duplicados */
    const [bx0, by1] = P({x:0, y:0}), [bx1, by0] = P({x:512, y:512}), meu = (x, y) => x >= bx0 && x < bx1 && y > by0 && y <= by1;
    for(const f of d.get('ruas') || []){
      const tp = TIPO[f.props.k]; await folga();
      for(const g of f.geom){
        if(g.length < 2) continue; const ls = parte(g.map(P), 60);
        if(!tp){ if(f.props.k !== 'ferry') bl.pe.push(...fita(ls, f.props.k === 'track' ? 1.2 : .6, 12)); continue; }
        const larg = LARGURA[tp]*(f.props.l === 1 ? .65 : f.props.l === 2 ? .7 : 1), m = larg/2;
        bl.vias[tp].fio.push(...fita(ls, m + .28, 12)); bl.vias[tp].miolo.push(...fita(ls, m, 12, m*.6));
        if(f.props.a) continue;   /* só asfalto (canteiro apagado num terminal): não é rua, não puxa o trajeto */
        bl.eixos.push({ls, n:f.props.n || '', tp, m, o:f.props.o || 0, caixa:comCaixa(Float32Array.from(ls.flat()))});
        let ac = 0, tot = 0; for(let i = 1; i < ls.length; i++) tot += Math.hypot(ls[i][0]-ls[i-1][0], ls[i][1]-ls[i-1][1]);
        const passo = 36, k0 = Math.max(1, Math.round(tot/passo)), dd = tot/k0; let alvo = dd/2;
        for(let i = 1; i < ls.length; i++){ const a = ls[i-1], b = ls[i], L = Math.hypot(b[0]-a[0], b[1]-a[1]); if(!L) continue; const ux = (b[0]-a[0])/L, uy = (b[1]-a[1])/L;
          while(alvo <= ac + L && tot > 12){ const q = alvo - ac, x = a[0]+ux*q, y = a[1]+uy*q; alvo += dd; if(f.props.o && meu(x, y)) bl.setas.push({x, y, ux:ux*f.props.o, uy:uy*f.props.o}); }
          if(f.props.n && tp !== 'serv') for(let q = (20 - ac%20)%20; q < L; q += 20) bl.nomes.push({n:f.props.n, x:a[0]+ux*q, y:a[1]+uy*q});
          if(!f.props.o && tp !== 'serv') for(let q = (8 - ac%8)%8; q + 3 < L; q += 8) if(meu(a[0]+ux*(q+1.5), a[1]+uy*(q+1.5))) bl.meio.push(comCaixa(Float32Array.of(a[0]+ux*q-uy*.09, a[1]+uy*q+ux*.09, a[0]+ux*(q+3)-uy*.09, a[1]+uy*(q+3)+ux*.09, a[0]+ux*(q+3)+uy*.09, a[1]+uy*(q+3)-ux*.09, a[0]+ux*q+uy*.09, a[1]+uy*q-ux*.09)));
          ac += L; }
      }
    }
    const area = (camada, cor) => { for(const f of d.get(camada) || []){ const c = cor(f.props.k); if(c) for(const g of f.geom) if(g.length > 2) bl.areas.push({cor:c, anel:comCaixa(Float32Array.from(g.map(P).flat()))}); } };
    area('areas', k => ['urbano','comercio','militar','escola','saude','verde','cemiterio','praca'].includes(k) && k); area('agua', () => 'agua'); await folga();
    area('terminais', k => ({patio:'patio', grama:'grama', plataforma:'plat', predio:'predio'})[k]);
    for(const f of d.get('onibus') || []){ const k = f.props.k; if(k === 'pedagio' || k === 'ponto' && op.semPontos) continue; const [a, b] = P(f.geom[0][0]); bl.pts.push({id:k + a.toFixed(1) + b.toFixed(1), tipo:k, k, n:f.props.n, x:a, y:b, ...(k === 'ponto' && {ox:a, oy:b})}); }
    if(bl.eixos.length) calcada(bl.pts.filter(p => p.ox !== undefined), [bl]);
    bl.pronto = true; if(ro){ ro.faltaNome = 0; topologia(); calcada(); for(const p of proprios) marcas.delete(p.id); }
  }
  function pedeBlocos(px, py, raio){
    const lng = px/KX + LNG0, lat = py/KY + LAT0, dl = raio/KX, db = raio/KY;
    for(const [f, z] of [['base', 14], ['locais', 15]]){ const n = 2**z, tx = l => Math.floor((l+180)/360*n), ty = l => Math.floor((1 - Math.asinh(Math.tan(l*RAD))/Math.PI)/2*n);
      for(let x = tx(lng-dl); x <= tx(lng+dl); x++) for(let y = ty(lat+db); y <= ty(lat-db); y++) carrega(f, z, x, y); }
    if(blocos.size > 60) for(const [k, b] of blocos){ const n = 2**b.z, bx = X((b.x+.5)/n*360-180), by = Y(Math.atan(Math.sinh(Math.PI*(1-2*(b.y+.5)/n)))/RAD); if(b.pronto && Math.hypot(bx-px, by-py) > 6000) blocos.delete(k); }
  }

  /* ---------- rota: um ponto por metro, com cantos arredondados ---------- */
  function gauss(a, s){ const r = Math.ceil(s*2.6), k = []; let t = 0; for(let i = -r; i <= r; i++){ const v = Math.exp(-i*i/(2*s*s)); k.push(v); t += v; } const n = a.length, o = new Float64Array(n); for(let i = 0; i < n; i++){ let v = 0; for(let j = -r; j <= r; j++){ const q = i+j; v += k[j+r]*(q < 0 ? a[0] + (a[0]-a[Math.min(n-1, -q)]) : q >= n ? a[n-1] + (a[n-1]-a[Math.max(0, 2*n-2-q)]) : a[q]); } o[i] = v/t; } return o; }
  function rota(pts, extra){
    ex = Object.assign({pontos:[], controles:[], desvios:[], linhas:[]}, extra); frente = {em:1e9, via:''}; rastro = []; LAT0 = pts[0][0]; LNG0 = pts[0][1]; KX = 111320*Math.cos(LAT0*RAD); blocos.clear(); marcas.clear(); sel = null;
    const xs = [], ys = []; let resto = 0;
    for(let i = 1; i < pts.length; i++){ const ax = X(pts[i-1][1]), ay = Y(pts[i-1][0]), bx = X(pts[i][1]), by = Y(pts[i][0]), L = Math.hypot(bx-ax, by-ay); let q = resto; for(; q < L; q++){ xs.push(ax+(bx-ax)*q/L); ys.push(ay+(by-ay)*q/L); } resto = q - L; }
    const x = gauss(xs, 2.6), y = gauss(ys, 2.6), n = x.length, h = new Float64Array(n); let ant = 0;
    for(let i = 0; i < n; i++){ const a = Math.max(0, i-1), b = Math.min(n-1, i+1); let g = Math.atan2(x[b]-x[a], y[b]-y[a])/RAD; g = ant + ((g-ant)%360+540)%360 - 180; if(!i) g = Math.atan2(x[b]-x[a], y[b]-y[a])/RAD; h[i] = ant = g; }
    /* curvas de verdade: mudança de rumo num trecho curto */
    const cur = []; const dif = i => h[Math.min(n-1, i+14)] - h[Math.max(0, i-14)];
    for(let i = 5; i < n-5; i++){ const g = Math.abs(dif(i)); if(g < 26) continue; let melhor = i; while(i < n-5 && Math.abs(dif(i)) >= 26 && Math.sign(dif(i)) === Math.sign(dif(melhor))){ if(Math.abs(dif(i)) > Math.abs(dif(melhor))) melhor = i; i++; } const a = Math.max(0, melhor-22), b = Math.min(n-1, melhor+22); cur.push({d:melhor, g:h[b]-h[a]}); }
    ro = {x, y, n, h, hc:gauss(h, 9), curvas:curvas(cur), ev:[], via:new Array(Math.ceil(n/10)+1), eixo:new Array(Math.ceil(n/10)+1), faltaNome:0, fx:new Float64Array(n), fy:new Float64Array(n), fm:new Float64Array(n), fc:new Float64Array(n), mx:new Float64Array(n), my:new Float64Array(n), lx:new Float64Array(n), ly:new Float64Array(n)}; mao(0, n-1); desl.x = desl.y = 0; desl.novo = true;
    ro.ev = ro.curvas; versao++; pos.solto = null; cam.fora = 0; prontos(); pos.d = 0; pos.v = 0; pos.tem = false; cam.x = x[0]; cam.y = y[0]; cam.rumo = ro.hc[0]; cam.ang = angulo(0);
  }
  /* pontos, controles e desvios que a página manda junto com a rota */
  function prontos(){
    proprios = ex.pontos.map((p, i) => ({id:'p' + i + p.lat, tipo:'ponto', k:'ponto', n:p.nome || '', x:X(p.lng), y:Y(p.lat), ox:X(p.lng), oy:Y(p.lat)})).concat(ex.controles.map((p, i) => ({id:'c' + i + p.lat, tipo:'terminal', k:'controle', n:p.nome || '', x:X(p.lng), y:Y(p.lat)})));
    desv = ex.desvios.filter(g => g.length > 1).flatMap(g => fita(parte(g.map(p => [X(p[1]), Y(p[0])]), 60), 1.7, 12, 1)); calcada();
    tracos = ex.linhas.filter(l => l.g.length > 1).map(l => ({cor:l.cor, p:fita(parte(l.g.map(p => [X(p[1]), Y(p[0])]), 60), 1.5, 12, 1)}));   /* linhas abertas na lista, já do lado direito da via */
  }
  let proprios = [];
  /* ponto de ônibus fica a 1 m do meio-fio, do lado da rua em que foi marcado; em avenida de pistas separadas, o que caiu do lado do canteiro vai para a direita da pista (a mesma regra de gerador/pontos.py) */
  function calcada(lista = proprios, bls = [...blocos.values()].filter(b => b.pronto && b.eixos)){
    if(!lista.length) return; const eixos = []; for(const b of bls) for(const e of b.eixos) if(e.tp !== 'serv') eixos.push(e);
    for(const p of lista){ if(p.ox === undefined) continue; let m = 45, a = null;
      for(const e of eixos){ if(Math.hypot(e.caixa.cx-p.ox, e.caixa.cy-p.oy) > e.caixa.r+m) continue;
        for(let j = 1; j < e.ls.length; j++){ const u = e.ls[j-1], v = e.ls[j], vx = v[0]-u[0], vy = v[1]-u[1], L = Math.hypot(vx, vy); if(L < .01) continue; const t = lim(((p.ox-u[0])*vx+(p.oy-u[1])*vy)/(L*L), 0, 1), x = u[0]+vx*t, y = u[1]+vy*t, s = Math.hypot(x-p.ox, y-p.oy); if(s < m){ m = s; a = {e, x, y, dx:vx/L, dy:vy/L}; } } }
      if(!a) continue; let lado = (p.ox-a.x)*-a.dy + (p.oy-a.y)*a.dx > 0 ? 1 : -1; if(lado === a.e.o && canteiro(a, eixos)) lado = -lado;
      const k = lado*(a.e.m+1); p.x = a.x-a.dy*k; p.y = a.y+a.dx*k; p.frente = Math.atan2(a.dy*k, -a.dx*k)/RAD; }   /* frente: rumo do ponto para a rua, para virar o abrigo */
  }
  /* há, à esquerda desta pista, outra da mesma avenida em sentido contrário? nomes diferentes só valem até 25 m */
  function canteiro(a, eixos){
    const o = a.e.o, nx = -a.dy*o, ny = a.dx*o;
    return eixos.some(e => { if(!e.o || e === a.e || Math.hypot(e.caixa.cx-a.x, e.caixa.cy-a.y) > e.caixa.r+70) return false;
      for(let j = 1; j < e.ls.length; j++){ const u = e.ls[j-1], vx = e.ls[j][0]-u[0], vy = e.ls[j][1]-u[1], L = Math.hypot(vx, vy); if(L < .01 || (vx*a.dx+vy*a.dy)/L*e.o*o > -.8) continue;
        const det = vx*ny - vy*nx, ux = u[0]-a.x, uy = u[1]-a.y, r = (vx*uy - vy*ux)/det, t = (nx*uy - ny*ux)/det;   /* cruzamento do raio com o trecho */
        if(t >= 0 && t <= 1 && r > 1 && r < (e.n && e.n === a.e.n ? 70 : e.tp === a.e.tp ? 25 : 0)) return true; }
      return false; });
  }
  /* duas curvas seguidas para o mesmo lado, que somam meia-volta, são um retorno */
  function curvas(cs){
    const o = []; for(const c of cs){ const u = o[o.length-1]; if(u && c.d - u.ate < 48 && Math.sign(c.g) === Math.sign(u.g) && Math.abs(u.g + c.g) >= 145){ u.ate = c.d; u.g += c.g; u.tipo = 'retorno'; } else o.push({tipo:Math.abs(c.g) >= 145 ? 'retorno' : 'curva', de:c.d, ate:c.d, g:c.g, f:lim((Math.abs(c.g)-20)/25, .4, 1)}); } return o;
  }
  const giro = (a, b) => ((b-a)%360+540)%360 - 180, rumoDe = (a, b) => Math.atan2(b[0]-a[0], b[1]-a[1])/RAD;
  /* rotatórias e bifurcações: aparecem comparando a rota com as ruas em volta */
  /* rodovia: pelo nome (BR, MS, Rodovia, Anel) ou pelo tipo, desde que não seja avenida ou rua da cidade */
  const rodovia = e => /\b(BR|MS)[- ]?\d{3}\b|\brodovia\b|\banel rodovi/i.test(e.n || '') || (e.tp === 'auto' || e.tp === 'trunk') && !/^(avenida|av\.?|rua|r\.|travessa|alameda)\s/i.test(e.n || '');
  function topologia(){ if(ro.livre) return;
    const cel = new Map(), C = 24, ck = (x, y) => Math.floor(x/C) + ',' + Math.floor(y/C); for(let i = 0; i < ro.n; i += 4){ const k = ck(ro.x[i], ro.y[i]); if(!cel.has(k)) cel.set(k, []); cel.get(k).push(i); }
    /* índices da rota perto de um ponto; uma rota pode passar duas vezes pelo mesmo lugar */
    const perto = (p, raio) => { const c = []; for(let a = -1; a <= 1; a++) for(let b = -1; b <= 1; b++) c.push(...(cel.get(ck(p[0]+a*C, p[1]+b*C)) || [])); c.sort((a, b) => a-b); const o = []; let g = [];
      const fecha = () => { if(!g.length) return; let m = raio, q = -1; for(let i = Math.max(0, g[0]-4); i <= Math.min(ro.n-1, g[g.length-1]+4); i++){ const s = Math.hypot(ro.x[i]-p[0], ro.y[i]-p[1]); if(s < m){ m = s; q = i; } } if(q >= 0) o.push(q); }; for(const i of c){ if(g.length && i - g[g.length-1] > 20){ fecha(); g = []; } g.push(i); } fecha(); return o; };
    const zona = new Set(); for(let i = 0; i < ro.n; i += 20) for(let a = -5; a <= 5; a++) for(let c = -5; c <= 5; c++) zona.add(ck(ro.x[i]+a*C, ro.y[i]+c*C)); const naArea = p => zona.has(ck(p[0], p[1]));   /* até uns 120 m da rota */
    /* a simplificação do mapa pode ter tirado o vértice onde uma rua encosta na outra: recoloca */
    for(const b of blocos.values()){ if(!b.eixos || b.unido === ro) continue; const ex = b.eixos.filter(e => e.ls.some(naArea)); b.unido = ro;
      for(const e of ex) for(const p of [e.ls[0], e.ls[e.ls.length-1]]) for(const o of ex){ if(o === e || Math.hypot(o.caixa.cx-p[0], o.caixa.cy-p[1]) > o.caixa.r+2) continue;
        for(let j = 1; j < o.ls.length; j++){ const a = o.ls[j-1], q = o.ls[j], vx = q[0]-a[0], vy = q[1]-a[1], L2 = vx*vx+vy*vy || 1, t = ((p[0]-a[0])*vx+(p[1]-a[1])*vy)/L2; if(t <= 0 || t >= 1) continue; if(Math.hypot(a[0]+vx*t-p[0], a[1]+vy*t-p[1]) < 1.3 && Math.hypot(a[0]-p[0], a[1]-p[1]) > .05 && Math.hypot(q[0]-p[0], q[1]-p[1]) > .05){ o.ls.splice(j, 0, p); break; } } } }
    const nos = new Map(), chave = p => p[0].toFixed(2) + ',' + p[1].toFixed(2);
    for(const b of blocos.values()) if(b.eixos && b.vias) for(const e of b.eixos) e.ls.forEach((p, j) => { if(!naArea(p)) return; const k = chave(p); let n = nos.get(k); if(!n) nos.set(k, n = {p, v:[]}); n.v.push([e, j]); });
    const saidas = n => { const o = []; for(const [e, j] of n.v){ if(e.o !== -1 && j < e.ls.length-1) o.push([e, j, 1]); if(e.o !== 1 && j > 0) o.push([e, j, -1]); } return o; };
    const aneis = [], novos = [];
    for(const n of nos.values()){ if(n.v.length < 2 || !perto(n.p, 9).length || aneis.some(a => a.some(p => p === n.p || Math.hypot(p[0]-n.p[0], p[1]-n.p[1]) < .5))) continue;
      for(const ini of saidas(n)){ if(!ini[0].o) continue; const pts = [n.p]; let at = ini, L = 0, fechou = false, soma = 0;
        for(let q = 0; q < 90 && L < 460; q++){ const [e, j, s] = at, a = e.ls[j], b = e.ls[j+s]; L += Math.hypot(b[0]-a[0], b[1]-a[1]); if(b === n.p || chave(b) === chave(n.p)){ fechou = true; break; } pts.push(b); const nb = nos.get(chave(b)); if(!nb) break; let m = 65, pr = null; const r = rumoDe(a, b); for(const x of saidas(nb)){ if(!x[0].o) continue; const g = giro(r, rumoDe(b, x[0].ls[x[1]+x[2]])); if(g > -65 && g < m){ m = g; pr = x; } } if(!pr) break; soma += m; at = pr; }
        if(!fechou || L < 28 || pts.length < 5) continue; let A = 0; pts.forEach((p, i) => { const q = pts[(i+1)%pts.length]; A += p[0]*q[1] - q[0]*p[1]; }); if(Math.abs(A/2)*4*Math.PI/(L*L) > .8 && soma < -200){ aneis.push(pts); break; } }
    }
    for(const a of aneis){ /* trecho da rota em cima do anel */
      const dist = i => { let m = 99; for(let k = 0; k < a.length; k++){ const p = a[k], q = a[(k+1)%a.length], vx = q[0]-p[0], vy = q[1]-p[1], t = lim(((ro.x[i]-p[0])*vx+(ro.y[i]-p[1])*vy)/(vx*vx+vy*vy || 1), 0, 1); m = Math.min(m, Math.hypot(p[0]+vx*t-ro.x[i], p[1]+vy*t-ro.y[i])); } return m; };
      const cand = [...new Set(a.flatMap(p => perto(p, 12)))].sort((x, y) => x-y); let g = []; const grupos = []; for(const i of cand){ if(g.length && i - g[g.length-1] > 90){ grupos.push(g); g = []; } g.push(i); } if(g.length) grupos.push(g);
      for(const gr of grupos){ let de = -1, ate = -1; for(let i = Math.max(0, gr[0]-30); i <= Math.min(ro.n-1, gr[gr.length-1]+30); i++) if(dist(i) < 4.5){ if(de < 0) de = i; ate = i; } if(de < 0 || ate - de < 12) continue;
        /* a avenida que corta a rotatória pelo meio não dá a volta: segue como rua comum */
        if([...Array(ate-de).keys()].some(k => dist(de+k) > 10 && a.reduce((d, p, j) => { const q = a[(j+1)%a.length], y = ro.y[de+k]; return (p[1] > y) !== (q[1] > y) && ro.x[de+k] < (q[0]-p[0])*(y-p[1])/(q[1]-p[1]) + p[0] ? !d : d; }, false))) continue;
        const v = new Set(); for(const p of a){ const nb = nos.get(chave(p)); if(!nb) continue; if(!saidas(nb).some(x => x[0].tp !== 'serv' && !a.some(q => q === x[0].ls[x[1]+x[2]] || chave(q) === chave(x[0].ls[x[1]+x[2]])))) continue; const i = perto(p, 7).find(i => i > de+5 && i <= ate+9); if(i !== undefined) v.add(Math.round(i/7)); }
        novos.push({tipo:'rotatoria', de, ate, g:giro(ro.h[Math.max(0, de-22)], ro.h[Math.min(ro.n-1, ate+22)]), f:1, saida:Math.max(1, v.size)}); }
    }
    for(const n of nos.values()){ const sd = saidas(n); if(sd.length < 2 || !sd.some(x => rodovia(x[0]))) continue;   /* "na bifurcação" só em rodovia: na cidade atrapalha */
      for(const i of perto(n.p, 6)){ if(i < 14 || i > ro.n-24 || novos.some(e => e.tipo === 'rotatoria' && i > e.de-28 && i < e.ate+28)) continue; const ent = ro.h[i-12], sai = rumoDe([ro.x[i], ro.y[i]], [ro.x[i+20], ro.y[i+20]]);
        const ops = sd.map(([e, j, s]) => { let q = 0, k = j; while(k+s >= 0 && k+s < e.ls.length && q < 20){ q += Math.hypot(e.ls[k+s][0]-e.ls[k][0], e.ls[k+s][1]-e.ls[k][1]); k += s; } return {tp:e.tp, r:rumoDe(e.ls[j], e.ls[k])}; }); ops.sort((a, b) => Math.abs(giro(sai, a.r)) - Math.abs(giro(sai, b.r)));
        const meu = ops[0]; if(Math.abs(giro(sai, meu.r)) > 22) continue; const outra = ops.slice(1).find(o => { const rel = Math.abs(giro(ent, o.r)), ab = Math.abs(giro(meu.r, o.r)); return o.tp !== 'serv' && rel < 38 && ab > 7 && ab < 48 && !(Math.abs(giro(ent, meu.r)) < 10 && ORDEM.indexOf(o.tp) < ORDEM.indexOf(meu.tp)-1); });
        if(outra && !novos.some(e => Math.abs(e.de-i) < 30)) novos.push({tipo:'bifurca', de:i, ate:i+14, g:giro(outra.r, meu.r), f:1}); }
    }
    const cv = ro.curvas.filter(c => !novos.some(e => e.tipo === 'rotatoria' ? c.ate > e.de-40 && c.de < e.ate+40 : Math.abs(c.de-e.de) < 32 && Math.abs(c.g) < 60));
    const ev = cv.concat(novos.filter(e => e.tipo !== 'bifurca' || !cv.some(c => Math.abs(c.de-e.de) < 32))).sort((a, b) => a.de-b.de); for(const e of ev){ const v = ro.ev.find(o => Math.abs(o.de-e.de) < 30); if(v && v.ra) e.ra = Math.max(e.ra || 0, v.ra); } ro.ev = ev; versao++;
  }
  /* op.reta em linha reta; sobe devagar antes de curva, rotatória, bifurcação ou retorno, fica em op.curva durante e desce depois.
     Quanto mais rápido, mais cedo começa: pelo menos 130 m, ou 10 segundos antes. */
  function angulo(d){
    let m = 0; for(const e of ro.ev){ if(e.ate + 400 < d || e.de - 500 > d) continue; const quer = Math.max(130, pos.v*10); if(d > e.de - quer - 20) e.ra = Math.max(e.ra || 130, quer); const ra = e.ra || quer, de = e.de - 25; m = Math.max(m, e.f*(d < de ? suave(1 - (de-d)/(ra-25)) : d <= e.ate+12 ? 1 : suave(1 - (d-e.ate-12)/Math.max(70, ra*.5)))); }
    return op.reta + (op.curva-op.reta)*m;
  }
  /* sem linha: a mesma subida, pela distância até a próxima curva da rua */
  function rampa(dt){
    const ra = Math.max(130, pos.v*10), m = suave(1 - (frente.em-25)/(ra-25)); cam.m = (cam.m || 0) + (m-(cam.m || 0))*Math.min(1, dt*(m > (cam.m || 0) ? 3 : .7));
    return op.reta + (op.curva-op.reta)*cam.m;
  }
  const em = (a, d) => { d = lim(d, 0, a.length-1.001); const i = d|0; return a[i] + (a[i+1]-a[i])*(d-i); };
  /* nome da rua em cada trecho da rota */
  /* a faixa do trajeto ocupa do meio da rua até perto do meio-fio direito. ro.eixo guarda, a cada 10 m, onde fica o meio da rua (c, metros à direita do traçado) e a meia largura dela (m) */
  const desl = {x:0, y:0, novo:true}, FOLGA = .35;
  /* traçado da posição escolhida: direita (padrão), meio da rua (0) ou esquerda (negativo). A linha e o veículo usam o mesmo */
/* lado: 1 direita, 0 meio, -1 esquerda. Ao trocar de posição ele desliza de um para o outro (em anda), sem pulo */
  let ladoF = null; const ladoAlvo = () => op.faixa === undefined || op.faixa > 0 ? 1 : op.faixa < 0 ? -1 : 0;
  const naFaixa = (d, r, m, l) => { const f = ladoF === null ? ladoAlvo() : ladoF; if(!m || f >= 1) return em(r, d); if(f <= -1) return em(l, d); const c = em(m, d); return f ? c + (em(f > 0 ? r : l, d) - c)*Math.abs(f) : c; };
  const fxEm = d => naFaixa(d, ro.fx, ro.mx, ro.lx), fyEm = d => naFaixa(d, ro.fy, ro.my, ro.ly);
  function mao(i0, i1){
    const n = ro.n, a = Math.max(0, i0-10), b = Math.min(n-1, i1+10), px = [[], [], []], py = [[], [], []], K = ro.eixo;
    for(let i = a; i <= b; i++){ const q = i/10; let c = 0, m = 0, t = 0; for(let k = Math.max(0, Math.floor(q)-4); k <= Math.min(K.length-1, Math.floor(q)+5); k++){ const e = K[k]; if(!e) continue; const g = Math.exp(-(k-q)*(k-q)/2.6); c += e.c*g; m += e.m*g; t += g; } if(t > 0){ c /= t; m /= t; } else { c = 0; m = 4; }
      const w = Math.max(1.6, m-FOLGA), h = ro.h[i]*RAD, ch = Math.cos(h), sh = Math.sin(h); ro.fc[i] = c; ro.fm[i] = w/2; for(let q = 0; q < 3; q++){ const d = c + (1-q)*w/2; px[q].push(ro.x[i]+ch*d); py[q].push(ro.y[i]-sh*d); } }
    [[ro.fx, ro.fy], [ro.mx, ro.my], [ro.lx, ro.ly]].forEach(([ax, ay], q) => { const sx = gauss(px[q], 2.6), sy = gauss(py[q], 2.6); for(let i = i0 === 0 ? 0 : a+8; i <= (b === n-1 ? b : b-8); i++){ ax[i] = sx[i-a]; ay[i] = sy[i-a]; } });
  }
  function nomeia(max){
    if(!ro || ro.livre) return; const fim = ro.via.length; let k0 = 1e9, k1 = -1;
    for(let c = 0; c < max && ro.faltaNome < fim; ro.faltaNome++){
      const k = ro.faltaNome; if(ro.via[k] !== undefined && ro.eixo[k]) continue; const i = Math.min(ro.n-1, k*10), x = ro.x[i], y = ro.y[i], hx = Math.sin(ro.h[i]*RAD), hy = Math.cos(ro.h[i]*RAD); let m = 14, nome, me = 12, eixo; c++;
      for(const b of blocos.values()) if(b.pronto && b.eixos) for(const e of b.eixos){ if(Math.hypot(e.caixa.cx-x, e.caixa.cy-y) > e.caixa.r+14) continue;
        for(let j = 1; j < e.ls.length; j++){ const a = e.ls[j-1], q = e.ls[j], vx = q[0]-a[0], vy = q[1]-a[1], L = Math.hypot(vx, vy); if(!L) continue; const t = lim(((x-a[0])*vx+(y-a[1])*vy)/(L*L), 0, 1), ex = a[0]+vx*t-x, ey = a[1]+vy*t-y, dt = Math.hypot(ex, ey), al = (vx*hx+vy*hy)/L, s = dt + (1-Math.abs(al))*40; if(e.n && s < m){ m = s; nome = e.n; }
          const se = s + (e.o && al*e.o < 0 ? 10 : 0); if(Math.abs(al) > .92 && se < me){ me = se; eixo = {c:ex*hy - ey*hx, m:e.m}; } } }
      if(nome && ro.via[k] === undefined) ro.via[k] = nome; if(eixo && !ro.eixo[k]){ ro.eixo[k] = eixo; k0 = Math.min(k0, k); k1 = Math.max(k1, k); }
    }
    if(k1 >= 0) mao(Math.max(0, (k0-5)*10), Math.min(ro.n-1, (k1+5)*10));
  }
  const viaEm = d => { if(!ro) return ''; if(ro.ev.some(e => e.tipo === 'rotatoria' && d > e.de+4 && d < e.ate-2)) return 'Rotatória'; const k = lim(Math.round(d/10), 0, ro.via.length-1); for(let j = 0; j < 4; j++){ if(ro.via[k+j]) return ro.via[k+j]; if(ro.via[k-j]) return ro.via[k-j]; } return ''; };

  /* ---------- posição: entre um sinal do GPS e outro, segue pela rota na velocidade medida ---------- */
  function posicao(lat, lng, vel, t){
    if(!ro) return; const x = X(lng), y = Y(lat), esp = pos.dm + pos.v*lim(((t === undefined ? performance.now() : t)-pos.tm)/1000, 0, 5); let m = 1e9, d = 0;   /* esp: onde deveria estar; evita pular para a outra pista num retorno */
    const a = pos.tem ? Math.max(0, (pos.d|0)-60) : 0, b = pos.tem ? Math.min(ro.n-1, (pos.d|0)+250) : ro.n-1;
    for(let i = a; i <= b; i++){ const s = Math.hypot(ro.x[i]-x, ro.y[i]-y) + (pos.tem ? Math.abs(i-esp)*.12 : i*.01); if(s < m){ m = s; d = i; } }
    if(m > (pos.tem ? 90 : 60)) return; pos.dm = d; pos.tm = t === undefined ? performance.now() : t; pos.vm = vel; if(!pos.tem){ pos.d = d; pos.v = vel; pos.tem = true; } pos.fora = m;
  }
  /* sem linha para seguir: a câmera acompanha o GPS, com os mesmos ângulos. O que vem pela frente sai da própria rua */
  let frente = {em:1e9, via:''}, rastro = [];
  function livre(s, extra){
    if(!ro || !ro.livre || Math.hypot(X(s.lng), Y(s.lat)) > 150000){ rota([[s.lat, s.lng], [s.lat+.0002, s.lng]], extra); ro.livre = true; cam.fora = 1; if(Number.isFinite(s.rumo)) cam.rumo = s.rumo; pos.solto = null; cam.x = X(s.lng); cam.y = Y(s.lat); tSel = 0; }
    sinal({...s, andou:0, total:1, na:false, rumo:Number.isFinite(s.rumo) ? s.rumo : pos.solto ? undefined : cam.rumo});
  }
  /* rua em que se está (x, y, rumo em graus): a mais perto que combina com o rumo e com a mão */
  function ruaEm(x, y, h, raio, alinha, menos){
    const hx = Math.sin(h*RAD), hy = Math.cos(h*RAD); let m = raio, a = null;
    for(const b of blocos.values()) if(b.pronto && b.eixos) for(const e of b.eixos){ if(e === menos || Math.hypot(e.caixa.cx-x, e.caixa.cy-y) > e.caixa.r+raio) continue;
      for(let j = 1; j < e.ls.length; j++){ const u = e.ls[j-1], vx = e.ls[j][0]-u[0], vy = e.ls[j][1]-u[1], L = Math.hypot(vx, vy); if(L < .01) continue; const al = (vx*hx+vy*hy)/L; if(Math.abs(al) < alinha || e.o && al*e.o < 0) continue;
        const t = lim(((x-u[0])*vx+(y-u[1])*vy)/(L*L), 0, 1), s = Math.hypot(u[0]+vx*t-x, u[1]+vy*t-y) + (1-Math.abs(al))*raio*.8 + (e.tp === 'serv' ? 3 : 0); if(s < m){ m = s; a = {e, j, t, dir:al > 0 ? 1 : -1}; } } }
    return a;
  }
  function olhaFrente(){
    const so = pos.solto; if(!so) return; const ult = rastro[rastro.length-1]; if(!ult || Math.hypot(so.x-ult[0], so.y-ult[1]) > 4){ rastro.push([so.x, so.y, so.h]); if(rastro.length > 8) rastro.shift(); }
    let q = ruaEm(so.x, so.y, so.h, 16, .8); if(!q){ frente = {em:1e9, via:frente.via}; return; }
    const via = q.e.n || '', vai = Math.max(160, pos.vm*11 + 60), hs = []; let ac = 0, seg = null, p = null, fim = 1e9;
    for(let volta = 0; volta < 40 && ac < vai; volta++){   /* segue pela rua, sempre pela continuação mais reta */
      const ls = q.e.ls, a = ls[q.j-1], b = ls[q.j]; if(!p) p = [a[0]+(b[0]-a[0])*q.t, a[1]+(b[1]-a[1])*q.t];
      let j = q.dir > 0 ? q.j : q.j-1; for(; j >= 0 && j < ls.length && ac < vai; j += q.dir){ const L = Math.hypot(ls[j][0]-p[0], ls[j][1]-p[1]); if(L > .3){ seg = rumoDe(p, ls[j]); for(let k = Math.ceil(ac/4)*4; k < ac+L; k += 4) hs[k/4] = seg; ac += L; } p = ls[j]; }
      if(ac >= vai) break; const h = seg === null ? so.h : seg, n = ruaEm(p[0]+Math.sin(h*RAD)*1.5, p[1]+Math.cos(h*RAD)*1.5, h, 7, .35, q.e); if(!n){ fim = ac; break; }
      q = n; const c = q.e.ls[q.j-1], d = q.e.ls[q.j]; p = [c[0]+(d[0]-c[0])*q.t, c[1]+(d[1]-c[1])*q.t];
    }
    let em = fim < 1e9 ? Math.max(0, fim-14) : 1e9; for(let i = 0; i+7 < hs.length; i++) if(Math.abs(giro(hs[i], hs[i+7])) >= 26){ em = Math.min(em, i*4); break; }
    if(rastro.length > 2 && Math.abs(giro(rastro[0][2], so.h)) >= 26) em = 0;
    frente = {em, via};
  }
  /* a página já sabe onde o veículo está na linha: andou (m) de total (m). na=false: fora da linha, mostra a posição do GPS */
  function sinal(s){
    if(!ro) return; const t = s.t === undefined ? performance.now() : s.t; pos.vm = s.vel || 0; pos.tm = t; pos.dm = lim(s.andou/s.total, 0, 1)*(ro.n-1);
    if(!pos.tem){ pos.d = pos.dm; pos.v = pos.vm; pos.tem = true; if(cam.fora < .01) cam.rumo = cam.norte ? 0 : em(ro.hc, pos.d); }
    const x = X(s.lng), y = Y(s.lat), h = Number.isFinite(s.rumo) ? s.rumo : null; pos.na = s.na !== false;
    if(!pos.solto) pos.solto = {x, y, h:h === null ? em(ro.h, pos.d) : h}; Object.assign(pos.solto, {ax:x, ay:y, t, hv:h === null ? pos.solto.h : h});
  }
  function anda(dt, agora){
    const so = pos.solto; if(so && so.t !== undefined){ const q = Math.min(2.2, (agora-so.t)/1000)*pos.vm, a = so.hv*RAD, k = 1-Math.exp(-dt/.5), tx = so.ax+Math.sin(a)*q, ty = so.ay+Math.cos(a)*q; if(Math.hypot(tx-so.x, ty-so.y) > 150){ so.x = tx; so.y = ty; } else { so.x += (tx-so.x)*k; so.y += (ty-so.y)*k; } so.h += (((so.hv-so.h)%360+540)%360-180)*Math.min(1, dt*3); }
    const quer = so && pos.na === false ? 1 : 0; cam.fora += (quer-cam.fora)*Math.min(1, dt*2.5); if(Math.abs(quer-cam.fora) < .002) cam.fora = quer;
    if(!pos.tem) return; pos.v += (pos.vm-pos.v)*Math.min(1, dt*1.6);
    const alvo = pos.dm + pos.v*Math.min(3, (agora-pos.tm)/1000); let dv = pos.v + (alvo-pos.d)*.7;
    if(Math.abs(alvo-pos.d) > 120) pos.d = alvo; else pos.d += Math.max(0, dv)*dt;   /* nunca anda para trás */
    pos.d = lim(pos.d, 0, ro.n-2);
  }

  /* ---------- câmera ---------- */
  const veic = {x:0, y:0, h:0};
  let S = 1, F = 760, CX = 0, CY = 0, se = 0, co = 1, sr = 0, cr = 1, PERTO = -1, LONGE = 500;
  function camera(dt){
    /* mola sem balanço: a velocidade do zoom nunca muda de repente */
    const w = cam.rapido ? 18 : 6.5, e = cam.z - cam.alvoZ; const ex = Math.exp(-w*dt), q = (cam.vz + w*e)*dt; cam.z = cam.alvoZ + (e+q)*ex; cam.vz = (cam.vz - w*q)*ex;
    const f = cam.fora, so = pos.solto; veic.x = em(ro.x, pos.d); veic.y = em(ro.y, pos.d); veic.h = em(ro.h, pos.d); let alvo = em(ro.hc, pos.d+5);
    if(f > 0){ veic.x += (so.x-veic.x)*f; veic.y += (so.y-veic.y)*f; veic.h += giro(veic.h, so.h)*f; alvo += giro(alvo, so.h)*f; }
    /* o veículo anda no meio da faixa; faixa 0: no meio da rua, faixa negativa: do lado esquerdo */
    { const a = ladoAlvo(); ladoF = ladoF === null || desl.novo || Math.abs(a-ladoF) < .01 ? a : ladoF + (a-ladoF)*(1-Math.exp(-dt*2.4)); }
    { const dx = fxEm(pos.d) - em(ro.x, pos.d), dy = fyEm(pos.d) - em(ro.y, pos.d);
      const k = desl.novo ? 1 : 1-Math.exp(-dt*5); desl.novo = false; desl.x += (dx-desl.x)*k; desl.y += (dy-desl.y)*k; veic.x += desl.x*(1-f); veic.y += desl.y*(1-f); }
    cam.x = veic.x; cam.y = veic.y; cam.ang += (((f > 0 ? rampa(dt) : 0)*f + angulo(pos.d)*(1-f)) - cam.ang)*Math.min(1, dt*3); cam.rumo += (cam.norte ? giro(cam.rumo, 0) : giro(cam.rumo, alvo))*Math.min(1, dt*5);
    quadro();
  }
  function quadro(){
    S = 256*2**cam.z/(40075016.7*Math.cos(LAT0*RAD)); CX = W/2; CY = H*(op.centro || (W > H ? .7 : .66)); F = Math.max(1.2*H, CY*Math.tan(Math.max(op.curva, cam.ang)*RAD)*1.42);   /* lente escolhida para o horizonte ficar sempre acima da tela: o chão cobre tudo, sem vazio */
    se = Math.sin(cam.ang*RAD); co = Math.cos(cam.ang*RAD); sr = Math.sin(cam.rumo*RAD); cr = Math.cos(cam.rumo*RAD);
    PERTO = -.72*F/se/S; LONGE = 1.06*CY*F/(F*co - CY*se)/S;   /* distância que aparece no topo da tela */
  }
  const RX = (x, y) => (x-cam.x)*cr - (y-cam.y)*sr, RY = (x, y) => (x-cam.x)*sr + (y-cam.y)*cr;   /* direita e frente, em metros */
  const proj = (x, y) => { const f = RY(x, y); if(f < PERTO) return null; const k = F/(F + f*S*se); return [CX + RX(x, y)*S*k, CY - f*S*co*k, k, f]; };
  const visivel = (g, longe) => { const f = RY(g.cx, g.cy); if(f + g.r < PERTO || f - g.r > longe) return false; const k = F/(F + Math.max(PERTO, f + g.r)*S*se); return (Math.abs(RX(g.cx, g.cy)) - g.r)*S*k < W/2 + 20; };
  /* separa de tempos em tempos o que está por perto, com folga; cada quadro só olha essa lista curta */
  let sel = null;
  function separa(){
    const lg = LONGE*1.2, serve = g => { const f = RY(g.cx, g.cy), r = g.r + 40; if(f + r < PERTO*1.3 || f - r > lg) return false; const m = Math.max(0, f + r); return Math.abs(RX(g.cx, g.cy)) - r < (W/2)*(F/S + m*se)/F*1.15 + m*.15; };
    const ruaPerto = {}; sel = {longe:LONGE, rumo:cam.rumo, x:cam.x, y:cam.y, vias:ruaPerto, pe:[], meio:[], areas:[], setas:[], n:0}; ORDEM.forEach(o => ruaPerto[o] = {fio:[], miolo:[]});
    for(const b of blocos.values()){ if(!b.pronto || !b.vias) continue; sel.n++; for(const o of ORDEM){ for(const g of b.vias[o].fio) if(serve(g)) ruaPerto[o].fio.push(g); for(const g of b.vias[o].miolo) if(serve(g)) ruaPerto[o].miolo.push(g); }
      for(const g of b.pe) if(serve(g)) sel.pe.push(g); for(const g of b.meio) if(Math.hypot(g.cx-cam.x, g.cy-cam.y) < 1400/S + 60) sel.meio.push(g); for(const a of b.areas) if(serve(a.anel)) sel.areas.push(a); for(const a of b.setas) if(Math.hypot(a.x-cam.x, a.y-cam.y) < 2600/S + 60) sel.setas.push(a); }
  }
  const velha = () => !sel || LONGE > sel.longe*1.12 || Math.abs(cam.rumo-sel.rumo) > 6 || Math.hypot(cam.x-sel.x, cam.y-sel.y) > 25;
  /* acrescenta um polígono do chão ao caminho, cortado no plano perto da câmera */
  const bx = new Float64Array(4096), by = new Float64Array(4096);
  function chao(p){
    let n = p.length >> 1, corta = false; if(n > 4000) n = 4000;
    for(let i = 0; i < n; i++){ const x = p[2*i]-cam.x, y = p[2*i+1]-cam.y; bx[i] = x*cr - y*sr; const f = by[i] = x*sr + y*cr; if(f < PERTO) corta = true; }
    let ini = true; const pt = (r, f) => { const k = S*F/(F + f*S*se), a = CX + r*k, b = CY - f*co*k; if(ini){ ctx.moveTo(a, b); ini = false; } else ctx.lineTo(a, b); };
    if(!corta) for(let i = 0; i < n; i++) pt(bx[i], by[i]);
    else for(let i = 0; i < n; i++){ const j = (i+1)%n, a = by[i] >= PERTO, b = by[j] >= PERTO; if(a) pt(bx[i], by[i]); if(a !== b){ const t = (PERTO-by[i])/(by[j]-by[i]); pt(bx[i]+(bx[j]-bx[i])*t, PERTO); } }
    if(!ini) ctx.closePath();
  }
  const pinta = (cor, a) => { ctx.globalAlpha = a === undefined ? 1 : a; ctx.fillStyle = cor; ctx.fill('nonzero'); ctx.globalAlpha = 1; };
  function seta(x, y, ux, uy, L, l){   /* seta pintada no chão */
    const q = [[-.5,-.16],[.08,-.16],[.08,-.5],[.5,0],[.08,.5],[.08,.16],[-.5,.16]], p = new Float32Array(14); q.forEach(([a, b], i) => { p[2*i] = x + ux*a*L - uy*b*l; p[2*i+1] = y + uy*a*L + ux*b*l; }); chao(p);
  }
  function fitaRota(a, b, meia){   /* pedaço da rota entre as distâncias a e b */
    const L = [], R = []; const poe = d => { const x = fxEm(d), y = fyEm(d), h = em(ro.h, d)*RAD, m = meia(d), s = Math.sin(h)*m, c = Math.cos(h)*m; L.push(x-c, y+s); R.push(x+c, y-s); };
    poe(a); for(let i = Math.ceil(a+.01); i < b; i += (i - pos.d < 130 ? 1 : 4 - i%4)) poe(i); poe(b);
    const p = new Float32Array(L.length*2); p.set(L); for(let i = 0; i < R.length; i += 2){ p[L.length+i] = R[R.length-2-i]; p[L.length+i+1] = R[R.length-1-i]; } chao(p);
  }

  /* ---------- placas: imagens prontas, que deslizam junto com o chão e entram e saem aos poucos ---------- */
  const imgs = new Map(), marcas = new Map(); let tSel = 0;
  function placa(txt, forte){
    const ch = nv + (forte ? 'f' : 'c') + dprMax + txt; let i = imgs.get(ch); if(i) return i; if(imgs.size > 400) imgs.clear();
    const e = dprMax*1.25, px = forte ? 15 : 13, c = document.createElement('canvas'), x = c.getContext('2d'), f = (forte ? '700 ' : '600 ') + px + 'px ' + FONTE; x.font = f; const s = texto26(txt), w = Math.ceil(x.measureText(s).width) + (forte ? 24 : 16), h = px + (forte ? 15 : 10);
    c.width = (w+8)*e; c.height = (h+8)*e; x.scale(e, e); x.translate(4, 3); x.font = f; x.shadowColor = '#0006'; x.shadowBlur = 3*e; x.shadowOffsetY = e; x.beginPath(); x.roundRect(0, 0, w, h, forte ? h/2 : 6); x.fillStyle = forte ? mist('#1558c9', '#2f6fe0', nv) : mist('#ffffff', '#24364d', nv); x.fill(); x.shadowColor = 'transparent';
    x.fillStyle = forte ? '#fff' : nv >= .65 ? '#f2f6ff' : '#1b1e23'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w/2, h/2 + .5); i = {c, w:w+8, h:h+8}; imgs.set(ch, i); return i;
  }
  /* nome de rua: balão de conversa com a ponta em cima da rua de que ele fala. Perto da borda o balão se afasta dela e a ponta fica. Devolve [x0, y0, x1, y1, im] */
  const PONTA = 13;
  /* o corpo do balão escorrega para o lado (dx) quando falta lugar; a ponta continua na rua, até no cantinho */
  function caixaRua(m, dx = m.dx || 0){ const im = placa(m.n), e = m.e, [x, y] = m.p, w = im.w*e/2, cx = w*2 > W-12 ? W/2 : lim(x+dx, w+6, W-w-6); return [cx-w, y-PONTA*e-(im.h-5)*e, cx+w, y, im]; }
  function balaoRua(m){
    const [x0, y0, x1, y, im] = caixaRua(m), e = m.e, x = m.p[0], b = y-PONTA*e-.6, bx = lim(x, x0+14*e, x1-14*e);
    ctx.strokeStyle = mist('#5f6b7a', '#a9bedb', nv); ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.roundRect(x0+4*e, y0+3*e, (im.w-8)*e, (im.h-8)*e, 6*e); ctx.moveTo(bx-7*e, b); ctx.lineTo(x, y); ctx.lineTo(bx+7*e, b); ctx.stroke();   /* contorno: a ponta aparece também em cima de rua clara */
    ctx.drawImage(im.c, x0, y0, im.w*e, im.h*e);
    ctx.fillStyle = mist('#ffffff', '#24364d', nv); ctx.beginPath(); ctx.moveTo(bx-7*e, b); ctx.lineTo(bx+7*e, b); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  }
  function simbolo(k){ const ch = 'i' + k + noite; let i = imgs.get(ch); if(i) return i; const e = dprMax*1.6, c = document.createElement('canvas'), x = c.getContext('2d');
    if(k === 'semaforo'){ c.width = 14*e; c.height = 30*e; x.scale(e, e); x.fillStyle = '#20262f'; x.strokeStyle = '#ffffffd0'; x.lineWidth = 1.2; x.beginPath(); x.roundRect(1, 1, 12, 28, 4); x.fill(); x.stroke(); ['#ff5a52','#ffc531','#35c759'].forEach((q, j) => { x.fillStyle = q; x.beginPath(); x.arc(7, 7+j*8, 3, 0, 7); x.fill(); }); i = {c, w:14, h:30}; }
    else if(k === 'controle'){ c.width = c.height = 28*e; x.scale(e, e); x.beginPath(); x.arc(14, 14, 12.5, 0, 7); x.fillStyle = '#7c3aed'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.stroke(); x.beginPath(); x.moveTo(8.5, 14.5); x.lineTo(12.5, 18.5); x.lineTo(19.5, 10); x.lineWidth = 2.6; x.lineCap = x.lineJoin = 'round'; x.stroke(); i = {c, w:28, h:28}; }
    else { c.width = c.height = 28*e; x.scale(e, e); x.translate(14, 14); icone(x, k, 12.5, noite); i = {c, w:28, h:28}; } imgs.set(ch, i); return i; }
  function escolhe(){   /* 4 vezes por segundo: o que merece placa agora. A posição de cada uma no mundo é fixa. */
    const atual = cam.fora < .5 ? viaEm(pos.d+12) : ro.livre ? frente.via : '', quer = new Set(), alc = lim(3200/S, 70, 420), porNome = new Map();
    for(const [id, m] of marcas) if(m.tipo === 'rua'){ const f = RY(m.x, m.y), p = f > -4 && f < alc && m.n !== atual && proj(m.x, m.y); if(p && p[0] > 6 && p[0] < W-6){ quer.add(id); porNome.set(m.n, {m, s:-1e9}); } }
    for(const b of blocos.values()){ if(!b.pronto) continue;
      if(b.nomes) for(const a of b.nomes){ if(a.n === atual) continue; const f = RY(a.x, a.y); if(f < 12 || f > alc*.9) continue; const r = Math.abs(RX(a.x, a.y)); if(r > 70 && r > f*.8) continue; const c = porNome.get(a.n), s = Math.abs(r-20) + f*.35; if(!c || s < c.s) { const p = proj(a.x, a.y); if(p && p[0] > 14 && p[0] < W-14) porNome.set(a.n, {m:{tipo:'rua', n:a.n, x:a.x, y:a.y}, s}); } }
      if(b.pts) for(const a of b.pts) pt(a); }
    for(const a of proprios) pt(a);
    function pt(a){ const f = RY(a.x, a.y); if(f < -20 || f > (a.tipo === 'local' ? alc*.55 : alc*.8)) return; const p = proj(a.x, a.y); if(!p || p[0] < -20 || p[0] > W+20) return; quer.add(a.id); if(!marcas.has(a.id)) marcas.set(a.id, {...a, a:0, an:0}); }
    for(const [n, {m}] of porNome){ const id = 'rua' + n + m.x.toFixed(0) + '_' + m.y.toFixed(0); quer.add(id); if(!marcas.has(id)) marcas.set(id, {...m, id, a:0}); }
    for(const [id, m] of marcas) m.quer = quer.has(id);
  }
  /* ponto de ônibus: o abrigo em 3D (op.ponto3d), em tamanho real de perto e nunca menor que 46 px. Sem o modelo, fica a placa */
  function abrigo(m){
    if(m.tipo !== 'ponto' || !op.ponto3d || m.frente === undefined) return false;
    m.img3d = op.ponto3d(giro(cam.rumo, m.frente), 90-cam.ang, Math.hypot(m.x-veic.x, m.y-veic.y), m.img3d) || m.img3d; if(!m.img3d) return false;
    m.lado = Math.max(46*m.e, 6.4*S*m.p[2]);
    const r = 1.25*m.lado/(6.4*S*m.p[2]) - .6, h = m.frente*RAD, q = proj(m.x-Math.sin(h)*r, m.y-Math.cos(h)*r); if(q){ m.p[0] = q[0]; m.p[1] = q[1]; }   /* recua para a calçada: o abrigo não entra na pista */
    return true;
  }
  let nomeVia = '', nomeAnt = '', trocaNome = 1;
  function placas(dt){
    const lista = []; for(const [id, m] of marcas){ const p = proj(m.x, m.y); if(!p || p[1] > H+60 || !m.quer && m.a <= 0){ if(!m.quer || !p) marcas.delete(id); continue; } m.p = p; lista.push(m); }
    const pr = {ponto:0, terminal:0, rua:1, semaforo:2, local:3}, ocup = []; lista.sort((a, b) => pr[a.tipo]-pr[b.tipo] || a.p[3]-b.p[3]);
    /* nome da via atual: preso à rota, sempre à mesma distância à frente */
    const nv = ro.livre ? frente.via : viaEm(pos.d+12); if(nv && nv !== nomeVia){ nomeAnt = nomeVia; nomeVia = nv; trocaNome = 0; } trocaNome = Math.min(1, trocaNome + dt*2.5);
    let pn = null; if(op.nomeFora) ocup.push(...op.nomeFora);   /* a página escreve o nome da via e o da próxima: aqui só se reserva o lugar deles [[x0, y0, x1, y1], ...] */
    else if(nomeVia && (cam.fora < .5 || ro.livre)){ const df = Math.max(op.nomeAFrente, 95/S/co*.8), a = veic.h*RAD, q = ro.livre ? proj(veic.x+Math.sin(a)*df, veic.y+Math.cos(a)*df) : proj(fxEm(pos.d+df), fyEm(pos.d+df)); if(q){ const im = placa(nomeVia, true), w = im.w/2; pn = [lim(q[0], w+6, W-w-6), q[1]]; ocup.push([pn[0]-w, pn[1]-im.h, pn[0]+w, pn[1]]); } }
    ocup.push([CX-34, CY-40, CX+34, CY+34]);
    const bate = (b, f) => ocup.some(o => o[0] < b[2]-f && o[2] > b[0]+f && o[1] < b[3]-f && o[3] > b[1]+f);
    for(const m of lista){
      const e = lim(.45 + m.p[2]*.6, .55, 1.25); m.e = e; const em3d = m.em3d = abrigo(m), [x, y] = m.p; let some = 1 - suave((m.p[3]*S/H - 2.4)/1.2);
      if(m.tipo === 'rua'){ const desvio = l => l*Math.max(0, placa(m.n).w*e/2 - 9*e), folga = m.a > .3 ? 6 : -4, l = m.quer ? [m.vira || 0, 0, 1, -1].find(l => !bate(caixaRua(m, desvio(l)), folga)) : undefined;
        m.ok = l !== undefined; if(m.ok){ m.vira = l; ocup.push(caixaRua(m, desvio(l))); } const alvo = desvio(m.vira || 0); m.dx = m.a > 0 ? (m.dx || 0) + (alvo-(m.dx || 0))*Math.min(1, dt*6) : alvo; }
      else if(em3d){ const s = m.lado*.36, b = [x-s, y-s, x+s, y+s*.4]; m.ok = m.quer; m.alto = m.lado*.36 + 5; if(m.ok) ocup.push(b);
        const it = m.ok && m.n && m.p[3] < 2600/S && placa(m.n); let okn = false; if(it){ const w = it.w*e*.45, t = y-m.alto, c = [x-w, t-it.h*e*.9, x+w, t]; okn = !bate(c, m.an > .3 ? 6 : -3); if(okn) ocup.push(c); } m.an = lim(m.an + (okn ? dt : -dt)*3.5, 0, 1); }
      else { const im = simbolo(m.k), alto = (m.tipo === 'local' ? 4 : 20)*e, r = im.w*e/2, b = [x-r, y-alto-im.h*e, x+r, y]; m.alto = alto; m.ok = m.quer && !bate(b, m.a > .3 ? 7 : 0); if(m.ok) ocup.push(b);
        const nm = m.ok && m.n && m.tipo !== 'semaforo' && m.p[3] < 2600/S; let okn = false; if(nm){ const it = placa(m.n), w = it.w*e*.45, t = y-alto-im.h*e, c = [x-w, t-it.h*e*.9, x+w, t]; okn = !bate(c, m.an > .3 ? 6 : -3); if(okn) ocup.push(c); } m.an = lim(m.an + (okn ? dt : -dt)*3.5, 0, 1); }
      m.a = lim(m.a + (m.ok ? dt : -dt)*3.5, 0, 1); m.some = some;
    }
    lista.sort((a, b) => b.p[3]-a.p[3]);
    for(const m of lista){ const a = suave(m.a)*m.some, [x, y] = m.p, e = m.e; if(a <= .01) continue; ctx.globalAlpha = a;
      if(m.tipo === 'rua'){ balaoRua(m); continue; }
      if(m.em3d){ const l = m.lado; ctx.drawImage(m.img3d, x-l/2, y-l/2-l*se/6.4, l, l); if(m.an > 0){ const it = placa(m.n), q = e*.9; ctx.globalAlpha = a*suave(m.an); ctx.drawImage(it.c, x-it.w*q/2, y-m.alto-it.h*q, it.w*q, it.h*q); } continue; }
      const im = simbolo(m.k); if(m.alto > 6){ ctx.strokeStyle = mist('#4a5361', '#8fa2bb'); ctx.lineWidth = 2.4*e; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y-m.alto); ctx.stroke(); }
      ctx.drawImage(im.c, x-im.w*e/2, y-m.alto-im.h*e, im.w*e, im.h*e);
      if(m.an > 0){ const it = placa(m.n), q = e*.9; ctx.globalAlpha = a*suave(m.an); ctx.drawImage(it.c, x-it.w*q/2, y-m.alto-im.h*e-it.h*q, it.w*q, it.h*q); } }
    if(pn){ const d = (n, a) => { if(!n || a <= 0) return; const im = placa(n, true); ctx.globalAlpha = a; ctx.drawImage(im.c, pn[0]-im.w/2, pn[1]-im.h, im.w, im.h); }; d(nomeAnt, 1-suave(trocaNome*2)); d(nomeVia, suave(trocaNome*2-1)); }
    ctx.globalAlpha = 1; return pn;
  }

  /* ---------- um quadro completo ---------- */
  let nomeXY = null;
  function desenha(dt){
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = T.fundo; ctx.fillRect(0, 0, W, H);
    if(velha()) separa(); const junta = (gs, longe) => { ctx.beginPath(); for(const g of gs) if(visivel(g, longe)) chao(g.p); };
    for(const a of sel.areas) if(visivel(a.anel, LONGE)){ ctx.beginPath(); chao(a.anel.p); pinta(T[a.cor]); }
    junta(sel.pe, LONGE*.35); pinta(T.pe, .55);
    const lg = o => ORDEM.indexOf(o) > 1 ? LONGE : Math.min(LONGE, o === 'serv' ? 900 : 1800);
    for(const o of ORDEM){ junta(sel.vias[o].fio, lg(o)); pinta(T[COR_BORDA[o]] || T.borda); }
    for(const o of ORDEM){ junta(sel.vias[o].miolo, lg(o)); pinta(T[COR_VIA[o]]); }
    junta(sel.meio, 1100/S); pinta(mist('#d99a1c', '#d9b765'), .75);
    const Ls = lim(26/S, 3.4, 8), ls = Ls*.42; ctx.beginPath(); for(const s of sel.setas){ const f = RY(s.x, s.y); if(f > PERTO && f < 1500/S && Math.abs(RX(s.x, s.y)) < f + 60) seta(s.x, s.y, s.ux, s.uy, Ls, ls); } pinta(T.seta, .8);
    if(desv.length){ ctx.beginPath(); for(const g of desv) if(visivel(g, LONGE)) chao(g.p); pinta('#ff9f43', .9); }
    for(const l of tracos){ ctx.beginPath(); for(const g of l.p) if(visivel(g, LONGE)) chao(g.p); pinta(l.cor, .92); }
    /* trajeto */
    if(!ro.livre){
    const c = corRota(ex.cor, noite) || R_, min = lim(5/S, 0, 4), borda = lim(1.6/S, .15, .5), larg = d => Math.max(min, em(ro.fm, d)), fim = Math.min(ro.n-1.01, pos.d+LONGE), ini = Math.max(0, pos.d-Math.min(140, -PERTO));
    if(pos.d - ini > 1){ ctx.beginPath(); fitaRota(ini, pos.d, d => larg(d)*.9); pinta(c[3], .8); }
    ctx.beginPath(); fitaRota(pos.d, fim, d => larg(d) + borda); pinta(c[1]); ctx.beginPath(); fitaRota(pos.d, fim, larg); pinta(c[0]);
    const pas = S > 9 ? 12 : S > 4.5 ? 24 : 48, prox = ro.ev.find(q => q.ate > pos.d-4); ctx.beginPath();
    for(let q = Math.ceil((pos.d+30/S)/pas)*pas; q < Math.min(fim, pos.d+1500/S); q += pas){ if(prox && q > prox.de-24 && q < prox.ate+24) continue; const x = fxEm(q), y = fyEm(q), h = em(ro.h, q)*RAD, ux = Math.sin(h), uy = Math.cos(h), z = larg(q)*.6, p = []; for(const [a, b] of [[-.7,-1],[-.15,-1],[.75,0],[-.15,1],[-.7,1],[.2,0]]) p.push(x+ux*a*z*1.5-uy*b*z, y+uy*a*z*1.5+ux*b*z); chao(p); } pinta(c[2], .75);
    if(prox && prox.de - pos.d < 220){ const a = Math.max(pos.d, prox.de-17), b = Math.min(ro.n-2, prox.ate+15), h = em(ro.h, b)*RAD, x = fxEm(b), y = fyEm(b), m = larg(b), al = suave((220-(prox.de-pos.d))/70)*suave((b-pos.d)/14); if(b > a+2){ ctx.beginPath(); fitaRota(a, b, d => larg(d)*.38); const u = Math.sin(h), v = Math.cos(h); chao([x-v*m*.95, y+u*m*.95, x+u*m*1.9, y+v*m*1.9, x+v*m*.95, y-u*m*.95]); pinta(c[2], al); } }
    if(ro.n-pos.d < LONGE){ const p = proj(fxEm(ro.n-1.001), fyEm(ro.n-1.001)); if(p){ const r = 13*lim(.4+p[2]*.7, .5, 1.2); ctx.beginPath(); ctx.arc(p[0], p[1]-r*1.9, r, .75*Math.PI-.3, .25*Math.PI+.3); ctx.lineTo(p[0], p[1]); ctx.closePath(); pinta('#d93025'); ctx.beginPath(); ctx.arc(p[0], p[1]-r*1.9, r*.4, 0, 7); pinta('#fff'); } }
    }
    /* o fundo da cena clareia de leve, só para dar profundidade */
    const cc = mist(NEVOA.dia, NEVOA.noite), g = ctx.createLinearGradient(0, 0, 0, H*.2); g.addColorStop(0, cc + 'b0'); g.addColorStop(1, cc + '00'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H*.2);
    nomeXY = placas(dt); veiculo();
  }
  function veiculo(){   /* seta do motorista, deitada no chão */
    const h = veic.h*RAD, ux = Math.sin(h), uy = Math.cos(h), e = 25/S, x = veic.x, y = veic.y, P = (a, b) => [x+ux*a*e-uy*b*e, y+uy*a*e+ux*b*e], pol = q => { ctx.beginPath(); chao(q.flatMap(([a, b]) => P(a, b))); }, roda = r => Array.from({length:36}, (_, i) => [Math.cos(i*Math.PI/18)*r, Math.sin(i*Math.PI/18)*r]);
    if(op.pisca){ const q = -op.pisca, m = op.veiculo ? 1.62 : (op.meia || 0)/25 + .4, t = k => [[.5*k,(m-.1*(k-1))*q],[-.5*k,(m-.1*(k-1))*q],[0,(m+.62+.56*(k-1))*q]]; ctx.save(); ctx.translate(0, -(op.veiculo ? 0 : op.alto || 0)*se*Math.abs(Math.sin((veic.h-cam.rumo)*RAD))); pol(t(1.28)); pinta('#5a3200'); pol(t(1)); pinta('#ffab1a'); ctx.restore(); }   /* pisca para o lado da manobra, ao lado do veículo; de lado, sobe para a carroceria não esconder */
    if(!op.veiculo) return;
    ctx.save(); ctx.shadowColor = '#0007'; ctx.shadowBlur = 9*dpr; ctx.shadowOffsetY = 4*dpr; pol(roda(1.38)); pinta(mist('#ffffff', '#16243a')); ctx.restore();
    if(op.bolinha){ const [c1, c2] = op.cor || ['#3f86ff', '#1257cc'], m = [...Array(19)].map((_, i) => (i*10-90)*RAD); pol([[1.27,0],[.98,-.24],[.98,.24]]); pinta(c1); pol(roda(.84)); pinta(c2); pol(m.map(t => [Math.sin(t)*.84, -Math.cos(t)*.84])); pinta(c1); return; }   /* bolinha: o mesmo disco e as mesmas duas cores da seta, com um bico para a frente */
    pol([[1.12,0],[-.82,-.8],[-.42,0]]); pinta(op.cor ? op.cor[0] : '#3f86ff'); pol([[1.12,0],[-.82,.8],[-.42,0]]); pinta(op.cor ? op.cor[1] : '#1257cc');
  }
  /* mudar o tamanho apaga o canvas: redesenha na mesma hora, para não aparecer um quadro vazio */
  function refaz(){ mede(); if(!ro) return; quadro(); sel = null; desenha(0); }
  function passo(ts){
    if(!ligado) return; raf = requestAnimationFrame(passo); const bruto = tAnt ? ts-tAnt : 16; tAnt = ts; const dt = Math.min(.1, bruto/1000), t0 = performance.now();
    if(!ro) return; if(op.antes) op.antes(dt, t0); anda(dt, t0); camera(dt); if(t0-tSel > 250){ tSel = t0; sel = null; pedeBlocos(cam.x + sr*LONGE*.45, cam.y + cr*LONGE*.45, LONGE*.6 + 350 + pos.v*20); escolhe(); if(cam.fora > .01) olhaFrente(); } nomeia(6); desenha(dt);
    /* aparelho lento: baixa um pouco a resolução em vez de engasgar */
    const custo = performance.now()-t0; est.quadros++; est.soma += custo; est.pior = Math.max(est.pior, custo); est.media = (est.media || 8)*.97 + bruto*.03; if(est.quadros > 90 && est.media > 24 && dprMax > 1.3 && bruto < 200){ dprMax = Math.max(1.25, dprMax*.8); est.media = 12; est.quadros = 0; refaz(); }
    if(op.aviso) op.aviso(estado());
  }
  /* a rua em que se vai entrar: na próxima manobra em que o nome muda, com o lugar da esquina na tela */
  function entrada(){ if(!ro || ro.livre || cam.fora >= .5) return null; const at = viaEm(pos.d+12); for(const e of ro.ev){ if(e.ate < pos.d+2) continue; if(e.de - pos.d > 400) return null; const v = viaEm(Math.min(ro.n-1, e.ate+35)); if(!v || v === at || v === 'Rotatória') continue; const d = e.tipo === 'rotatoria' ? e.ate : (e.de+e.ate)/2, q = proj(fxEm(d), fyEm(d)); return q && {via:v, em:Math.max(0, d-pos.d), x:q[0], y:q[1]}; } return null; }
  function estado(){ const p = ro.ev.find(c => c.ate > pos.d-3); return {d:pos.d, total:ro.n-1, vel:pos.v, zoom:cam.z, ang:cam.ang, via:viaEm(pos.d+12), nome:nomeXY, entrada:entrada(), curva:p ? {tipo:p.tipo, em:Math.max(0, p.de-pos.d), dentro:pos.d > p.de, sai:Math.max(0, p.ate-pos.d), giro:p.g, saida:p.saida, via:viaEm(Math.min(ro.n-1, p.ate+35))} : null, eventos:ro.ev, versao, fora:cam.fora, tela:{x:CX, y:CY, giro:veic.h-cam.rumo, px:S, lente:F}, x:cam.x, y:cam.y, rumo:cam.rumo, est}; }

  /* gestos: pinça, roda do mouse e dois toques */
  const dedos = new Map(); let base = null; const abertura = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0]-b[0], a[1]-b[1]); };
  const zoomPara = (z, rapido) => { cam.rapido = !!rapido; cam.alvoZ = lim(z, op.zoomMin, op.zoomMax); };
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); try{ canvas.setPointerCapture(e.pointerId); }catch(_){} if(dedos.size === 2) base = {a:abertura(), z:cam.z}; });
  canvas.addEventListener('pointermove', e => { if(!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]); if(dedos.size === 2 && base) zoomPara(base.z + Math.log2(abertura()/base.a), true); });
  const solta = e => { dedos.delete(e.pointerId); if(dedos.size < 2) base = null; }; canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoomPara(cam.alvoZ - e.deltaY*(e.deltaMode ? 20 : 1)/420); }, {passive:false});
  addEventListener('resize', () => { if(ligado) refaz(); }); document.addEventListener('visibilitychange', () => { tAnt = 0; });

  /* para testes: parte da tela que mostra chão com mapa carregado (1 = tela inteira) */
  function cobertura(){ let n = 0, ok = 0; const t = 2**14; for(let i = 0; i <= 12; i++) for(let j = 0; j <= 20; j++){ n++; const sx = W*i/12, q = CY - H*j/20, u = q*F/(F*co - q*se); if(!(F*co - q*se > 0) || u > LONGE*S*1.02) continue; const r = (sx-CX)*(F+u*se)/F/S, f = u/S, lng = (cam.x + r*cr + f*sr)/KX + LNG0, lat = (cam.y - r*sr + f*cr)/KY + LAT0, b = blocos.get('base/' + Math.floor((lng+180)/360*t) + '/' + Math.floor((1 - Math.asinh(Math.tan(lat*RAD))/Math.PI)/2*t)); if(b && b.pronto) ok++; } return ok/n; }

  vivos.add(o => { op.reta = o.reta; op.curva = o.curva; });

  return {rota, posicao, sinal, livre, get pontos(){ return proprios.map(p => ({x:p.x, y:p.y, ox:p.ox, oy:p.oy, lat:p.y/KY + LAT0, lng:p.x/KX + LNG0})); },
    norte(v){ cam.norte = !!v; }, extras(o){ Object.assign(ex, o); for(const p of proprios) marcas.delete(p.id); if(ro) prontos(); }, opcoes(o){ Object.assign(op, o); }, mede:() => { if(ligado) refaz(); }, get ligado(){ return ligado; },
    estado, cobertura, zoomPara, get zoomAlvo(){ return cam.alvoZ; }, get zoom(){ return cam.z; },
    noite(v){ v = lim(+v || 0, 0, 1); if(v === esc) return; esc = v; noite = v >= .5; nv = Math.round(v*10)/10;   /* nv: as placas, que são imagens prontas, mudam em dez passos */
      T = v <= 0 ? DIA : v >= 1 ? NOITE : Object.fromEntries(Object.keys(DIA).map(k => [k, mist(cheia(DIA[k]), cheia(NOITE[k] || DIA[k]))])); R_ = ROTA.dia.map((c, i) => mist(c, ROTA.noite[i])); },
    ligar(v){ v = !!v; if(v === ligado) return; ligado = v; if(v){ mede(); tAnt = 0; tSel = 0; raf = requestAnimationFrame(passo); } else cancelAnimationFrame(raf); },
    preparar:() => { mede(); quadro(); pedeBlocos(cam.x + sr*LONGE*.45, cam.y + cr*LONGE*.45, LONGE*.6 + 350); return new Promise(ok => { const t = setInterval(() => { if([...blocos.values()].every(b => b.pronto)){ clearInterval(t); ok(); } }, 30); }); }};
};
MapaNavegar.angulos = angulos; MapaNavegar.padrao = PADRAO;
})();

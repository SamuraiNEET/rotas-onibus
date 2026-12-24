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

window.MapaNavegar = function(canvas, op){
  op = Object.assign({reta:52, curva:64, zoom:19.5, zoomMin:17.5, zoomMax:22, nomeAFrente:10}, op);
  const ctx = canvas.getContext('2d', {alpha:false});
  let W = 0, H = 0, dpr = 1, dprMax = Math.min(2, window.devicePixelRatio || 1), noite = false, T = DIA, ligado = false, raf = 0, tAnt = 0;
  let LAT0 = 0, LNG0 = 0, KX = 1, KY = 110574;
  const blocos = new Map();   /* z14: ruas e áreas; z15: locais */
  let ro = null;              /* rota preparada */
  const cam = {x:0, y:0, rumo:0, ang:op.reta, z:op.zoom, vz:0, alvoZ:op.zoom}, pos = {d:0, v:0, dm:0, tm:0, tem:false};
  const est = {quadros:0, pior:0, soma:0};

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
    for(const f of d.get('ruas') || []){
      const tp = TIPO[f.props.k]; await folga();
      for(const g of f.geom){
        if(g.length < 2) continue; const ls = parte(g.map(P), 60);
        if(!tp){ if(f.props.k !== 'ferry') bl.pe.push(...fita(ls, f.props.k === 'track' ? 1.2 : .6, 12)); continue; }
        const larg = LARGURA[tp]*(f.props.l === 1 ? .65 : f.props.l === 2 ? .7 : 1), m = larg/2;
        bl.vias[tp].fio.push(...fita(ls, m + .28, 12)); bl.vias[tp].miolo.push(...fita(ls, m, 12, m*.6));
        bl.eixos.push({ls, n:f.props.n || '', tp, m, caixa:comCaixa(Float32Array.from(ls.flat()))});
        let ac = 0, tot = 0; for(let i = 1; i < ls.length; i++) tot += Math.hypot(ls[i][0]-ls[i-1][0], ls[i][1]-ls[i-1][1]);
        const passo = 36, k0 = Math.max(1, Math.round(tot/passo)), dd = tot/k0; let alvo = dd/2;
        for(let i = 1; i < ls.length; i++){ const a = ls[i-1], b = ls[i], L = Math.hypot(b[0]-a[0], b[1]-a[1]); if(!L) continue; const ux = (b[0]-a[0])/L, uy = (b[1]-a[1])/L;
          while(alvo <= ac + L && tot > 12){ const q = alvo - ac, x = a[0]+ux*q, y = a[1]+uy*q; alvo += dd; if(f.props.o) bl.setas.push({x, y, ux:ux*f.props.o, uy:uy*f.props.o}); }
          if(f.props.n && tp !== 'serv') for(let q = (20 - ac%20)%20; q < L; q += 20) bl.nomes.push({n:f.props.n, x:a[0]+ux*q, y:a[1]+uy*q});
          if(!f.props.o && tp !== 'serv') for(let q = (8 - ac%8)%8; q + 3 < L; q += 8) bl.meio.push(comCaixa(Float32Array.of(a[0]+ux*q-uy*.09, a[1]+uy*q+ux*.09, a[0]+ux*(q+3)-uy*.09, a[1]+uy*(q+3)+ux*.09, a[0]+ux*(q+3)+uy*.09, a[1]+uy*(q+3)-ux*.09, a[0]+ux*q+uy*.09, a[1]+uy*q-ux*.09)));
          ac += L; }
      }
    }
    const area = (camada, cor) => { for(const f of d.get(camada) || []){ const c = cor(f.props.k); if(c) for(const g of f.geom) if(g.length > 2) bl.areas.push({cor:c, anel:comCaixa(Float32Array.from(g.map(P).flat()))}); } };
    area('areas', k => ['urbano','comercio','militar','escola','saude','verde','cemiterio','praca'].includes(k) && k); area('agua', () => 'agua'); await folga();
    area('terminais', k => ({patio:'patio', grama:'grama', plataforma:'plat', predio:'predio'})[k]);
    for(const f of d.get('onibus') || []){ const k = f.props.k; if(k === 'pedagio' || k === 'ponto' && op.semPontos) continue; const [a, b] = P(f.geom[0][0]); bl.pts.push({id:k + a.toFixed(1) + b.toFixed(1), tipo:k, k, n:f.props.n, x:a, y:b}); }
    bl.pronto = true; if(ro) ro.faltaNome = 0;
  }
  function pedeBlocos(px, py, raio){
    const lng = px/KX + LNG0, lat = py/KY + LAT0, dl = raio/KX, db = raio/KY;
    for(const [f, z] of [['base', 14], ['locais', 15]]){ const n = 2**z, tx = l => Math.floor((l+180)/360*n), ty = l => Math.floor((1 - Math.asinh(Math.tan(l*RAD))/Math.PI)/2*n);
      for(let x = tx(lng-dl); x <= tx(lng+dl); x++) for(let y = ty(lat+db); y <= ty(lat-db); y++) carrega(f, z, x, y); }
    if(blocos.size > 60) for(const [k, b] of blocos){ const n = 2**b.z, bx = X((b.x+.5)/n*360-180), by = Y(Math.atan(Math.sinh(Math.PI*(1-2*(b.y+.5)/n)))/RAD); if(b.pronto && Math.hypot(bx-px, by-py) > 6000) blocos.delete(k); }
  }

  /* ---------- rota: um ponto por metro, com cantos arredondados ---------- */
  function gauss(a, s){ const r = Math.ceil(s*2.6), k = []; let t = 0; for(let i = -r; i <= r; i++){ const v = Math.exp(-i*i/(2*s*s)); k.push(v); t += v; } const n = a.length, o = new Float64Array(n); for(let i = 0; i < n; i++){ let v = 0; for(let j = -r; j <= r; j++){ const q = i+j; v += k[j+r]*(q < 0 ? a[0] + (a[0]-a[Math.min(n-1, -q)]) : q >= n ? a[n-1] + (a[n-1]-a[Math.max(0, 2*n-2-q)]) : a[q]); } o[i] = v/t; } return o; }
  function rota(pts){
    LAT0 = pts[0][0]; LNG0 = pts[0][1]; KX = 111320*Math.cos(LAT0*RAD); blocos.clear(); marcas.clear(); sel = null;
    const xs = [], ys = []; let resto = 0;
    for(let i = 1; i < pts.length; i++){ const ax = X(pts[i-1][1]), ay = Y(pts[i-1][0]), bx = X(pts[i][1]), by = Y(pts[i][0]), L = Math.hypot(bx-ax, by-ay); let q = resto; for(; q < L; q++){ xs.push(ax+(bx-ax)*q/L); ys.push(ay+(by-ay)*q/L); } resto = q - L; }
    const x = gauss(xs, 2.6), y = gauss(ys, 2.6), n = x.length, h = new Float64Array(n); let ant = 0;
    for(let i = 0; i < n; i++){ const a = Math.max(0, i-1), b = Math.min(n-1, i+1); let g = Math.atan2(x[b]-x[a], y[b]-y[a])/RAD; g = ant + ((g-ant)%360+540)%360 - 180; if(!i) g = Math.atan2(x[b]-x[a], y[b]-y[a])/RAD; h[i] = ant = g; }
    /* curvas de verdade: mudança de rumo num trecho curto */
    const cur = []; const dif = i => h[Math.min(n-1, i+14)] - h[Math.max(0, i-14)];
    for(let i = 5; i < n-5; i++){ const g = Math.abs(dif(i)); if(g < 26) continue; let melhor = i; while(i < n-5 && Math.abs(dif(i)) >= 26 && Math.sign(dif(i)) === Math.sign(dif(melhor))){ if(Math.abs(dif(i)) > Math.abs(dif(melhor))) melhor = i; i++; } const a = Math.max(0, melhor-22), b = Math.min(n-1, melhor+22); cur.push({d:melhor, g:h[b]-h[a]}); }
    ro = {x, y, n, h, hc:gauss(h, 9), cur, ang:new Float64Array(n), via:new Array(Math.ceil(n/10)+1), faltaNome:0};
    angulos(); pos.d = 0; pos.v = 0; pos.tem = false; cam.x = x[0]; cam.y = y[0]; cam.rumo = ro.hc[0]; cam.ang = ro.ang[0];
  }
  /* reta = op.reta; sobe devagar ao chegar na curva e desce depois dela */
  function angulos(){
    if(!ro) return; const a = new Float64Array(ro.n);
    for(const c of ro.cur){ const f = lim((Math.abs(c.g) - 20)/25, .4, 1); for(let i = Math.max(0, c.d-130); i < Math.min(ro.n, c.d+85); i++){ const s = i < c.d ? suave((i-(c.d-130))/105) : suave(1-(i-c.d-12)/70); a[i] = Math.max(a[i], f*s); } }
    const g = gauss(a, 6); for(let i = 0; i < ro.n; i++) ro.ang[i] = op.reta + (op.curva-op.reta)*lim(g[i], 0, 1);
  }
  const em = (a, d) => { d = lim(d, 0, a.length-1.001); const i = d|0; return a[i] + (a[i+1]-a[i])*(d-i); };
  /* nome da rua em cada trecho da rota */
  function nomeia(max){
    if(!ro) return; const fim = ro.via.length;
    for(let c = 0; c < max && ro.faltaNome < fim; ro.faltaNome++){
      const k = ro.faltaNome; if(ro.via[k] !== undefined) continue; const i = Math.min(ro.n-1, k*10), x = ro.x[i], y = ro.y[i], hx = Math.sin(ro.h[i]*RAD), hy = Math.cos(ro.h[i]*RAD); let m = 14, nome; c++;
      for(const b of blocos.values()) if(b.pronto && b.eixos) for(const e of b.eixos){ if(!e.n || Math.hypot(e.caixa.cx-x, e.caixa.cy-y) > e.caixa.r+14) continue;
        for(let j = 1; j < e.ls.length; j++){ const a = e.ls[j-1], q = e.ls[j], vx = q[0]-a[0], vy = q[1]-a[1], L = Math.hypot(vx, vy); if(!L) continue; const t = lim(((x-a[0])*vx+(y-a[1])*vy)/(L*L), 0, 1), s = Math.hypot(a[0]+vx*t-x, a[1]+vy*t-y) + (1-Math.abs(vx*hx+vy*hy)/L)*40; if(s < m){ m = s; nome = e.n; } } }
      if(nome) ro.via[k] = nome;
    }
  }
  const viaEm = d => { if(!ro) return ''; const k = lim(Math.round(d/10), 0, ro.via.length-1); for(let j = 0; j < 4; j++){ if(ro.via[k+j]) return ro.via[k+j]; if(ro.via[k-j]) return ro.via[k-j]; } return ''; };

  /* ---------- posição: entre um sinal do GPS e outro, segue pela rota na velocidade medida ---------- */
  function posicao(lat, lng, vel, t){
    if(!ro) return; const x = X(lng), y = Y(lat); let m = 1e9, d = 0; const a = pos.tem ? Math.max(0, (pos.d|0)-60) : 0, b = pos.tem ? Math.min(ro.n-1, (pos.d|0)+250) : ro.n-1;
    for(let i = a; i <= b; i++){ const s = Math.hypot(ro.x[i]-x, ro.y[i]-y); if(s < m){ m = s; d = i; } }
    if(m > 60) return; pos.dm = d; pos.tm = t === undefined ? performance.now() : t; pos.vm = vel; if(!pos.tem){ pos.d = d; pos.v = vel; pos.tem = true; } pos.fora = m;
  }
  function anda(dt, agora){
    if(!pos.tem) return; pos.v += (pos.vm-pos.v)*Math.min(1, dt*1.6);
    const alvo = pos.dm + pos.v*Math.min(3, (agora-pos.tm)/1000); let dv = pos.v + (alvo-pos.d)*.7;
    if(Math.abs(alvo-pos.d) > 80) pos.d = alvo; else pos.d += Math.max(0, dv)*dt;   /* nunca anda para trás */
    pos.d = lim(pos.d, 0, ro.n-2);
  }

  /* ---------- câmera ---------- */
  let S = 1, F = 760, CX = 0, CY = 0, se = 0, co = 1, sr = 0, cr = 1, PERTO = -1, LONGE = 500;
  function camera(dt){
    /* mola sem balanço: a velocidade do zoom nunca muda de repente */
    const w = cam.rapido ? 18 : 6.5, e = cam.z - cam.alvoZ; const ex = Math.exp(-w*dt), q = (cam.vz + w*e)*dt; cam.z = cam.alvoZ + (e+q)*ex; cam.vz = (cam.vz - w*q)*ex;
    cam.x = em(ro.x, pos.d); cam.y = em(ro.y, pos.d); cam.ang += (em(ro.ang, pos.d) - cam.ang)*Math.min(1, dt*3); cam.rumo += (em(ro.hc, pos.d+5) - cam.rumo)*Math.min(1, dt*5);
    quadro();
  }
  function quadro(){
    S = 256*2**cam.z/(40075016.7*Math.cos(LAT0*RAD)); CX = W/2; CY = H*(W > H ? .7 : .66); F = Math.max(1.2*H, CY*Math.tan(Math.max(op.curva, cam.ang)*RAD)*1.42);   /* lente escolhida para o horizonte ficar sempre acima da tela: o chão cobre tudo, sem vazio */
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
    const L = [], R = []; const poe = d => { const x = em(ro.x, d), y = em(ro.y, d), h = em(ro.h, d)*RAD, s = Math.sin(h), c = Math.cos(h); L.push(x-c*meia, y+s*meia); R.push(x+c*meia, y-s*meia); };
    poe(a); for(let i = Math.ceil(a+.01); i < b; i += (i - pos.d < 130 ? 1 : 4 - i%4)) poe(i); poe(b);
    const p = new Float32Array(L.length*2); p.set(L); for(let i = 0; i < R.length; i += 2){ p[L.length+i] = R[R.length-2-i]; p[L.length+i+1] = R[R.length-1-i]; } chao(p);
  }

  /* ---------- placas: imagens prontas, que deslizam junto com o chão e entram e saem aos poucos ---------- */
  const imgs = new Map(), marcas = new Map(); let tSel = 0;
  function placa(txt, forte){
    const ch = (noite ? 'n' : 'd') + (forte ? 'f' : '') + dprMax + txt; let i = imgs.get(ch); if(i) return i; if(imgs.size > 400) imgs.clear();
    const e = dprMax*1.25, px = forte ? 15 : 13, c = document.createElement('canvas'), x = c.getContext('2d'), f = (forte ? '700 ' : '600 ') + px + 'px ' + FONTE; x.font = f; const s = texto26(txt), w = Math.ceil(x.measureText(s).width) + (forte ? 24 : 16), h = px + (forte ? 15 : 10);
    c.width = (w+8)*e; c.height = (h+8)*e; x.scale(e, e); x.translate(4, 3); x.font = f; x.shadowColor = '#0006'; x.shadowBlur = 3*e; x.shadowOffsetY = e; x.beginPath(); x.roundRect(0, 0, w, h, forte ? h/2 : 6); x.fillStyle = forte ? (noite ? '#2f6fe0' : '#1558c9') : noite ? '#24364d' : '#ffffff'; x.fill(); x.shadowColor = 'transparent';
    x.fillStyle = forte ? '#fff' : noite ? '#e8eefc' : '#23262b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w/2, h/2 + .5); i = {c, w:w+8, h:h+8}; imgs.set(ch, i); return i;
  }
  function simbolo(k){ const ch = 'i' + k + noite; let i = imgs.get(ch); if(i) return i; const e = dprMax*1.6, c = document.createElement('canvas'), x = c.getContext('2d');
    if(k === 'semaforo'){ c.width = 14*e; c.height = 30*e; x.scale(e, e); x.fillStyle = '#20262f'; x.strokeStyle = '#ffffffd0'; x.lineWidth = 1.2; x.beginPath(); x.roundRect(1, 1, 12, 28, 4); x.fill(); x.stroke(); ['#ff5a52','#ffc531','#35c759'].forEach((q, j) => { x.fillStyle = q; x.beginPath(); x.arc(7, 7+j*8, 3, 0, 7); x.fill(); }); i = {c, w:14, h:30}; }
    else { c.width = c.height = 28*e; x.scale(e, e); x.translate(14, 14); icone(x, k, 12.5, noite); i = {c, w:28, h:28}; } imgs.set(ch, i); return i; }
  function escolhe(){   /* 4 vezes por segundo: o que merece placa agora. A posição de cada uma no mundo é fixa. */
    const atual = viaEm(pos.d+12), quer = new Set(), alc = lim(3200/S, 70, 420), porNome = new Map();
    for(const [id, m] of marcas) if(m.tipo === 'rua'){ const f = RY(m.x, m.y), p = f > -4 && f < alc && m.n !== atual && proj(m.x, m.y); if(p && p[0] > 30 && p[0] < W-30){ quer.add(id); porNome.set(m.n, {m, s:-1e9}); } }
    for(const b of blocos.values()){ if(!b.pronto) continue;
      if(b.nomes) for(const a of b.nomes){ if(a.n === atual) continue; const f = RY(a.x, a.y); if(f < 12 || f > alc*.9) continue; const r = Math.abs(RX(a.x, a.y)); if(r > 70 && r > f*.8) continue; const c = porNome.get(a.n), s = Math.abs(r-20) + f*.35; if(!c || s < c.s) { const p = proj(a.x, a.y); if(p && p[0] > 50 && p[0] < W-50) porNome.set(a.n, {m:{tipo:'rua', n:a.n, x:a.x, y:a.y}, s}); } }
      if(b.pts) for(const a of b.pts){ const f = RY(a.x, a.y); if(f < -20 || f > (a.tipo === 'local' ? alc*.55 : alc*.8)) continue; const p = proj(a.x, a.y); if(!p || p[0] < -20 || p[0] > W+20) continue; quer.add(a.id); if(!marcas.has(a.id)) marcas.set(a.id, {...a, a:0, an:0}); } }
    for(const [n, {m}] of porNome){ const id = 'rua' + n + m.x.toFixed(0) + '_' + m.y.toFixed(0); quer.add(id); if(!marcas.has(id)) marcas.set(id, {...m, id, a:0}); }
    for(const [id, m] of marcas) m.quer = quer.has(id);
  }
  let nomeVia = '', nomeAnt = '', trocaNome = 1;
  function placas(dt){
    const lista = []; for(const [id, m] of marcas){ const p = proj(m.x, m.y); if(!p || p[1] > H+60 || !m.quer && m.a <= 0){ if(!m.quer || !p) marcas.delete(id); continue; } m.p = p; lista.push(m); }
    const pr = {ponto:0, terminal:0, rua:1, semaforo:2, local:3}, ocup = []; lista.sort((a, b) => pr[a.tipo]-pr[b.tipo] || a.p[3]-b.p[3]);
    /* nome da via atual: preso à rota, sempre à mesma distância à frente */
    const nv = viaEm(pos.d+12); if(nv && nv !== nomeVia){ nomeAnt = nomeVia; nomeVia = nv; trocaNome = 0; } trocaNome = Math.min(1, trocaNome + dt*2.5);
    let pn = null; if(nomeVia){ const df = Math.max(op.nomeAFrente, 95/S/co*.8), q = proj(em(ro.x, pos.d+df), em(ro.y, pos.d+df)); if(q){ const im = placa(nomeVia, true), w = im.w/2; pn = [lim(q[0], w+6, W-w-6), q[1]]; ocup.push([pn[0]-w, pn[1]-im.h, pn[0]+w, pn[1]]); } }
    ocup.push([CX-34, CY-40, CX+34, CY+34]);
    const bate = (b, f) => ocup.some(o => o[0] < b[2]-f && o[2] > b[0]+f && o[1] < b[3]-f && o[3] > b[1]+f);
    for(const m of lista){
      const e = lim(.45 + m.p[2]*.6, .55, 1.25), [x, y] = m.p; m.e = e; let some = 1 - suave((m.p[3]*S/H - 2.4)/1.2);
      if(m.tipo === 'rua'){ const im = placa(m.n), w = im.w*e/2, b = [x-w, y-im.h*e, x+w, y]; m.ok = m.quer && !bate(b, m.a > .3 ? 6 : -4); if(m.ok) ocup.push(b); }
      else { const im = simbolo(m.k), alto = (m.tipo === 'local' ? 4 : 20)*e, r = im.w*e/2, b = [x-r, y-alto-im.h*e, x+r, y]; m.alto = alto; m.ok = m.quer && !bate(b, m.a > .3 ? 7 : 0); if(m.ok) ocup.push(b);
        const nm = m.ok && m.n && m.tipo !== 'semaforo' && m.p[3] < 2600/S; let okn = false; if(nm){ const it = placa(m.n), w = it.w*e*.45, t = y-alto-im.h*e, c = [x-w, t-it.h*e*.9, x+w, t]; okn = !bate(c, m.an > .3 ? 6 : -3); if(okn) ocup.push(c); } m.an = lim(m.an + (okn ? dt : -dt)*3.5, 0, 1); }
      m.a = lim(m.a + (m.ok ? dt : -dt)*3.5, 0, 1); m.some = some;
    }
    lista.sort((a, b) => b.p[3]-a.p[3]);
    for(const m of lista){ const a = suave(m.a)*m.some, [x, y] = m.p, e = m.e; if(a <= .01) continue; ctx.globalAlpha = a;
      if(m.tipo === 'rua'){ const im = placa(m.n); ctx.drawImage(im.c, x-im.w*e/2, y-im.h*e, im.w*e, im.h*e); continue; }
      const im = simbolo(m.k); if(m.alto > 6){ ctx.strokeStyle = noite ? '#8fa2bb' : '#4a5361'; ctx.lineWidth = 2.4*e; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y-m.alto); ctx.stroke(); }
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
    junta(sel.meio, 1100/S); pinta(noite ? '#d9b765' : '#d99a1c', .75);
    const Ls = lim(26/S, 3.4, 8), ls = Ls*.42; ctx.beginPath(); for(const s of sel.setas){ const f = RY(s.x, s.y); if(f > PERTO && f < 1500/S && Math.abs(RX(s.x, s.y)) < f + 60) seta(s.x, s.y, s.ux, s.uy, Ls, ls); } pinta(T.seta, .8);
    /* trajeto */
    const c = ROTA[noite ? 'noite' : 'dia'], m = lim(17/S, 1.5, 7), fim = Math.min(ro.n-1.01, pos.d+LONGE), ini = Math.max(0, pos.d-Math.min(140, -PERTO));
    if(pos.d - ini > 1){ ctx.beginPath(); fitaRota(ini, pos.d, m*.8); pinta(c[3], .8); }
    ctx.beginPath(); fitaRota(pos.d, fim, m + lim(2.6/S, .3, 1.2)); pinta(c[1]); ctx.beginPath(); fitaRota(pos.d, fim, m); pinta(c[0]);
    const pas = S > 9 ? 12 : S > 4.5 ? 24 : 48, prox = ro.cur.find(q => q.d > pos.d-4); ctx.beginPath();
    for(let q = Math.ceil((pos.d+30/S)/pas)*pas; q < Math.min(fim, pos.d+1500/S); q += pas){ if(prox && Math.abs(q-prox.d) < 24) continue; const x = em(ro.x, q), y = em(ro.y, q), h = em(ro.h, q)*RAD, ux = Math.sin(h), uy = Math.cos(h), z = m*.55, p = []; for(const [a, b] of [[-.7,-1],[-.15,-1],[.75,0],[-.15,1],[-.7,1],[.2,0]]) p.push(x+ux*a*z*1.5-uy*b*z, y+uy*a*z*1.5+ux*b*z); chao(p); } pinta(c[2], .75);
    if(prox && prox.d - pos.d < 220){ const a = Math.max(pos.d, prox.d-17), b = Math.min(ro.n-2, prox.d+15), h = em(ro.h, b)*RAD, x = em(ro.x, b), y = em(ro.y, b), al = suave((220-(prox.d-pos.d))/70)*suave((b-pos.d)/14); if(b > a+2){ ctx.beginPath(); fitaRota(a, b, m*.36); const u = Math.sin(h), v = Math.cos(h); chao([x-v*m*.95, y+u*m*.95, x+u*m*1.9, y+v*m*1.9, x+v*m*.95, y-u*m*.95]); pinta(c[2], al); } }
    if(ro.n-pos.d < LONGE){ const p = proj(ro.x[ro.n-1], ro.y[ro.n-1]); if(p){ const r = 13*lim(.4+p[2]*.7, .5, 1.2); ctx.beginPath(); ctx.arc(p[0], p[1]-r*1.9, r, .75*Math.PI-.3, .25*Math.PI+.3); ctx.lineTo(p[0], p[1]); ctx.closePath(); pinta('#d93025'); ctx.beginPath(); ctx.arc(p[0], p[1]-r*1.9, r*.4, 0, 7); pinta('#fff'); } }
    /* o fundo da cena clareia de leve, só para dar profundidade */
    const cc = NEVOA[noite ? 'noite' : 'dia'], g = ctx.createLinearGradient(0, 0, 0, H*.2); g.addColorStop(0, cc + 'b0'); g.addColorStop(1, cc + '00'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H*.2);
    nomeXY = placas(dt); veiculo();
  }
  function veiculo(){   /* seta do motorista, deitada no chão */
    const h = em(ro.h, pos.d)*RAD, ux = Math.sin(h), uy = Math.cos(h), e = 25/S, x = em(ro.x, pos.d), y = em(ro.y, pos.d), P = (a, b) => [x+ux*a*e-uy*b*e, y+uy*a*e+ux*b*e], pol = q => { ctx.beginPath(); chao(q.flatMap(([a, b]) => P(a, b))); }, roda = r => Array.from({length:36}, (_, i) => [Math.cos(i*Math.PI/18)*r, Math.sin(i*Math.PI/18)*r]);
    ctx.save(); ctx.shadowColor = '#0007'; ctx.shadowBlur = 9*dpr; ctx.shadowOffsetY = 4*dpr; pol(roda(1.38)); pinta(noite ? '#16243a' : '#ffffff'); ctx.restore();
    pol([[1.12,0],[-.82,-.8],[-.42,0]]); pinta('#3f86ff'); pol([[1.12,0],[-.82,.8],[-.42,0]]); pinta('#1257cc');
  }
  /* mudar o tamanho apaga o canvas: redesenha na mesma hora, para não aparecer um quadro vazio */
  function refaz(){ mede(); quadro(); sel = null; desenha(0); }
  function passo(ts){
    if(!ligado) return; raf = requestAnimationFrame(passo); const bruto = tAnt ? ts-tAnt : 16; tAnt = ts; const dt = Math.min(.1, bruto/1000), t0 = performance.now();
    if(op.antes) op.antes(dt, t0); anda(dt, t0); camera(dt); if(t0-tSel > 250){ tSel = t0; sel = null; pedeBlocos(cam.x + sr*LONGE*.45, cam.y + cr*LONGE*.45, LONGE*.6 + 350); escolhe(); } nomeia(6); desenha(dt);
    /* aparelho lento: baixa um pouco a resolução em vez de engasgar */
    const custo = performance.now()-t0; est.quadros++; est.soma += custo; est.pior = Math.max(est.pior, custo); est.media = (est.media || 8)*.97 + bruto*.03; if(est.quadros > 90 && est.media > 24 && dprMax > 1.3 && bruto < 200){ dprMax = Math.max(1.25, dprMax*.8); est.media = 12; est.quadros = 0; refaz(); }
    if(op.aviso) op.aviso(estado());
  }
  function estado(){ const p = ro.cur.find(c => c.d > pos.d-3); return {d:pos.d, total:ro.n-1, vel:pos.v, zoom:cam.z, ang:cam.ang, via:viaEm(pos.d+12), nome:nomeXY, curva:p ? {em:Math.max(0, p.d-pos.d), giro:p.g, via:viaEm(Math.min(ro.n-1, p.d+35))} : null, x:cam.x, y:cam.y, rumo:cam.rumo, est}; }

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

  return {rota, posicao, estado, cobertura, zoomPara, get zoomAlvo(){ return cam.alvoZ; },
    angulo(reta, curva){ op.reta = reta; op.curva = curva; angulos(); },
    noite(v){ noite = !!v; T = noite ? NOITE : DIA; },
    ligar(v){ v = !!v; if(v === ligado) return; ligado = v; if(v){ mede(); tAnt = 0; tSel = 0; raf = requestAnimationFrame(passo); } else cancelAnimationFrame(raf); },
    preparar:() => { mede(); quadro(); pedeBlocos(cam.x + sr*LONGE*.45, cam.y + cr*LONGE*.45, LONGE*.6 + 350); return new Promise(ok => { const t = setInterval(() => { if([...blocos.values()].every(b => b.pronto)){ clearInterval(t); ok(); } }, 30); }); }};
};
})();

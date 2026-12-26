/* Visão do Brasil inteiro e dos estados: contorno, divisas, nomes com bandeira, névoa em volta e limite do zoom.
   Contorno e divisas: Overture Maps / OpenStreetMap (ODbL). Bandeiras: Wikimedia Commons (domínio público), pelo pacote flags-brasil. */
(() => {
'use strict';
const FONTE = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const Z_FIM = 8.5;                 /* daqui para dentro o mapa fica como sempre foi */
const Z_NOMES = [6.3, 6.8];        /* nome e bandeira dos estados somem entre estes zooms */
const CORES = {
  dia:  {nevoa:'#dde5ee', fora:'rgba(221,229,238,.6)', contorno:'#4d5a78', brilho:'rgba(255,255,255,.9)', divisa:'#8d86a6', texto:'#26303f', halo:'rgba(255,255,255,.92)', haste:'rgba(30,40,60,.35)'},
  noite:{nevoa:'#35465f', fora:'rgba(53,70,95,.6)', contorno:'#a9bbdb', brilho:'rgba(8,14,24,.85)', divisa:'#7f86a8', texto:'#eef3fb', halo:'rgba(13,21,33,.92)', haste:'rgba(0,0,0,.5)'}};
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const LAT = y => Math.atan(Math.sinh(Math.PI*(1 - 2*y)))*180/Math.PI, LNG = x => x*360 - 180;

/* linha guardada como diferenças inteiras -> caminho em coordenadas do mundo (0 a 1) menos a origem, em milésimos */
const ESC = 1000;
function caminho(linhas, q, ox, oy, fecha){
  const p = new Path2D(), k = ESC/2**q;
  for(const l of linhas){
    let x = l[0], y = l[1]; p.moveTo(x*k - ox*ESC, y*k - oy*ESC);
    for(let i = 2; i < l.length; i += 2){ x += l[i]; y += l[i+1]; p.lineTo(x*k - ox*ESC, y*k - oy*ESC); }
    if(fecha) p.closePath();
  }
  return p;
}
const imagem = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
function tinge(img, cor){ const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height); return c; }

const Camada = L.Layer.extend({
  initialize(d, bandeiras, nevoa){
    this.d = d; this.bandeiras = bandeiras; this.ox = d.caixa[0]; this.oy = d.caixa[1];
    this.niveis = d.niveis.map(n => ({pais:caminho(n.pais, n.q, this.ox, this.oy, true), div:caminho(n.div, n.q, this.ox, this.oy, false), seca:caminho(n.seca, n.q, this.ox, this.oy, false)}));
    this.fora = this.niveis.map(n => { const p = new Path2D(); p.rect(-this.ox*ESC, -this.oy*ESC, ESC, ESC); p.addPath(n.pais); return p; });
    this.nevoa = {dia:tinge(nevoa, CORES.dia.nevoa), noite:tinge(nevoa, CORES.noite.nevoa)}; this.dn = 0; this.zMin = 0;
  },
  onAdd(map){
    const pane = map.getPane('longe') || map.createPane('longe'); pane.style.zIndex = 250; pane.style.pointerEvents = 'none';   /* acima do mapa, abaixo das linhas e marcadores */
    this.c = L.DomUtil.create('canvas', 'leaflet-zoom-animated', pane); this.pinta();
  },
  onRemove(){ this.c.remove(); this.c = null; },
  getEvents(){ return {move:this.pinta, zoom:this.pinta, viewreset:this.pinta, moveend:this.pinta, resize:this.pinta, zoomanim:this.anima}; },
  /* zoom animado do Leaflet: o desenho acompanha esticado e é refeito nítido no fim */
  anima(e){ if(!this.visivel) return; const m = this._map, s = m.getZoomScale(e.zoom, this.z); L.DomUtil.setTransform(this.c, m._latLngBoundsToNewLayerBounds(this.area, e.zoom, e.center).min, s); },
  noite(dn){ if(Math.abs(dn - this.dn) < .004) return; this.dn = dn; this.pinta(); },
  pinta(){
    const m = this._map, c = this.c; if(!c) return;
    const z = m.getZoom(), alfa = limita((Z_FIM - z)/.8, 0, 1);
    this.visivel = alfa > 0; c.style.display = alfa > 0 ? '' : 'none'; if(!alfa) return;
    /* folga em volta da tela para a animação de afastar não mostrar beirada */
    const t = m.getSize(), fx = Math.round(t.x*.25), fy = Math.round(t.y*.25), w = t.x + 2*fx, h = t.y + 2*fy, dpr = Math.min(3, window.devicePixelRatio || 1);
    if(c.width !== Math.round(w*dpr) || c.height !== Math.round(h*dpr)){ c.width = Math.round(w*dpr); c.height = Math.round(h*dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; }
    const canto = m.containerPointToLayerPoint([-fx, -fy]); L.DomUtil.setTransform(c, canto, 1);
    this.z = z; this.area = L.latLngBounds(m.containerPointToLatLng([-fx, h - fy]), m.containerPointToLatLng([w - fx, -fy]));
    const mundo = 256*2**z, o = m.getPixelBounds().min, X = x => x*mundo - o.x + fx, Y = y => y*mundo - o.y + fy, x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    const v = {x, X, Y, w, h, z, mundo, dpr, n:z > 5.2 ? 1 : 0};
    if(this.dn < 1){ x.globalAlpha = alfa; this.fundo(v, 'dia'); }
    if(this.dn > 0){ x.globalAlpha = alfa*this.dn; this.fundo(v, 'noite'); }
    this.nomes(v, CORES[this.dn >= .5 ? 'noite' : 'dia']); x.globalAlpha = 1;
  },
  fundo(v, qual){
    const {x, X, Y, w, h, z, mundo, dpr} = v, k = CORES[qual], a = x.globalAlpha, e = mundo/ESC;
    /* névoa: um véu leve logo depois da divisa, que fecha aos poucos */
    const geo = () => x.setTransform(dpr*e, 0, 0, dpr*e, dpr*X(this.ox), dpr*Y(this.oy)), tela = () => x.setTransform(dpr, 0, 0, dpr, 0, 0);
    geo(); x.fillStyle = k.fora; x.fill(this.fora[v.n], 'evenodd'); tela();
    const [nx, ny, nw, nh] = this.d.nevoa, x0 = X(nx), y0 = Y(ny), x1 = X(nx + nw), y1 = Y(ny + nh);
    x.imageSmoothingEnabled = true; x.drawImage(this.nevoa[qual], x0, y0, x1 - x0, y1 - y0);
    x.fillStyle = k.nevoa; const A = limita(x0 + 1, 0, w), B = limita(x1 - 1, 0, w), C = limita(y0 + 1, 0, h), D = limita(y1 - 1, 0, h);
    x.fillRect(0, 0, w, C); x.fillRect(0, D, w, h - D); x.fillRect(0, C, A, D - C); x.fillRect(B, C, w - B, D - C);
    geo(); x.lineJoin = x.lineCap = 'round'; const n = this.niveis[v.n], g = limita(1 + (z - 3.6)*.22, 1, 2);
    x.strokeStyle = k.divisa; x.lineWidth = g*.9/e; x.stroke(n.div);
/* a costa é toda recortada: o traço dela afina e some ao aproximar, porque ali o próprio mar já mostra o contorno. A fronteira com os outros países continua */
    const costa = limita((6 - z)/1.4, 0, 1), traco = (p, f) => { x.strokeStyle = k.brilho; x.lineWidth = g*3.6*f/e; x.stroke(p); x.strokeStyle = k.contorno; x.lineWidth = g*1.7*f/e; x.stroke(p); };
    if(costa > 0){ x.globalAlpha = a*costa; traco(n.pais, limita(1 - (z - 3.8)*.25, .5, 1)); x.globalAlpha = a; }
    if(costa < 1) traco(n.seca, 1);
    tela(); x.globalAlpha = a;
  },
  /* nome com a bandeira embaixo; devolve a caixa ocupada */
  placa(v, k, uf, nome, cx, cy, px, bw, alfa, so){
    const {x} = v, b = this.d.bandeiras[uf], bh = bw*b[3]/b[2], ls = nome.split('\n'), al = px*1.12, H = ls.length*al + 3 + bh; x.font = '700 ' + px + 'px ' + FONTE;
    const W = Math.max(bw, ...ls.map(l => x.measureText(l).width)) + 4, r = {x:cx - W/2, y:cy - H/2, w:W, h:H}; if(so) return r;
    x.globalAlpha = alfa; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = Math.max(3, px*.26); x.strokeStyle = k.halo; x.fillStyle = k.texto;
    ls.forEach((l, i) => { const y = r.y + al*(i + .5); x.strokeText(l, cx, y); x.fillText(l, cx, y); });
    const bx = cx - bw/2, by = r.y + ls.length*al + 3; x.fillStyle = k.haste; x.fillRect(bx - .75, by - .75, bw + 1.5, bh + 1.5); x.drawImage(this.bandeiras, b[0], b[1], b[2], b[3], bx, by, bw, bh); return r;
  },
  nomes(v, k){
    const {z, X, Y, w, h, mundo} = v, base = this.zMin || 3.6, br = limita((base + .75 - z)/.25, 0, 1);
    if(br > 0){ const f = limita(mundo*.109/330, .8, 1.7); this.placa(v, k, 'BR', 'BRASIL', X(.3465), Y(.531), 27*f, 74*f, br); }
    const es = limita((z - base - .6)/.25, 0, 1)*limita((Z_NOMES[1] - z)/(Z_NOMES[1] - Z_NOMES[0]), 0, 1); if(!es) return;
    const px = limita(11 + (z - 4.2)*1.7, 11, 15.5), bw = limita(24 + (z - 4.2)*9, 24, 46), ocup = [], feito = new Set(), bate = r => ocup.some(o => r.x < o.x + o.w && r.x + r.w > o.x && r.y < o.y + o.h && r.y + r.h > o.y);
    /* do maior para o menor: nome inteiro; se não couber, a sigla; se nem assim, espera chegar mais perto */
    for(const [uf, nome, ux, uy, raio] of this.maiores || (this.maiores = [...this.d.uf].sort((a, b) => b[4] - a[4]))){
      const cx = X(ux), cy = Y(uy); if(cx < -80 || cy < -80 || cx > w + 80 || cy > h + 80) continue;
      const R = raio*mundo, q = nome.includes(' ') ? nome.replace(/ (?=\S+$)/, '\n') : nome;
      for(const [t, p, b] of [[nome, px, bw], [q, px, bw], [uf, px, bw*.85], [uf, 10, 17]]){
        const r = this.placa(v, k, uf, t, cx, cy, p, b, 0, true); if((t !== uf && r.w > R*3.1) || bate(r)) continue;
        this.placa(v, k, uf, t, cx, cy, p, b, es); ocup.push(r); feito.add(uf); break;
      }
    }
    /* os que não couberam no litoral vão para o mar, ao lado da costa */
    for(const [uf, [ux, uy]] of Object.entries(this.d.mar)){
      if(feito.has(uf)) continue; const r = this.placa(v, k, uf, uf, 0, Y(uy), 10, 18, 0, true); r.x = X(ux) + 7; if(bate(r)) continue;
      this.placa(v, k, uf, uf, r.x + r.w/2, Y(uy), 10, 18, es); ocup.push(r);
    }
  }
});

let camada = null, caixa = null, livre = null;
/* zoom em que o Brasil inteiro cabe na parte livre da tela, e até onde dá para arrastar */
function limites(map){
  if(!caixa) return 0; const t = map.getSize(), f = livre(), W = Math.max(80, t.x - f.esq - f.dir), H = Math.max(80, t.y - f.cima - f.baixo);
  const z = Math.log2(Math.min(W/(caixa[2] - caixa[0]), H/(caixa[3] - caixa[1]))/256), mundo = 256*2**z;
  const x0 = (caixa[0] + caixa[2])/2 - (f.esq + W/2)/mundo, y0 = (caixa[1] + caixa[3])/2 - (f.cima + H/2)/mundo;
  return {z, area:L.latLngBounds([LAT(y0 + t.y/mundo), LNG(x0)], [LAT(y0), LNG(x0 + t.x/mundo)])};
}
async function ligar(map, margens){
  const [d, b, n] = await Promise.all([fetch('lib/brasil.json').then(r => { if(!r.ok) throw new Error('contorno ' + r.status); return r.json(); }), imagem('lib/brasil-bandeiras.webp'), imagem('lib/brasil-nevoa.webp')]);
  caixa = d.caixa; livre = margens; camada = new Camada(d, b, n); return camada;
}
window.MapaLonge = {ligar, limites, Z_FIM};
})();

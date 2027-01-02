/* Pontos de ônibus de Campo Grande: mostrar (do zoom 16 em diante), achar os mais próximos, corrigir e exportar.
   Independente das linhas e dos pontos salvos no app (rotas.stops.v1), que este arquivo não altera.
   Dados: lib/pontos-cg.json -> [número, lat, lng, sentido da via em graus, 1 = conferir, linhas que param ali (da lista antiga)].
   Correções: localStorage 'pontosCG.v1' = {mov:{id:[lat,lng,b]}, del:[id], novos:[[id,lat,lng,b]], ok:[id], linhas:{id:['061']}, prox}.
   Linhas que param no ponto: ed.linhas[id] vale no lugar das do arquivo ([] = nenhuma); saem no arquivo exportado. Por código: PontosCG.definirLinhas(id, ['061','080']). */
(() => {
'use strict';
const CHAVE = 'pontosCG.v1', ZOOM_MIN = 16, ZOOM_3D = 18, RAD = Math.PI/180, ESTREITA = 6;   /* rua com menos de 6 m: o ponto fica em cima do meio-fio; nas outras, 1 m para fora */
let o = null, base = new Map(), pontos = new Map(), camada = null, editando = false, somando = false, desfaz = [], painel = null, barra = null, escondidos = [], relogio = 0, livreEm = null, falhou = false;
const vazio = () => ({mov:{}, del:[], novos:[], ok:[], linhas:{}, prox:0});
let ed = vazio();
try{ const j = JSON.parse(localStorage.getItem(CHAVE)); if(j && typeof j === 'object') ed = Object.assign(vazio(), j); }catch(e){}

const cria = (t, cls, txt) => { const e = document.createElement(t); if(cls) e.className = cls; if(txt !== undefined) e.textContent = txt; return e; };
const botao = (txt, f, cls) => { const b = cria('button', cls, txt); b.type = 'button'; b.onclick = f; return b; };
const nome = p => 'Ponto ' + p.id;
const metros = (a, b, c, d) => { const y = (c-a)*110574, x = (d-b)*111320*Math.cos(a*RAD); return Math.hypot(x, y); };
const dist = m => m < 1000 ? Math.round(m) + ' m' : (m/1000).toFixed(1).replace('.', ',') + ' km';

function grava(){ try{ localStorage.setItem(CHAVE, JSON.stringify(ed)); return true; }catch(e){ o.toast('Não consegui salvar a correção: a memória do app está cheia.'); return false; } }
function monta(){
  pontos = new Map(); const fora = new Set(ed.del);
  const poe = (id, lat, lng, b, conf, ls) => { if(!fora.has(id) && !o.noTerminal(lat, lng)) pontos.set(id, {id, lat, lng, b, conferir:!!conf, linhas:ed.linhas[id] || ls || []}); };
  base.forEach(([id, lat, lng, b, c, ls]) => { const m = ed.mov[id]; m ? poe(id, m[0], m[1], m[2], 0, ls) : poe(id, lat, lng, b === null ? undefined : b, c && !ed.ok.includes(id), ls); });
  ed.novos.forEach(([id, lat, lng, b]) => { const m = ed.mov[id]; poe(id, ...(m || [lat, lng, b]), 0); });
}
/* toda correção passa por aqui: guarda o estado anterior para o "Desfazer" */
function muda(f){ const antes = JSON.stringify(ed); f(); if(!grava()){ ed = JSON.parse(antes); return; } desfaz.push(antes); if(desfaz.length > 50) desfaz.shift(); monta(); atualiza(); pintaBarra(); pintaPainel(); }
function volta(){ if(!desfaz.length) return; ed = JSON.parse(desfaz.pop()); grava(); o.map.closePopup(); monta(); atualiza(); pintaBarra(); pintaPainel(); o.toast('Desfeito.'); }

/* ---------- linhas que param no ponto ---------- */
const limpa = t => { t = String(t || '').trim().toUpperCase().slice(0, 12); const n = t.match(/^\d{1,3}(?!\d)/); return n ? n[0].padStart(3, '0') + (t.slice(n[0].length).match(/^[A-Z]\b/) || [''])[0] : t; };   /* "61 - Moreninhas" = 061 */
const daVez = () => editando ? limpa(o.linha()) : '';   /* linha que está sendo desenhada */
function poeLinhas(id, l){ muda(() => { ed.linhas[id] = [...new Set(l.map(limpa).filter(Boolean))].sort(); }); }
function troca(p, l){ poeLinhas(p.id, p.linhas.includes(l) ? p.linhas.filter(x => x !== l) : p.linhas.concat(l)); }

/* ---------- desenho ---------- */
const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="15" rx="3" fill="#fff"/><rect x="7" y="6" width="10" height="5.5" rx="1" fill="#1565c0"/><circle cx="8.6" cy="15" r="1.3" fill="#1565c0"/><circle cx="15.4" cy="15" r="1.3" fill="#1565c0"/><path d="M7.5 18.5v2M16.5 18.5v2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
const podeCorrigir = () => o.view() === 'list' || o.desenhando();   /* Minhas linhas ou desenho de uma linha, que continua aberta por baixo */
const icPonto = (conf, para) => L.divIcon({className:'pcgm', iconSize:[40,40], iconAnchor:[20,20], html:'<div class="pcg' + (conf ? ' conf' : '') + (para ? ' para' : '') + (editando ? ' ed' : '') + '">' + SVG + '</div>'});
/* de perto, o abrigo em 3D, desenhado por st3Paint (index.html), virado para a rua e recuado para a calçada; na correção continua o ícone, que mostra as cores */
const icAbrigo = p => L.divIcon({className:'pcgm', iconSize:[40,40], iconAnchor:[20,20], html:'<div class="pcg">' + SVG + '<div class="bsp" data-id="cg" data-cg="' + p.id + '"' + (p.b === undefined ? '' : ' style="margin:calc(var(--bsz,44px)*' + (.13*Math.sin(p.b*RAD)).toFixed(3) + ') 0 0 calc(var(--bsz,44px)*' + (.13*Math.cos(p.b*RAD)).toFixed(3) + ')"') + '><canvas width="256" height="256"></canvas></div></div>'});
/* marcadores na tela, por número: só troca o que mudou, senão todos piscam a cada movimento do mapa */
const postos = new Map();
function atualiza(){
  if(!camada) return; const fica = poeNaTela(); if(fica === false) return;
  postos.forEach((v, id) => { if(!fica || !fica.has(id)){ camada.removeLayer(v.m); postos.delete(id); } });
  if(window.st3Paint && [...postos.values()].some(v => v.t3)) st3Paint();
}
/* devolve os números que devem ficar; null = nenhum; false = a correção acabou de fechar e já redesenhou */
function poeNaTela(){
  const map = o.map, fica = new Set();
  const v = o.view(); if(editando && !podeCorrigir()){ edicao(false); return false; }
  const mk = !editando && o.marcando(); if(!editando && !mk && !o.visiveis() || !['list','combo','edit','det'].includes(v) || !pontos.size) return null;
  if(map.getZoom() < ZOOM_MIN) return null;   /* de longe não aparece nada, nem agrupado (pedido do Renato) */
  const q = map.getBounds().pad(.15), s = q.getSouth(), n = q.getNorth(), w = q.getWest(), e = q.getEast(), lv = daVez(), toque = v === 'list' || editando || mk;
  const vis = []; for(const p of pontos.values()) if(p.lat > s && p.lat < n && p.lng > w && p.lng < e && !(escondidos.length && !editando && escondidos.some(k => metros(k.lat, k.lng, p.lat, p.lng) < 25))) vis.push(p);
  const solto = p => {
    const t3 = !editando && !mk && map.getZoom() >= ZOOM_3D, conf = editando && p.conferir, para = !!(mk ? o.para(p.id) : lv && p.linhas.includes(lv)), ch = [p.lat, p.lng, p.b, t3, conf, para, editando, mk, toque].join(), tem = postos.get(p.id);
    fica.add(p.id); if(tem){ if(tem.ch === ch) return; camada.removeLayer(tem.m); }
    const m = L.marker([p.lat, p.lng], {icon:t3 ? icAbrigo(p) : icPonto(conf, para), interactive:toque, draggable:editando, keyboard:toque, title:nome(p), alt:nome(p), zIndexOffset:300}).addTo(camada); postos.set(p.id, {m, ch, t3});
    if(toque) m.on('click', () => mk ? o.marcar(p.id) : abre(p.id));   /* no modo Pontos do desenho, um toque marca ou desmarca */
    if(editando) m.on('dragstart', () => map.closePopup()).on('dragend', () => { const l = m.getLatLng(); solta(p.id, l.lat, l.lng); });
  };
  vis.forEach(solto); return fica;
}
function abre(id){
  const p = pontos.get(id); if(!p) return; const cx = cria('div'); cx.className = 'pcgp'; L.DomEvent.disableClickPropagation(cx);
  cx.append(cria('b', '', nome(p)), cria('div', 'sinfo', p.lat.toFixed(6) + ', ' + p.lng.toFixed(6)));
  const eu = o.eu(); if(eu) cx.append(cria('div', 'sinfo', dist(metros(eu.lat, eu.lng, p.lat, p.lng)) + ' de você, em linha reta'));
  if(!editando) cx.append(cria('div', 'sinfo', p.linhas.length ? 'Linhas que param aqui: ' + p.linhas.join(', ') : 'Nenhuma linha registrada'));
  if(editando){
    const lv = daVez(), re = () => abre(p.id);
    if(lv){ const sim = p.linhas.includes(lv); cx.append(cria('div', 'sinfo' + (sim ? ' sim' : ''), sim ? 'A linha ' + lv + ' para aqui' : 'A linha ' + lv + ' não para aqui'), botao(sim ? 'Marcar que não para' : 'Marcar que para aqui', () => { troca(p, lv); re(); }, sim ? '' : 'primary')); }
    const fs = cria('div', 'fichas'); p.linhas.forEach(l => { const b = botao(l + ' ×', () => { troca(p, l); re(); }); b.setAttribute('aria-label', 'Tirar a linha ' + l + ' deste ponto'); fs.append(b); });
    const f = cria('form', 'duo'), i = cria('input'); i.type = 'text'; i.maxLength = 12; i.autocomplete = 'off'; i.spellcheck = false; i.placeholder = 'Linha (ex.: 061)'; i.setAttribute('aria-label', 'Linha que para neste ponto'); const ok = cria('button', '', 'Incluir'); ok.type = 'submit';
    f.append(i, ok); f.onsubmit = e => { e.preventDefault(); const l = limpa(i.value); if(!l) return; if(!p.linhas.includes(l)) troca(p, l); re(); };
    cx.append(cria('div', 'sinfo', p.linhas.length ? 'Linhas que param aqui (toque para tirar)' : 'Nenhuma linha registrada'), fs, f);
    if(p.conferir) cx.append(cria('div', 'sinfo av', 'Confira o lugar e o lado da rua'), botao('Está certo', () => { o.map.closePopup(); muda(() => ed.ok.push(p.id)); }, 'primary'));
    cx.append(botao('Apagar ponto', () => { o.map.closePopup(); muda(() => ed.del.push(p.id)); o.toast(nome(p) + ' apagado. Para voltar, toque em Desfazer.', 4000); }, 'danger'));
  }
  L.popup({closeButton:false, offset:[0,-12]}).setLatLng([p.lat, p.lng]).setContent(cx).openOn(o.map);
}

/* ---------- calçada: 1 m para fora do meio-fio, à direita do sentido (mesma regra de pontos_cg.py) ---------- */
async function ruas(lat, lng){
  const I = window.MapaBrasil && MapaBrasil.interno; if(!I) return null;
  const n = 2**14, fx = (lng+180)/360*n, fy = (1 - Math.asinh(Math.tan(lat*RAD))/Math.PI)/2*n, m = 40075016.7*Math.cos(lat*RAD)/n, bl = [];
  const f = 60/m; for(let x = Math.floor(fx-f); x <= Math.floor(fx+f); x++) for(let y = Math.floor(fy-f); y <= Math.floor(fy+f); y++) bl.push([x, y]);
  const ds = await Promise.all(bl.map(([x, y]) => I.visoes('base').tileCache.get({z:14, x, y}))), vias = [];   /* metros a partir do ponto; y para baixo */
  ds.forEach((d, i) => { for(const r of d.get('ruas') || []){ const tp = I.TIPO[r.props.k]; if(!tp || r.props.a) continue; const h = I.LARGURA[tp]*(r.props.l === 1 ? .65 : r.props.l === 2 ? .7 : 1)/2;
    for(const g of r.geom){ const ls = g.map(p => [(bl[i][0] + p.x/512 - fx)*m, (bl[i][1] + p.y/512 - fy)*m]); if(ls.some((p, j) => j && Math.min(ls[j-1][0], p[0]) < 70 && Math.max(ls[j-1][0], p[0]) > -70 && Math.min(ls[j-1][1], p[1]) < 70 && Math.max(ls[j-1][1], p[1]) > -70)) vias.push({ls, h, f:h*2 < ESTREITA ? 0 : 1, o:r.props.o || 0, serv:tp === 'serv'}); } } });
  return {vias, n, fx, fy, m};
}
const perto = (v, x, y) => { let r = null, ac = 0; for(let j = 1; j < v.ls.length; j++){ const a = v.ls[j-1], ux = v.ls[j][0]-a[0], uy = v.ls[j][1]-a[1], C = Math.hypot(ux, uy); if(C < .01) continue; const t = Math.max(0, Math.min(1, ((x-a[0])*ux + (y-a[1])*uy)/(C*C))), px = a[0]+ux*t, py = a[1]+uy*t, d = Math.hypot(px-x, py-y); if(!r || d < r.d) r = {d, x:px, y:py, dx:ux/C, dy:uy/C, em:ac + C*t}; ac += C; } return r; };
/* quantos metros o ponto está para dentro da pista (0 = fora dela). null: não deu para saber */
async function naRua(lat, lng){ const R = await ruas(lat, lng); return R && R.vias.length ? Math.max(0, ...R.vias.filter(w => !w.serv).map(w => { const c = perto(w, 0, 0); return c ? w.h - c.d : 0; })) : null; }
/* b: rumo do ônibus, se já se sabe; escolhe a rua e o lado por ele. Sem b, vale o lado em que foi solto */
/* ponto da rua não pode ser puxado para dentro do terminal: se cair lá, procura de novo sem as pistas internas */
async function calcada(lat, lng, b){
  const c = await naGuia(lat, lng, b); if(!c || !o.noTerminal(c.lat, c.lng) || o.noTerminal(lat, lng)) return c;
  const d = await naGuia(lat, lng, b, true); return d && !o.noTerminal(d.lat, d.lng) ? d : null;
}
async function naGuia(lat, lng, b, soRua){
  const R = await ruas(lat, lng); if(!R) return null; const {vias, n, fx, fy, m} = R, bx = Math.sin(b*RAD), by = -Math.cos(b*RAD);
  const em = (v, s) => { let ac = 0; for(let j = 1; j < v.ls.length; j++){ const a = v.ls[j-1], ux = v.ls[j][0]-a[0], uy = v.ls[j][1]-a[1], C = Math.hypot(ux, uy); if(C < .01) continue; if(s <= ac + C && s >= ac){ const t = (s-ac)/C; return {x:a[0]+ux*t, y:a[1]+uy*t, dx:ux/C, dy:uy/C}; } ac += C; } return null; };
  let v = null, a = null, nota = 1e9; for(const w of vias){ if(soRua && w.serv) continue; const c = perto(w, 0, 0); if(!c || c.d > 45) continue; const s = Math.max(0, c.d - w.h) + (w.serv ? 15 : 0) + c.d*.001 + (b === undefined ? 0 : (w.o ? (c.dx*bx + c.dy*by)*w.o : Math.abs(c.dx*bx + c.dy*by)) < .7 ? 20 : 0); if(s < nota){ nota = s; v = w; a = c; } }
  if(!v) return null;
  /* tela: x para leste, y para o sul. direita de (dx,dy) = (-dy,dx) */
  const lado = b !== undefined && Math.abs(a.dx*bx + a.dy*by) >= .7 ? (a.dx*bx + a.dy*by > 0 ? 1 : -1) : v.o || (a.x*a.dy - a.y*a.dx > 0 ? 1 : -1);   /* 1 = direita do traçado */
  const poe = c => [c.x - c.dy*lado*(v.h+v.f), c.y + c.dx*lado*(v.h+v.f)];
  const livre = q => vias.every(w => { const c = perto(w, q[0], q[1]); return !c || c.d >= w.h + (w === v ? v.f - .15 : .45); });
  let q = null, c = a; for(let k = 0; k <= 60 && !q; k++) for(const s of k ? [k, -k] : [0]){ const e = k ? em(v, a.em + s) : a; if(e){ const t = poe(e); if(livre(t)){ q = t; c = e; break; } } }
  if(!q) q = poe(a);
  return {guia:!v.f, lat:Math.atan(Math.sinh(Math.PI*(1 - 2*(fy + q[1]/m)/n)))/RAD, lng:(fx + q[0]/m)/n*360 - 180, b:Math.round((Math.atan2(c.dx*lado, -c.dy*lado)/RAD + 360) % 360)};
}
const arr = x => +x.toFixed(6);
async function solta(id, lat, lng, novo){
  if(o.noTerminal(lat, lng)){ o.toast(o.semPt); const v = postos.get(id), p = pontos.get(id); if(v && p) v.m.setLatLng([p.lat, p.lng]); return; }   /* o T já marca o terminal; arrastado volta para o lugar */
  let c = null; try{ c = await calcada(lat, lng); }catch(e){}
  const poe = p => muda(() => { const v = [arr(p.lat), arr(p.lng), p.b]; if(ed.novos.some(x => x[0] === id) || base.has(id)) ed.mov[id] = v; else { ed.novos.push([id, ...v]); ed.prox = id; } });
  poe(c || {lat, lng}); if(!c){ o.toast((novo ? nome({id}) + ' adicionado. ' : '') + 'Não achei rua perto: ficou onde você soltou.', 4000); return; }
  const cx = cria('div', 'pcgp'); L.DomEvent.disableClickPropagation(cx);
  cx.append(cria('b', '', nome({id}) + (novo ? ' adicionado' : ' movido')), cria('div', 'sinfo', c.guia ? 'Ajustado: em cima do meio-fio (rua estreita)' : 'Ajustado: 1 m fora do meio-fio, à direita'), botao('Deixar onde eu soltei', () => { o.map.closePopup(); desfaz.pop(); poe({lat, lng, b:c.b}); }));
  L.popup({closeButton:false, offset:[0,-12]}).setLatLng([c.lat, c.lng]).setContent(cx).openOn(o.map);
}

/* ---------- correção ---------- */
function edicao(on){
  if(on === editando) return; if(on && !podeCorrigir()){ o.toast('Termine a escolha aberta no desenho antes de corrigir os pontos.', 4000); return; } editando = on; somando = false; if(on) fecha(); else o.map.closePopup(); document.body.classList.toggle('pcg-ed', on);
  if(on){ o.sairDoLivre(); if(o.map.getZoom() < ZOOM_MIN) o.map.setZoom(17); o.map.on('click', toca); } else o.map.off('click', toca);
  pintaBarra(); atualiza();
}
function toca(e){
  if(!somando) return; somando = false; pintaBarra();
  const id = Math.max(ed.prox, ...base.keys(), ...ed.novos.map(x => x[0]), 0) + 1; solta(id, e.latlng.lat, e.latlng.lng, true);
}
function pintaBarra(){
  if(!barra){ barra = cria('div'); barra.id = 'pcgBarra'; document.body.append(barra); }
  barra.hidden = !editando; if(!editando) return; barra.textContent = '';
  const conf = [...pontos.values()].filter(p => p.conferir), ln = cria('div', 'lin');
  const ad = botao(somando ? 'Cancelar' : 'Adicionar', () => { somando = !somando; o.map.closePopup(); pintaBarra(); }, somando ? '' : 'primary'), df = botao('Desfazer', volta); df.disabled = !desfaz.length;
  ln.append(ad, df, botao(o.view() === 'edit' ? 'Voltar à linha' : 'Pronto', () => edicao(false)));
  const lv = daVez(); barra.append(cria('div', 'tx', o.map.getZoom() < ZOOM_MIN ? 'Aproxime o mapa para ver os pontos.' : somando ? 'Toque no mapa, no lado certo da rua.' : lv ? 'Verde: a linha ' + lv + ' para. Toque no ponto para mudar, ou arraste para mover.' : 'Toque num ponto para mudar as linhas ou apagar. Arraste para mover.'), ln);
  if(conf.length && !somando) barra.append(botao('Ver próximo a conferir (' + conf.length + ')', () => {
    const c = o.map.getCenter(), at = o.map._popup && o.map._popup.isOpen() ? o.map._popup.getLatLng() : null, l = conf.map(p => [metros(c.lat, c.lng, p.lat, p.lng), p]).filter(([, p]) => !(at && at.lat === p.lat && at.lng === p.lng)).sort((a, b) => a[0]-b[0]); if(l.length) vai(l[0][1]); }, 'larg'));
}
function vai(p){ o.sairDoLivre(); o.map.setView([p.lat, p.lng], Math.max(18, o.map.getZoom()), {animate:false}); atualiza(); abre(p.id); }

/* ---------- painel: 5 mais próximos, corrigir e exportar ---------- */
function proximos(n = 5){ const eu = o.eu(); return eu ? [...pontos.values()].map(p => ({p, d:metros(eu.lat, eu.lng, p.lat, p.lng)})).sort((a, b) => a.d-b.d).slice(0, n) : []; }
/* rua de cada ponto do arquivo (lib/pontos-ruas.json: {rua:[números]}), tirada do mapa; carrega ao abrir o painel */
let ruaDe = null, ruasEm = null, busca = null, lista = null;
const semAcento = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ABREV = {av:'avenida', r:'rua', dr:'doutor', gen:'general', mal:'marechal', pres:'presidente', cel:'coronel', prof:'professor', trav:'travessa'};
function carregaRuas(){ return ruasEm = ruasEm || fetch('lib/pontos-ruas.json').then(r => { if(!r.ok) throw 0; return r.json(); }).then(j => { ruaDe = new Map(); for(const n in j){ const s = semAcento(n); j[n].forEach(id => ruaDe.set(id, {n, s})); } pintaPainel(); }).catch(() => { ruasEm = null; }); }
/* número: o ponto com esse número e os pontos da linha com esse número. Texto: nome da rua, em qualquer ordem e com abreviação. Os mais perto primeiro */
function procura(q){
  const t = semAcento(q).replace(/[.,]/g, ' ').trim(); if(!t) return null;
  const num = (t.match(/^(?:(?:ponto|linha)\s+)?(\d{1,4}[a-z]?)$/) || [])[1], soLinha = /^linha/.test(t), soPonto = /^ponto/.test(t), eu = o.eu() || (c => ({lat:c.lat, lng:c.lng}))(o.map.getCenter()), r = [];
  const ps = t.split(/\s+/).map(w => ABREV[w] || w), l = num && limpa(num);
  for(const p of pontos.values()){ let k = -1; if(num){ if(!soLinha && String(p.id) === num) k = 0; else if(!soPonto && p.linhas.includes(l)) k = 1; } else { const s = ruaDe && ruaDe.get(p.id); if(s && ps.every(w => s.s.includes(w))) k = 1; } if(k >= 0) r.push({p, k, d:metros(eu.lat, eu.lng, p.lat, p.lng)}); }
  return r.sort((a, b) => a.k-b.k || a.d-b.d);
}
function fecha(){ clearInterval(relogio); relogio = 0; if(painel){ painel.hidden = true; painel.classList.remove('alto'); painel.style.maxHeight = ''; } }
/* o painel já abre no alto da tela: ao tocar na pesquisa o teclado sobe e ele só encolhe, sem pular */
function cabe(){ if(painel && painel.classList.contains('alto')) painel.style.maxHeight = Math.max(180, Math.min(Math.round(screen.height*.8), (window.visualViewport ? visualViewport.height : innerHeight) - 20)) + 'px'; }
function mostra(){
  if(!podeCorrigir()){ o.toast('Abra Minhas linhas ou o desenho de uma linha para usar os pontos.'); return; }
  if(editando) edicao(false); o.map.closePopup();
  if(!painel){
    painel = cria('div'); painel.id = 'pcgPainel'; painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-label', 'Pontos de ônibus'); document.body.append(painel);
    const cab = cria('div', 'cab'); cab.append(cria('b', '', 'Pontos de ônibus'), Object.assign(botao('×', fecha, 'ghost'), {ariaLabel:'Fechar'}));
    busca = cria('input'); Object.assign(busca, {type:'search', placeholder:'Rua, linha ou número do ponto', autocomplete:'off', spellcheck:false, enterKeyHint:'search', maxLength:40}); busca.setAttribute('autocorrect', 'off'); busca.setAttribute('aria-label', 'Procurar ponto');
    busca.oninput = () => { lista.scrollTop = 0; pintaPainel(); }; busca.onkeydown = e => { if(e.key === 'Enter') busca.blur(); }; busca.onfocus = cabe; if(window.visualViewport) visualViewport.addEventListener('resize', cabe);
    lista = cria('div', 'lista'); const r = cria('div', 'lin'); r.append(botao('Corrigir pontos', () => edicao(true)), botao('Exportar arquivo', exporta)); painel.append(cab, busca, lista, r);
  }
  busca.value = ''; painel.hidden = false; painel.classList.add('alto'); cabe(); o.gps(); carregaRuas(); pintaPainel(); clearInterval(relogio); relogio = setInterval(pintaPainel, 1500);
}
let ultimo = '';
function pintaPainel(){
  if(!painel || painel.hidden) return; if(!podeCorrigir()) return fecha();
  const r = procura(busca.value), l = r ? r.slice(0, 40) : proximos(), semRua = r && !ruaDe && !/\d/.test(busca.value);
  const av = !pontos.size ? (falhou ? 'Não consegui carregar os pontos. Abra o app de novo com internet.' : 'Carregando os pontos…') : r ? (r.length ? '' : semRua ? 'Carregando as ruas…' : 'Nenhum ponto encontrado.') : o.eu() ? '' : 'Procurando sua localização. Se pedir, permita o uso do GPS.';
  const ch = JSON.stringify([av, r && r.length, l.map(x => [x.p.id, dist(x.d), x.p.linhas.length]), !!ruaDe]); if(ch === ultimo && lista.firstChild) return; ultimo = ch;   /* igual: não redesenha, para não perder o toque nem a rolagem */
  lista.textContent = ''; if(av) lista.append(cria('p', '', av)); else lista.append(cria('small', '', r ? (r.length === 1 ? '1 ponto encontrado' : r.length > l.length ? r.length + ' pontos encontrados, os ' + l.length + ' mais perto' : r.length + ' pontos encontrados') : 'Mais próximos de você, em linha reta'));
  l.forEach(({p, d}) => { const b = botao('', () => { fecha(); vai(p); }, 'item'), t = cria('span', 'nm'), s = ruaDe && ruaDe.get(p.id); t.append(cria('b', '', nome(p))); if(s) t.append(cria('small', 'nt', s.n)); if(p.linhas.length) t.append(cria('small', 'nt', p.linhas.join(', '))); b.append(t, cria('span', 'd', dist(d))); lista.append(b); });
}
function geojson(){ return {type:'FeatureCollection', features:[...pontos.values()].sort((a, b) => a.id-b.id).map(p => ({type:'Feature', geometry:{type:'Point', coordinates:[p.lng, p.lat]}, properties:{id:p.id, nome:nome(p), linhas:p.linhas, ...(p.b !== undefined && {sentido:p.b})}}))}; }
function exporta(){
  if(!pontos.size) return; const u = URL.createObjectURL(new Blob([JSON.stringify(geojson())], {type:'application/geo+json'})), a = cria('a');
  a.href = u; a.download = 'pontos_onibus_campo_grande_corrigido.geojson'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); o.toast(pontos.size.toLocaleString('pt-BR') + ' pontos exportados.');
}

/* ---------- ligação com o app ---------- */
const CSS = `.pcg{width:40px;height:40px;display:grid;place-items:center}.pcg svg{width:24px;height:24px;border-radius:50%;background:#1565c0;border:1.5px solid #fff;box-shadow:0 1px 4px #0007;padding:2px}.pcg .bsp{left:calc(20px - var(--bsz,44px)/2);top:calc(20px - var(--bsz,44px)/2)}.pcg:has(.bsp.rdy) svg{display:none}.pcg.ed svg{width:30px;height:30px}.pcg.conf svg{background:#e65100}.pcg.para svg{background:#1b8a4b}.pcg.para.conf svg{border-color:#ff9d3c;border-width:3px}
.pcgp{display:flex;flex-direction:column;gap:6px;min-width:170px}.pcgp b{font-size:16px}.pcgp .av{color:var(--accent)}.pcgp .sim{color:var(--ok)}.pcgp .sinfo{white-space:normal;max-width:230px}.pcgp .fichas{display:flex;flex-wrap:wrap;gap:5px;max-width:230px;max-height:140px;overflow:auto}.leaflet-popup-content .pcgp .fichas button{min-height:36px;padding:0 10px;font-size:14px}.pcgp .duo input{flex:1;min-width:0;width:110px;min-height:40px}.pcgp .duo button{flex:none!important}
#pcgPainel,#pcgBarra{position:fixed;left:10px;right:10px;margin:0 auto;max-width:440px;background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 8px 26px #000a;font-size:15px}
#pcgPainel[hidden],#pcgBarra[hidden]{display:none}#pcgPainel{z-index:1200;bottom:calc(12px + env(safe-area-inset-bottom));max-height:80vh;overflow:auto}#pcgBarra{z-index:1100;bottom:calc(12px + env(safe-area-inset-bottom))}
#pcgPainel .cab{display:flex;justify-content:space-between;align-items:center;font-size:17px}#pcgPainel .cab button{min-width:44px;font-size:22px}#pcgPainel p{margin:4px 0}#pcgPainel small{color:var(--muted)}
#pcgPainel.alto{bottom:auto;top:calc(10px + env(safe-area-inset-top))}#pcgPainel{overflow:hidden!important}#pcgPainel input{width:100%;font:inherit;font-size:16px;min-height:46px;flex:none;padding:0 12px;background:var(--panel2);color:var(--text);border:1px solid var(--line);border-radius:12px;color-scheme:dark}#pcgPainel .lista{display:flex;flex-direction:column;gap:6px;overflow:auto;min-height:60px;overscroll-behavior:contain}#pcgPainel .cab,#pcgPainel .lin{flex:none}#pcgPainel .nm{display:flex;flex-direction:column;text-align:left;min-width:0}#pcgPainel .nm small{font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pcgPainel .item .d{flex:none;padding-left:8px}
#pcgPainel .item{display:flex;justify-content:space-between;min-height:46px;align-items:center;width:100%;flex:none;padding:6px 12px}#pcgPainel .item .d{color:var(--accent);font-variant-numeric:tabular-nums}
#pcgPainel .lin,#pcgBarra .lin{display:flex;gap:8px}#pcgPainel .lin button,#pcgBarra .lin button{flex:1;min-height:46px;padding:0 8px}#pcgBarra .larg{min-height:44px}#pcgBarra button:disabled{opacity:.45}
body.pcg-ed #sheet,body.pcg-ed #fabs{visibility:hidden}body.pcg-ed .leaflet-marker-icon:not(.pcgm),body.pcg-ed .leaflet-overlay-pane path{pointer-events:none!important}`;
window.PontosCG = {
  async ligar(op){
    o = op; const s = cria('style'); s.textContent = CSS; document.head.append(s); camada = L.layerGroup().addTo(o.map); o.map.on('moveend', atualiza); o.map.on('zoomend', () => { if(editando) pintaBarra(); });
    try{ const r = await fetch('lib/pontos-cg.json'); if(!r.ok) throw 0; (await r.json()).pontos.forEach(p => base.set(p[0], p)); }catch(e){ falhou = true; pintaPainel(); return; }
    monta(); atualiza(); pintaPainel(); o.pronto();
  },
  um:id => pontos.get(id), procura, atualiza, mostra, corrigir:() => edicao(true), exportar:exporta, geojson, proximos, calcada, naRua,
  get editando(){ return editando; },
  /* pontos já mostrados pela linha aberta: o ponto novo ao lado deles não aparece, para não ficar dobrado */
  esconder(l){ escondidos = l; },
  perto(lat, lng, raio){ return [...pontos.values()].filter(p => metros(lat, lng, p.lat, p.lng) < raio && !escondidos.some(k => metros(k.lat, k.lng, p.lat, p.lng) < 25)).map(p => ({lat:p.lat, lng:p.lng, nome:nome(p)})); },
  /* para a navegação. tem: a linha está registrada em algum ponto; pontos: todos, com para = ela para ali */
  daLinha(linha){ const l = limpa(linha), r = [...pontos.values()].map(p => ({id:'pcg' + p.id, name:'', lat:p.lat, lng:p.lng, b:p.b, para:!!l && p.linhas.includes(l)})); return {tem:r.some(p => p.para), pontos:r}; },
  definirLinhas(id, l){ if(!pontos.has(id) || !Array.isArray(l)) return false; poeLinhas(id, l); return true; }
};
})();

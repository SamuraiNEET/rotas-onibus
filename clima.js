/* Clima da posição atual (Open-Meteo, sem chave, para app sem anúncio nem assinatura; dados CC BY 4.0).
   Uma busca traz as próximas horas em passos de 15 minutos: entre uma busca e outra, o app já sabe quando a chuva prevista começa ou para. */
(() => {
'use strict';
const PASSO = 900;
/* 0 sem chuva, 1 chuva fraca, 2 chuva forte. mm: chuva em 15 minutos; cod: código de tempo da OMM */
function nivel(mm, cod){
  if([65,67,82,95,96,99].includes(cod) || mm >= 2.5) return 2;
  return (cod >= 51 && cod <= 67) || (cod >= 80 && cod <= 82) || cod >= 95 || mm >= .2 ? 1 : 0;
}
/* a posição vai arredondada para cerca de 1 km, o bastante para o tempo */
const url = (lat, lng) => urls([[lat, lng]]), urls = ps => 'https://api.open-meteo.com/v1/forecast?latitude=' + ps.map(p => p[0].toFixed(2)).join() + '&longitude=' + ps.map(p => p[1].toFixed(2)).join() + '&current=cloud_cover&minutely_15=temperature_2m,precipitation,weather_code&past_minutely_15=1&forecast_minutely_15=24&timeformat=unixtime';
function ler(j){
  const m = j && j.minutely_15; if(!m || !Array.isArray(m.time)) return null;
  const p = m.time.map((t, i) => ({t, temp:m.temperature_2m[i], mm:+m.precipitation[i] || 0, cod:m.weather_code[i]})).filter(q => q.temp != null && q.cod != null);
  return p.length ? {p, nuvens:+(j.current || {}).cloud_cover || 0} : null;
}
/* o tempo num instante (ms). Devolve null quando a previsão guardada já venceu */
function em(d, ms){
  const s = ms/1000, i = d ? d.p.findIndex(q => q.t >= s) : -1; if(i < 0 || d.p[i].t - s > PASSO) return null;
  const a = d.p[i], b = d.p[i-1] || a, k = (a.t - s)/PASSO, n = nivel(a.mm, a.cod), prox = d.p.slice(i+1, i+9), falta = q => Math.max(5, Math.round((q.t - PASSO - s)/300)*5);
  const o = {nivel:n, cod:a.cod, temp:Math.round(a.temp + (b.temp - a.temp)*k), nuvens:d.nuvens, depois:''};
  const niv = prox.map(q => nivel(q.mm, q.cod)), quando = (txt, j) => { o.depois = txt + ' em ' + falta(prox[j]) + ' min'; };
  if(!n){ const j = niv.findIndex(v => v > 0); if(j >= 0) quando(niv[j] === 2 ? 'Chuva forte' : 'Chuva', j); else if(prox.length >= 8) o.depois = 'Sem chuva por 2 horas'; }
  else { const f = n === 1 ? niv.indexOf(2) : -1, j = niv.findIndex((v, q) => !v && !niv[q+1]); if(f >= 0 && (j < 0 || f < j)) quando('Chuva forte', f); else if(j >= 0) quando('A chuva para', j); }
  return o;
}
function texto(o, noite){
  const c = o.cod;
  if(c >= 95) return ['⛈️', 'Temporal']; if(o.nivel === 2) return ['🌧️', 'Chuva forte'];
  if(o.nivel) return ['🌦️', c >= 51 && c <= 57 ? 'Garoa' : 'Chuva fraca'];
  if(c === 45 || c === 48) return ['🌫️', 'Neblina']; if(c === 3 || o.nuvens >= 85 && c > 1) return ['☁️', 'Nublado'];
  if(c === 2) return [noite ? '☁️' : '⛅', 'Parcialmente nublado']; if(c === 1) return [noite ? '🌙' : '🌤️', 'Poucas nuvens'];
  return [noite ? '🌙' : '☀️', 'Céu limpo'];
}
/* mudança drástica: chuva começa, para, aperta ou afrouxa; temporal; neblina; 5 graus ou mais desde a última legenda */
const classe = o => o.cod >= 95 ? 3 : o.nivel ? o.nivel : o.cod === 45 || o.cod === 48 ? 4 : 0;
const drastica = (a, b) => !!a && !!b && (classe(a) !== classe(b) || Math.abs(a.temp - b.temp) >= 5);
/* chuva prevista mais à frente: ps = [{d: previsão do ponto, m: metros até ele, seg: segundos até chegar}], em ordem.
   Devolve o primeiro ponto em que vai chover na hora da passagem, ou chover mais forte do que aqui */
function frente(ps, aqui, ms){
  for(const p of ps){ const o = em(p.d, ms + p.seg*1000); if(o && o.nivel > aqui) return {...p, nivel:o.nivel, txt:(o.nivel === 2 ? 'Chuva forte' : 'Chuva') + ' na rota em ' + Math.max(1, Math.round(p.m/1000)) + ' km'}; }
  return null;
}
window.Clima = {url, urls, frente, ler, em, texto, drastica};
})();

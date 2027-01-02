const APP='rotas-app-v267';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'firebase-config.js', 'i18n.js', 'terminais-trajetos.js', 'mapa-brasil.js', 'mapa-navegar.js', 'clima.js', 'pontos-cg.js', 'lib/pontos-cg.json', 'lib/pontos-ruas.json', 'mapa-longe.js', 'lib/brasil.json', 'lib/brasil-bandeiras.webp', 'lib/brasil-nevoa.webp', 'sombra-veiculo.js', 'luzes-veiculo.js', 'lib/pmtiles.js', 'lib/protomaps-leaflet.js', 'icon-192.png', 'icon-512.png'];
const LIBS = ['https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(APP);
    /* 'reload': ignora o cache do navegador, senão uma cópia velha (ex.: terminais-trajetos.js) entra na versão nova */
    await c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})));
    for (const u of LIBS) { try { const r = await fetch(u, {mode: 'cors'}); if (r.ok) await c.put(u, r); } catch (_) {} }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && !k.startsWith('mapa-brasil-')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.pathname.startsWith('/mapa-brasil/')) return;   /* o mapa é lido em pedaços e guardado por mapa-brasil.js */
  if (u.origin === location.origin || LIBS.includes(req.url) || req.url.startsWith('https://unpkg.com/three@0.160.0/')) {
    e.respondWith((async () => {
      const c = await caches.open(APP), hit = await c.match(req, {ignoreSearch: true});
      const net = fetch(req, u.origin === location.origin ? {cache: 'no-cache'} : undefined).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    })());
  }
});

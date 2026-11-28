// Service worker: shell dell'app in cache (aggiornata in background), dati con rete prima e cache come riserva offline.
const CACHE = 'magodel8-v12';
const SHELL = ['./', 'index.html', 'app.js', 'previsione.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  // cache: 'reload' salta la cache del browser (GitHub Pages: 10 minuti), così i file sono tutti della stessa versione
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';   // font del titolo, tenuti in cache per l'offline
  if (req.method !== 'GET' || (url.origin !== location.origin && !isFont)) return;
  const isData = url.pathname.includes('/data/');
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req);
    // 'no-cache': chiede sempre al server se il file è cambiato
    const net = fetch(req, isFont ? undefined : { cache: 'no-cache' }).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    if (isData) return (await net) || hit || Response.error();   // dati: rete prima
    return hit || (await net) || Response.error();               // shell: cache subito, aggiorna in background
  }));
});

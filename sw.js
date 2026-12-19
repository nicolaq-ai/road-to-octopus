// Prima la rete, poi la copia salvata: le modifiche arrivano subito, e l'app si apre anche offline.
const CACHE = 'rto-v1';
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    const c = r.clone();
    caches.open(CACHE).then((k) => k.put(e.request, c));
    return r;
  }).catch(() => caches.match(e.request)));
});

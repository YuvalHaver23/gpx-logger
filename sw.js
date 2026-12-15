// Keeps a copy of the page so it can be reloaded with no reception. Optional: the page works without it.
const C = 'gpx-logger-1';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.add(new Request('./', {cache: 'reload'}))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;               // clock checks go straight to the network
  e.respondWith((async () => {
    const c = await caches.open(C);
    const net = fetch(e.request).then(r => { if (r.ok) c.put('./', r.clone()); return r; });
    net.catch(() => {});
    const slow = new Promise(r => setTimeout(r, 3000));
    const r = await Promise.race([net.catch(() => null), slow]);
    return r || await c.match('./') || net;
  })());
});

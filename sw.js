// Offline: prima la rete (così dati e versioni nuove arrivano subito), senza rete la cache.
const CACHE = 'aka'
const FILE = ['./', 'assets/app.js', 'assets/app.css', 'data/nespula.json', 'manifest.webmanifest', 'icona.svg']
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE))) })
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return
  e.respondWith(fetch(e.request)
    .then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)) } return r })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))))
})

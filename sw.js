/* Offline support. The app never sends your data anywhere: this only stores the app's own files.
   Strategy: always try the network first (so updates show up right away),
   and fall back to the saved copy when the phone is offline or the network is too slow. */
const CACHE = 'ccl-v38';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './xlsx.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const TIMEOUT_MS = 4000;

self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache so we never store stale files
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
      const res = await fetch(req, { cache: 'no-cache', signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (_) {
      const hit = await cache.match(req, { ignoreSearch: true });
      return hit || (req.mode === 'navigate' ? cache.match('./index.html') : Response.error());
    }
  })());
});

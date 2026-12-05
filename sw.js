// Minimaler Service Worker: App funktioniert auch ohne Netz (z. B. im Keller-Gym).
// Netz zuerst, damit Updates sofort ankommen; bei fehlendem Netz aus dem Cache.
const CACHE = 'kb-timer-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './kb-icon-192.png', './kb-icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

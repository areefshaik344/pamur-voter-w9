const CACHE_NAME = 'pamur-voter-w9-v36';
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(['./', 'index.html']).catch(() => {}))
  );
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => k !== CACHE_NAME && caches.delete(k))))
  );
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = e.request.url;
  if (u.includes('/photos/')) {
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then((res) => res || fetch(e.request).then((fRes) => {
        if (fRes.status === 200) {
          const clone = fRes.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone).catch(() => {}));
        }
        return fRes;
      })).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }
  e.respondWith(
    fetch(e.request).then((fRes) => {
      if (fRes.status === 200 && (e.request.mode === 'navigate' || u.includes('.html') || u.includes('.json') || u.endsWith('/'))) {
        const clone = fRes.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone).catch(() => {}));
      }
      return fRes;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

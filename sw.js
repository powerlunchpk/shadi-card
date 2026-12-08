const CACHE_SHELL = 'im-shadi-shell-v14';
const CACHE_ASSETS = 'im-shadi-assets-v14';
const VALID_CACHES = [CACHE_SHELL, CACHE_ASSETS];

const CORE_ASSETS = [
  '/',
  '/styles.css',
  '/app.js',
  '/assets/palace-doors-poster.webp',
  '/assets/hero-badshahi.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_SHELL)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !VALID_CACHES.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Never intercept Range requests (MP4/MP3 byte-range streaming)
  if (req.headers.has('range')) return;

  const url = new URL(req.url);

  // Cache-first for static media assets & fonts
  const isSameOriginAsset = url.origin === self.location.origin && url.pathname.startsWith('/assets/');
  const isFontOrCdn =
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com';

  if (isSameOriginAsset || isFontOrCdn) {
    event.respondWith(
      caches.open(CACHE_ASSETS).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.status === 200) {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // Network-first for HTML document navigations (fresh shell when online, instant offline fallback)
  if (url.origin === self.location.origin && req.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_SHELL).then((cache) =>
        fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          })
          .catch(() => cache.match(req).then((hit) => hit || cache.match('/')))
      )
    );
    return;
  }

  // Stale-while-revalidate for same-origin CSS/JS shell
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE_SHELL).then((cache) =>
        cache.match(req).then((cached) => {
          const networkPromise = fetch(req)
            .then((res) => {
              if (res && res.status === 200) {
                cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => cached);
          return cached || networkPromise;
        })
      )
    );
  }
});

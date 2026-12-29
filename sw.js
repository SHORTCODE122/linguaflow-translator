const CACHE_NAME = 'linguaflow-v1.0.0';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './languages.js',
  './app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Never cache live translation / transliteration API calls
  if (
    url.hostname.includes('translate.googleapis.com') ||
    url.hostname.includes('mymemory.translated.net') ||
    url.hostname.includes('inputtools.google.com')
  ) {
    return;
  }

  // Same-origin app shell: cache-first, fallback to network, then index.html for navigations
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          // Refresh cache silently in the background for non-icon updates
          if (request.mode === 'navigate' || /\.(html|css|js|webmanifest)$/.test(url.pathname)) {
            fetch(request)
              .then((res) => {
                if (res && res.ok) {
                  const copy = res.clone();
                  caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                }
              })
              .catch(() => {});
          }
          return cached;
        }
        return fetch(request)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return res;
          })
          .catch(() => {
            if (request.mode === 'navigate') {
              return caches.match('./index.html');
            }
            return new Response('Offline', { status: 503, statusText: 'Offline' });
          });
      })
    );
    return;
  }

  // External fonts: network-first with cache fallback
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
  }
});

/* Qalam Service Worker — PWABuilder-compatible app shell & offline fallback */
const CACHE_NAME = 'qalam-app-shell-v1';
const APP_SHELL_URLS = [
  '/',
  '/index.html',
  '/favicon.ico',
  '/favicon-64.png',
  '/apple-touch-icon.png',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
];

function shouldBypassCache(url) {
  // Never intercept non-HTTP schemes, API routes, PDFs, scanned book pages, Vite dev modules,
  // or live Firebase / Google Auth traffic.
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith('/api/')) return true;
    if (url.pathname.startsWith('/__/')) return true;
    if (url.pathname.startsWith('/assets/books/')) return true;
    if (url.pathname.startsWith('/@vite') || url.pathname.startsWith('/@id')) return true;
    if (url.pathname.startsWith('/src/') || url.pathname.startsWith('/node_modules/')) return true;
    if (/\.pdf$/i.test(url.pathname)) return true;
    if (url.pathname === '/sw.js') return true;
    return false;
  }

  // Bypass Firebase & Google Auth external endpoints completely
  if (
    /(firestore|identitytoolkit|securetoken|firebase|firebaseinstallations)\.googleapis\.com$/i.test(
      url.hostname
    )
  ) {
    return true;
  }

  return true;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          APP_SHELL_URLS.map((assetUrl) =>
            cache.add(assetUrl).catch(() => undefined)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('qalam-app-shell-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (shouldBypassCache(url)) return;

  // Navigation requests: network-first so users always get updates, falling back to cached shell offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('/index.html') || caches.match('/'))
        )
    );
    return;
  }

  // Same-origin static assets: network-first with cache fallback so updates arrive promptly
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});

// Service worker : fonctionnement hors ligne.
// Stratégie « cache d'abord, mise à jour en arrière-plan » : une nouvelle version
// du site apparaît au deuxième chargement. Change CACHE pour forcer un nettoyage.
const CACHE = 'fitness-v4';
const ASSETS = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './js/app.js', './js/db.js', './js/data.js', './js/i18n.js', './js/health.js',
  './fonts/poppins-latin-500-normal.woff2', './fonts/poppins-latin-600-normal.woff2',
  './fonts/poppins-latin-700-normal.woff2', './fonts/poppins-latin-800-normal.woff2',
  './fonts/inter-latin-wght-normal.woff2',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req)
        .then((res) => { if (res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => cached || cache.match('./index.html'));
      return cached || network;
    })
  );
});

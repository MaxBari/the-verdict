/* THE VERDICT — cache hors-ligne (démonstration)
   Stratégie : réseau d'abord, cache en secours.
   L'application reste donc toujours à jour quand il y a du réseau,
   et continue de fonctionner sans connexion (utile pour une démo
   en classe sur un Wi-Fi capricieux). */
const CACHE = 'the-verdict-v4';
const FICHIERS = [
  './', './index.html', './css/app.css', './js/data.js', './js/app.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './fonts/inter.woff2', './fonts/montserrat-italic.woff2', './fonts/playfair-italic.woff2',
  './img/plateau.jpg', './img/nabilla.jpg',
  './img/p-camille.jpg', './img/p-samir.jpg', './img/p-lea.jpg', './img/p-thomas.jpg',
  './img/p-ines.jpg', './img/p-hugo.jpg', './img/p-sarah.jpg', './img/p-julien.jpg', './img/p-claire.jpg',
  './img/replay-1.jpg', './img/replay-2.jpg', './img/replay-3.jpg', './img/replay-4.jpg', './img/replay-5.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.allSettled(FICHIERS.map(f => c.add(f))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok && new URL(req.url).origin === location.origin) {
        const copie = res.clone();
        caches.open(CACHE).then(c => c.put(req, copie)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(req).then(hit => hit || caches.match('./index.html'))
    )
  );
});

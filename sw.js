// Offline-Cache. Bei jeder Änderung an der App die Versionsnummer erhöhen.
const VERSION = 'nt-v1';
const FILES = [
  './', 'index.html', 'manifest.json', 'css/app.css',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js', 'js/store.js', 'js/foods.js', 'js/calc.js', 'js/state.js', 'js/photos.js', 'js/ui.js',
  'js/views/dashboard.js', 'js/views/diary.js', 'js/views/planner.js', 'js/views/habits.js',
  'js/views/skincare.js', 'js/views/water.js', 'js/views/stats.js', 'js/views/tutorial.js', 'js/views/settings.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Erst das Netz versuchen (damit Updates ankommen), ohne Netz aus dem Cache antworten.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});

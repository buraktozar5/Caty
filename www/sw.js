/* Offline cache for the browser version (the Android app ships its files locally). */
var CACHE = 'pawtrail-v1.0.0';
var FILES = ['./', 'index.html', 'css/style.css', 'manifest.webmanifest',
  'js/engine.js', 'js/levels.js', 'js/i18n.js', 'js/storage.js', 'js/audio.js', 'js/art.js', 'js/platform.js',
  'js/house.js', 'js/progress.js', 'js/game.js', 'js/ui.js',
  'fonts/baloo-2-latin-600-normal.woff2', 'fonts/baloo-2-latin-800-normal.woff2',
  'fonts/baloo-2-latin-ext-600-normal.woff2', 'fonts/baloo-2-latin-ext-800-normal.woff2',
  'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      if (res && res.ok && new URL(e.request.url).origin === location.origin) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});

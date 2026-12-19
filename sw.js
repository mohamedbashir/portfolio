/* Service worker: makes the portfolio load offline after the first visit.
   Pages use network-first (always fresh when online), static files use cache-first.
   Bump VERSION when you change files so returning visitors get the new ones. */
var VERSION = 'v23';
var CACHE = 'mb-' + VERSION;
var CORE = ['./', 'index.html', 'cv.html', '404.html', 'photo.jpg', 'assets/site.css?v=19', 'assets/site.js?v=19', 'assets/theme.js?v=19', 'assets/post.svg', 'favicon.svg', 'manifest.webmanifest', 'icons/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('mb-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  // only same-origin files, Google Fonts and the Lenis script; never APIs (GitHub stats, forms, analytics)
  var cacheable = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || url.hostname === 'unpkg.com';
  if (!cacheable || /\.pdf$/.test(url.pathname)) return;   // downloads always go straight to the network

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      if (res.ok) caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (r) { return r || caches.match('index.html'); });
    }));
    return;
  }

  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) {
      if (res.ok || res.type === 'opaque') { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});

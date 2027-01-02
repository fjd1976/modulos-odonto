// Service worker mínimo: permite instalar la app. Guarda la pantalla para abrirla rápido;
// los datos siempre se piden al servidor (acá nunca se guardan datos de pacientes).
importScripts('version.js');
const CACHE = 'modulos-v' + self.APP_VERSION;
const BASE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './version.js', './farmacos.js', './parte.js', './practicas.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Primero la red (para recibir siempre la última versión); si no hay conexión, la copia guardada.
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request)));
});

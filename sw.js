// service worker: guarda la herramienta para usarla sin conexión.
// al cambiar index.html, parametrico.html o p5.min.js, subir la versión para que se actualice el caché.
const VERSION = 'telar-v2';
const ARCHIVOS = [
  './',
  'index.html',
  'parametrico.html',
  'p5.min.js',
  'manifest.json',
  'img/icono-180.png',
  'img/icono-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(ARCHIVOS)));
  self.skipWaiting();
});

// borra los cachés de versiones anteriores
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(nombres.filter((nombre) => nombre !== VERSION).map((nombre) => caches.delete(nombre)))
    )
  );
  self.clients.claim();
});

// primero la red (así se ven los cambios), si no hay conexión el caché
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((respuesta) => {
        const copia = respuesta.clone();
        caches.open(VERSION).then((cache) => cache.put(e.request, copia));
        return respuesta;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

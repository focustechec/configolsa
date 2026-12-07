// Service worker de la portada de Configolsa.
// Guarda la portada y los íconos para que la app instalada abra al instante.
// La app en sí (script.google.com) siempre va directo a Google: aquí no se guarda ningún dato.
const CACHE = 'configolsa-v2';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'logo-configolsa.png',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(claves => Promise.all(claves.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.searchParams.has('ping')) return; // la portada prueba aquí si hay internet
  // Primero la red, para recibir siempre la última versión; si no hay conexión, lo guardado.
  // La portada se revalida siempre con el servidor para que los arreglos lleguen al abrir la app.
  const red = e.request.mode === 'navigate' ? fetch(url.href, { cache: 'no-cache' }) : fetch(e.request);
  e.respondWith(
    red
      .then(r => {
        if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});

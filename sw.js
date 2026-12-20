// Czas pracy — service worker: aplikacja działa bez internetu.
// Przy nowej wersji aplikacji zmień numer poniżej.
const CACHE = 'czas-pracy-1.0';
const PLIKI = ['./', './index.html', './ikona.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PLIKI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Najpierw sieć (żeby szybko dostać nową wersję), a bez sieci – kopia z pamięci.
// Zapytania do arkusza (inny adres) w ogóle nie przechodzą przez pamięć.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    Promise.race([
      fetch(e.request).then(r => {
        if (r.ok) { const kopia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, kopia)); }
        return r;
      }),
      new Promise((_, nie) => setTimeout(() => nie(new Error('timeout')), 3500))
    ]).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});

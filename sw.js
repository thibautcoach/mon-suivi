// Permet d'ouvrir l'appli sans internet.
// Internet d'abord (pour avoir la dernière version), sinon la copie gardée sur le téléphone.
const COPIE = 'suivi';

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(COPIE).then(function (c) {
    return c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icone-192.png']);
  }));
});

self.addEventListener('fetch', function (e) {
  // Seulement les fichiers de l'appli : pas la base d'aliments ni la feuille Google
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(e.request).then(function (reponse) {
      if (reponse.ok) {
        const double = reponse.clone();
        e.waitUntil(caches.open(COPIE).then(function (c) { return c.put(e.request, double); }));
      }
      return reponse;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || Response.error(); });
    })
  );
});

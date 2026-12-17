// Service worker : rend Cap installable et lui permet de s'ouvrir même avec une connexion instable.
// - Les fichiers du site (pages, styles, scripts, icônes) sont gardés en cache.
// - Les données (/api/...) ne sont JAMAIS mises en cache : elles viennent toujours du serveur.

const VERSION = 'cap-v2';
const FICHIERS = [
  '/', '/connexion', '/tableau-de-bord', '/candidatures', '/fiche', '/formulaire', '/statistiques', '/profil',
  '/css/cap.css', '/js/theme.js', '/js/i18n.js', '/js/cap.js',
  '/js/pages/accueil.js', '/js/pages/connexion.js', '/js/pages/tableau-de-bord.js', '/js/pages/candidatures.js',
  '/js/pages/fiche.js', '/js/pages/formulaire.js', '/js/pages/statistiques.js', '/js/pages/profil.js',
  '/manifest.webmanifest', '/icons/favicon.svg', '/icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;

  // Réseau d'abord (pour avoir la dernière version), cache en secours si hors ligne
  e.respondWith(
    fetch(e.request)
      .then((rep) => {
        if (rep.ok) {
          const copie = rep.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copie));
        }
        return rep;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});

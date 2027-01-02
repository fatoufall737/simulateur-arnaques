// Service worker : garde une copie de l'application sur le téléphone
// pour qu'elle fonctionne même sans connexion internet.
// Changer VERSION à chaque mise à jour pour que les téléphones récupèrent les nouveaux fichiers.
const VERSION = "v1";
const CACHE = `simulateur-arnaques-${VERSION}`;

const FICHIERS = [
  "./",
  "index.html",
  "css/style.css",
  "js/scenarios.js",
  "js/app.js",
  "manifest.webmanifest",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/apple-touch-icon.png",
  "icones/favicon-48.png",
  "audio/fr/s1-appelant-1.mp3",
  "audio/fr/s1-appelant-2.mp3",
  "audio/fr/s1-appelant-3.mp3",
  "audio/fr/s1-appelant-4.mp3",
];

// Installation : on met tous les fichiers de l'application en réserve
self.addEventListener("install", (evenement) => {
  evenement.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FICHIERS)));
  self.skipWaiting();
});

// Activation : on supprime les anciennes réserves
self.addEventListener("activate", (evenement) => {
  evenement.waitUntil(
    caches.keys().then((cles) => Promise.all(cles.filter((cle) => cle !== CACHE).map((cle) => caches.delete(cle))))
  );
  self.clients.claim();
});

// Chaque demande : le réseau d'abord (pour avoir la dernière version),
// la réserve si le téléphone est hors connexion.
self.addEventListener("fetch", (evenement) => {
  if (evenement.request.method !== "GET") return;
  const url = new URL(evenement.request.url);
  if (url.origin !== location.origin) return; // polices Google, etc. : on ne s'en occupe pas
  evenement.respondWith(
    fetch(evenement.request)
      .then((reponse) => {
        if (reponse.ok) {
          const copie = reponse.clone();
          caches.open(CACHE).then((cache) => cache.put(evenement.request, copie));
        }
        return reponse;
      })
      .catch(() => caches.match(evenement.request, { ignoreSearch: true }))
  );
});

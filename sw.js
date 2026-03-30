const NEPAS_CACHE = "nepas-offline-shell-v1";
const NEPAS_ASSETS = [
  "./",
  "./index.html",
  "./live_index.html",
  "./styles.css",
  "./script.js",
  "./config.js",
  "./assistant-avatar.svg",
  "./avatr.png",
  "./CCAN%20logo.jpg",
  "./nepas%20logo.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(NEPAS_CACHE).then((cache) => cache.addAll(NEPAS_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== NEPAS_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  const isNavigation = request.mode === "navigate";
  if (isNavigation) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(NEPAS_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
          return response;
        })
        .catch(async () => (await caches.match(request)) || caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(NEPAS_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
          return response;
        });
    })
  );
});

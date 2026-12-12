self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Sin caché de datos: la app siempre consulta la base de datos.
self.addEventListener("fetch", () => {});

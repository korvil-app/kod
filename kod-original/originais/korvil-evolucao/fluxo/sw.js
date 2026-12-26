// Cache offline do FLUXO: guarda a página e os arquivos dela no aparelho
// para abrir sem internet em qualquer dispositivo. A cópia dos dados vive
// no IndexedDB (diário + snapshots) e no arquivo .korvil exportado.
const CACHE = "fluxo-korvil-v1";
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./"])).catch(() => undefined));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((resposta) => {
        const copia = resposta.clone();
        caches.open(CACHE).then((c) => c.put(event.request, copia)).catch(() => undefined);
        return resposta;
      })
      .catch(() => caches.match(event.request).then((r) => r || caches.match("./"))),
  );
});

// Service worker do konector — plugin implantado offline.
// Depois de abrir uma vez com internet, guarda os arquivos do konector no
// aparelho e a interface, o registro embutido e o grafo todas-com-todas
// funcionam offline. O GitHub em si não é offline: o arquivo baixado/aberto
// é que funciona offline. Online (APIs/repos) é ponte opcional por cima.
// UNIVERSAL: guarda qualquer arquivo do konector, de qualquer função.
var CACHE = "konector-kod-v12";
var ARQUIVOS = ["./", "index.html", "konector.js", "grafo.js", "registro.json", "registro-arquivos.json",
  "plugin.js", "menu-ias-api.js", "cofre.html", "cloudflare/k-command.js", "api-ia/index.html", "api-ia/reconhecer.js", "api-ia/api-ia.js", "api-ia/apis.json",
  "ponte/index.html", "ancora/index.html", "conexao/index.html",
  "combinacoes/index.html", "biblioteca/index.html"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (chaves) {
    return Promise.all(chaves.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  // Registro de nomes: ao abrir online, busca a versão nova e guarda em
  // cache para offline; offline usa a última versão guardada.
  if (e.request.url.indexOf("registro-arquivos.json") >= 0) {
    e.respondWith(fetch(e.request).then(function (resposta) {
      var copia = resposta.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
      return resposta;
    }).catch(function () { return caches.match(e.request); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (guardado) {
    return guardado || fetch(e.request);
  }));
});

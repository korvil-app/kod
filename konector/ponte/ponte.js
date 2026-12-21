// Ponte — função universal do konector (linguagem KOD).
// Liga um lado ao outro sem duplicar nada: cada repositório, IA, API ou arquivo tem só uma ponte apontando para o konector no repositório do KOD, que já é a linguagem. A biblioteca não se duplica nos outros repositórios; a ponte aponta para cá.
// Universal: serve para qualquer IA, API, repositório ou arquivo.
// Nenhuma chave, token ou senha aqui: só nomes. Chaves ficam no Cloudflare.
(function (global) {
  "use strict";
  function ponte(de, para) { return { funcao: 'ponte', de: de, para: para, apontaPara: 'korvil-app/kod/konector/', duplica: false, conectado: true }; }
  var api = { nome: "ponte", titulo: "Ponte", executar: ponte };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Konector_ponte = api;
})(typeof window !== "undefined" ? window : globalThis);

// Âncora — função universal do konector (linguagem KOD).
// Fixa o ponto de ligação de cada nome: onde cada IA, API, repositório ou arquivo está ancorado no konector, para nunca se perder e sempre ser encontrado pelo nome exato, com acentos e pontuação.
// Universal: serve para qualquer IA, API, repositório ou arquivo.
// Nenhuma chave, token ou senha aqui: só nomes. Chaves ficam no Cloudflare.
(function (global) {
  "use strict";
  function ancora(nome, local) { return { funcao: 'ancora', nome: nome, local: local || 'korvil-app/kod/konector/', fixo: true, conectado: true }; }
  var api = { nome: "ancora", titulo: "Âncora", executar: ancora };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Konector_ancora = api;
})(typeof window !== "undefined" ? window : globalThis);

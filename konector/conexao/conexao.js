// Conexão — função universal do konector (linguagem KOD).
// Abre a conexão em si: várias coisas ao mesmo tempo e também individualmente. O símbolo K- marca conectado, azul na interface, e os nomes seguintes entram na mesma conexão.
// Universal: serve para qualquer IA, API, repositório ou arquivo.
// Nenhuma chave, token ou senha aqui: só nomes. Chaves ficam no Cloudflare.
(function (global) {
  "use strict";
  function conexao(origem, destinos) { return (destinos || []).map(function (d) { return { funcao: 'conexao', de: origem, para: d, conectado: true, cor: 'azul' }; }); }
  var api = { nome: "conexao", titulo: "Conexão", executar: conexao };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Konector_conexao = api;
})(typeof window !== "undefined" ? window : globalThis);

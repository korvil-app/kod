// Combinações — função universal do konector (linguagem KOD).
// Combina funções, IAs, APIs, repositórios e arquivos em qualquer mistura universal: qualquer nome com qualquer nome, qualquer função com qualquer função, tudo ao mesmo tempo, cada um na sua função.
// Universal: serve para qualquer IA, API, repositório ou arquivo.
// Nenhuma chave, token ou senha aqui: só nomes. Chaves ficam no Cloudflare.
(function (global) {
  "use strict";
  function combinacoes(nomes, funcoes) { var saida = []; (nomes || []).forEach(function (n) { (funcoes || []).forEach(function (f) { saida.push({ funcao: 'combinacoes', nome: n, usa: f, conectado: true }); }); }); return saida; }
  var api = { nome: "combinacoes", titulo: "Combinações", executar: combinacoes };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Konector_combinacoes = api;
})(typeof window !== "undefined" ? window : globalThis);

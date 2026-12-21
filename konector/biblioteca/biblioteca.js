// Biblioteca Universal — função universal do konector (linguagem KOD).
// A Biblioteca Universal de links do konector: dentro de cada link, mais conteúdos e mais links, como bola de neve, sem pesar. Guarda os links de todas as IAs, APIs, repositórios e arquivos num lugar só, no repositório do KOD, que já é a linguagem; os outros repositórios só apontam para cá pela ponte, sem duplicar.
// Universal: serve para qualquer IA, API, repositório ou arquivo.
// Nenhuma chave, token ou senha aqui: só nomes. Chaves ficam no Cloudflare.
(function (global) {
  "use strict";
  function biblioteca(registro) { var links = []; ((registro && registro.repositorios) || []).forEach(function (r) { links.push({ nome: r, url: 'https://github.com/' + r }); }); return { funcao: 'biblioteca', links: links, duplica: false }; }
  var api = { nome: "biblioteca", titulo: "Biblioteca Universal", executar: biblioteca };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Konector_biblioteca = api;
})(typeof window !== "undefined" ? window : globalThis);

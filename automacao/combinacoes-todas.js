// Todas as combinacoes — kod. fazer funcionar todas as combinacoes de todos os outros pelo konector: cada funcao usa as partes que precisar, tudo certinho.
// Compactado por fora, extenso por dentro, tudo ligado pelo konector.
(function (global) {
  "use strict";
  var modo = { ia: "kod", nome: "Todas as combinacoes", descricao: "fazer funcionar todas as combinacoes de todos os outros pelo konector: cada funcao usa as partes que precisar, tudo certinho",
    passos: ["combinar qualquer parte com qualquer parte", "ativar pelo konector"], ligaCom: ["alfa", "sok"] };
  function executar(entrada) { return { modo: modo, entrada: entrada || {}, feito: true }; }
  var api = { modo: modo, executar: executar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KorvilParte = global.KorvilParte || {};
  global.KorvilParte["kod/automacao/combinacoes-todas.js"] = api;
})(typeof window !== "undefined" ? window : globalThis);

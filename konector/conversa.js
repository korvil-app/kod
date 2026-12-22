// Konector — ponte do fluxo da conversa, so chama/ativa cada dono.
// Audicao+interpretacao (klone) -> logica/entendimento (kbd) ->
// treinamento professor (ktp) -> cerebro estuda/guarda (alfa) ->
// boca/voz responde (konversa). Linguagem e mestres: kod.
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  raiz.KorvilFluxoConversa = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  var PONTES = {
    mestres: "https://korvil-app.github.io/kod/linguagem/mestres.js",
    audicao: "https://korvil-app.github.io/klone/versoes/interna/audicao/conversa.js",
    logica: "https://korvil-app.github.io/kbd/versoes/interna/logica/conversa.js",
    treino: "https://korvil-app.github.io/ktp/versoes/interna/treinamento/conversa.js",
    cerebro: "https://korvil-app.github.io/alfa/cerebro/conversa.js",
    boca: "https://korvil-app.github.io/konversa/versoes/original/conversa/"
  };
  // Um ciclo completo com as pecas dos donos, offline primeiro.
  function ciclo(texto, pecas, resposta) {
    var ouvido = pecas.audicao.interpretar(texto);
    var pacote = pecas.logica.passarParaTreinador(ouvido.comando || texto, resposta, pecas.mestres);
    var evolucao = pecas.treino.aula(pacote, pecas.cerebro, 0);
    var base = pecas.cerebro.responderBase(texto);
    return { ouvido: ouvido, entendimento: pacote.entendimento,
      evolucao: evolucao, respostaBase: base,
      falar: resposta || base || "Ainda nao aprendi isso, chefe. Vou guardar e treinar." };
  }
  return { pontes: PONTES, ciclo: ciclo };
});

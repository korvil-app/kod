// konector — ponte do cerebro ativo. So chama e ativa, nao copia memoria nem corpo.
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  raiz.KorvilKonectorCerebroAtivo = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  var PARTES = { kod: "linguagem primeiro", kbd: "logica interna",
    ktp: "treinamento interna", alfa: "cerebro memoria mentalidade" };
  // Fluxo: KOD -> K-B.D logica -> K-TP treina -> ALFA lembra. Todos entre si.
  function fluxo(logicaKod, treinamento, memoriaAlfa) {
    var pacote = logicaKod.passarParaTreinador();
    var evolucao = treinamento.ciclo(pacote, memoriaAlfa);
    return { partes: PARTES, pacote: pacote, evolucao: evolucao };
  }
  function online() { return typeof navigator === "undefined" || navigator.onLine !== false; }
  // Offline executa fila local; online sincroniza e une offline + online.
  function rodar(memoriaAlfa, executores, enviar) {
    var feitas = memoriaAlfa.executarOffline(executores || {});
    if (!online()) return Promise.resolve({ modo: "offline", feitas: feitas.length });
    return memoriaAlfa.sincronizarOnline(enviar).then(function (s) {
      return { modo: "online-unido", feitas: feitas.length, sincronizadas: s.sincronizadas };
    });
  }
  return { partes: PARTES, fluxo: fluxo, rodar: rodar, online: online };
});

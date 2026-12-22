// konector — conecta as coisas do cerebro.
// Uma coisa so, varios multiplos, combinacoes de cada um, sem
// numero fixo: adicionou/criou mais, as combinacoes aumentam.
// Estrutura: conectores mestres, conexoes, pontes mestres, pontes,
// ancoras mestres, ancoras. Cada parte no repo dono, aqui so ponte.
(function (raiz) {
  "use strict";
  var partes = {
    linguagem: { repo: "kod", caminho: "linguagem/cerebro.js", exibido: "KOD" },
    logica: { repo: "kbd", caminho: "versoes/interna/logica/logica.js", exibido: "K-B.D" },
    treinamento: { repo: "ktp", caminho: "versoes/interna/treinamento/cerebro.js", exibido: "K-TP" },
    cerebro: { repo: "alfa", caminho: "cerebro/cerebro.js", exibido: "ALFA" }
  };
  var estrutura = [
    "conectores mestres",
    "conexoes",
    "pontes mestres",
    "pontes",
    "ancoras mestres",
    "ancoras"
  ];
  function combinacoes(itens) {
    var lista = itens || Object.keys(partes);
    var pares = [];
    for (var i = 0; i < lista.length; i++) {
      for (var j = i + 1; j < lista.length; j++) pares.push([lista[i], lista[j]]);
    }
    return pares; // cresce sozinho conforme entram mais coisas
  }
  function fluxo() {
    return ["kod", "kbd", "ktp", "alfa"].map(function (repo) {
      var chave = Object.keys(partes).filter(function (k) {
        return partes[k].repo === repo;
      })[0];
      return partes[chave];
    });
  }
  // Todos tem fluxo entre si, independente das combinacoes:
  // cada parte alcanca cada outra direto, nos dois sentidos.
  function fluxoEntreSi(itens) {
    var lista = itens || Object.keys(partes);
    var rotas = [];
    lista.forEach(function (de) {
      lista.forEach(function (para) {
        if (de !== para) rotas.push({ de: de, para: para });
      });
    });
    return rotas;
  }
  var api = {
    partes: partes, estrutura: estrutura, combinacoes: combinacoes,
    fluxo: fluxo, fluxoEntreSi: fluxoEntreSi
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  raiz.KorvilKonectorCerebro = api;
})(typeof window !== "undefined" ? window : globalThis);

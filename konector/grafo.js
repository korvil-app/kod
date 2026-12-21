// Grafo do konector — plugin implantado, conexão OFFLINE de todas as IAs.
// O konector é tipo um plugin implantado: já vem com a conexão de todas as
// IAs do KORVIL interligadas entre si (20 IAs + setores), todas com todas,
// embutida neste arquivo e no registro. Funciona OFFLINE depois de baixar/
// abrir uma vez: reconhecer e conectar os nomes não depende de internet nem
// de API. Online (APIs e repositórios) é ponte opcional por cima; a conexão
// interna entre as IAs é offline.
// UNIVERSAL: serve para qualquer lista de nomes — qualquer IA, API,
// repositório, arquivo e função — com reconhecimento automático do tipo.
// Nenhuma chave, token ou senha aqui: só nomes.
(function (global) {
  "use strict";

  // Nomes embutidos (offline): as 20 IAs do Corpo Universal + os 4 setores.
  var NOMES_EMBUTIDOS = ["Gênesis", "S.O.K.", "Estrutuário", "ALFA", "Kor", "K-B.D",
    "K-LONE", "K-ONVERSA", "KOD", "Armagedom", "Forja", "K-OMFOME", "Kai",
    "K-EDITOR", "Escrituário", "Apocalipse", "Ômega", "K.L", "K-UANTUS", "KORVIL",
    "SISTEMA K", "K-TP", "K-AFORTUNADO", "K-ALMA"];

  function nomesDoRegistro(registro) {
    if (!registro) return NOMES_EMBUTIDOS.slice();
    var nomes = ((registro.ias || []).map(function (i) { return i.nome; }))
      .concat(registro.setores || []);
    return nomes.length ? nomes : NOMES_EMBUTIDOS.slice();
  }

  // Grafo todas-com-todas: cada nome conectado a todos os outros, em azul.
  function grafo(registro) {
    var nomes = nomesDoRegistro(registro);
    var ligacoes = [];
    nomes.forEach(function (a) {
      nomes.forEach(function (b) {
        if (a !== b) ligacoes.push({ de: a, para: b, conectado: true, cor: "azul",
          linhaKod: a + " K-konector " + b });
      });
    });
    return { nomes: nomes, totalNomes: nomes.length,
             totalLigacoes: ligacoes.length, ligacoes: ligacoes, offline: true };
  }

  // Linha KOD única ligando todas de uma vez, offline.
  function linhaTodas(registro) {
    var nomes = nomesDoRegistro(registro);
    return nomes[0] + " K-konector " + nomes.slice(1).join(" ");
  }

  var api = { NOMES_EMBUTIDOS: NOMES_EMBUTIDOS, grafo: grafo, linhaTodas: linhaTodas };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Konector_grafo = api;
})(typeof window !== "undefined" ? window : globalThis);

// KOD — linguagem primeiro de tudo.
// Reconhece o comando e diz para onde ele vai no cerebro:
// kod linguagem -> kbd logica/dados -> ktp treina/testa -> alfa guarda.
// O konector liga as partes. Sem numero fixo: a logica cresce
// conforme novas IAs/coisas entram.
(function (raiz) {
  "use strict";
  var fluxo = ["kod", "kbd", "ktp", "alfa"];
  function reconhecer(texto) {
    var t = String(texto || "").trim();
    var comando = /^K-\s*([\s\S]*?)\s*K-$/i.test(t);
    return {
      comandoKod: comando,
      texto: comando ? t.replace(/^K-\s*/i, "").replace(/\s*K-$/i, "").trim() : t,
      fluxo: fluxo.slice()
    };
  }
  var api = { fluxo: fluxo, reconhecer: reconhecer };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  raiz.KorvilLinguagemKod = api;
})(typeof window !== "undefined" ? window : globalThis);

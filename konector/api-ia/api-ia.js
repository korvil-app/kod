// API-IA — organização universal de cada API de cada IA (linguagem KOD).
// UNIVERSAL: serve para todas as IAs, todos os setores e todas as APIs
// automaticamente, com reconhecimento automático de IA, API e provedor.
// Não é feito para uma IA só ou uma API só.
// Só nomes e estado: nenhum valor de chave aqui, nunca. As chaves ficam no
// cofre do Cloudflare; o S.O.K. sistematiza e o konector conecta tudo.
(function (global) {
  "use strict";

  // Monta a organização a partir do registro universal do konector:
  // cada IA/setor com o nome da API dela e o provedor conhecido, se houver.
  function organizar(registro) {
    var org = {};
    ((registro && registro.api_ia && registro.api_ia.organizacao) || []).forEach(function (o) {
      org[o.ia] = o;
    });
    var nomes = ((registro && registro.ias) || []).map(function (i) { return i.nome; })
      .concat((registro && registro.setores) || []);
    return nomes.map(function (nome) {
      var o = org[nome] || {};
      return { ia: nome, api_nome: o.api_nome || "", provedor_conhecido: o.provedor_conhecido || "",
               linhaKod: nome + " K-konector " + (o.provedor_conhecido || "API") + " [api-ia]" };
    });
  }

  var api = { nome: "api-ia", titulo: "API-IA", organizar: organizar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Konector_api_ia = api;
})(typeof window !== "undefined" ? window : globalThis);

// k-command.js — comando KOD do konector, em qualquer caixa de digitar.
//
// K- KOD konector K-ONVERSA Kai K-
//
// Como funciona: ao digitar "K-" (K maiúsculo + traço) o modo KOD ativa e
// mostra o ícone em azul (#2f7bff = KOD funcionando; azul é só do konector).
// A pessoa escreve normal — nomes de IAs, "konector" no meio ligando a IA
// de antes com a da frente, descrição livre — e fecha com "K-" de novo.
// Sem Enter: ao fechar, ativa na hora. Exemplo:
//   K- Gênesis konector Kai K-B.D Kor K-
//   K- Kai konector K-EDITOR criar uma imagem do Kai K-
(function (global) {
  "use strict";
  var IAS = ["Gênesis", "S.O.K.", "Estrutuário", "ALFA", "Kor", "K-B.D",
    "K-LONE", "K-ONVERSA", "KOD", "Armagedom", "Forja", "K-OMFOME", "Kai",
    "K-EDITOR", "Escrituário", "Apocalipse", "Ômega", "K.L", "K-UANTUS",
    "KORVIL", "SISTEMA K", "K-TP", "K-AFORTUNADO", "K-ALMA"];
  var AZUL_KOD = "#2f7bff";

  function escapar(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // Lê um comando KOD e devolve { ias, descricao, conecta } ou null.
  function lerComandoK(texto) {
    var bruto = String(texto || "").trim();
    var m = bruto.match(/^K-\s*([\s\S]*?)\s*K-$/) || bruto.match(/^K-\s*([\s\S]*)$/);
    if (!m) return null;
    var partes = m[1].split(/\bkonector\b/i).map(function (p) { return p.trim(); })
      .filter(Boolean);
    var nomes = [], resto = [];
    var conhecidos = IAS.slice().sort(function (a, b) { return b.length - a.length; });
    partes.forEach(function (parte) {
      var sobra = " " + parte.replace(/\+/g, " ") + " ";
      var achados = [];
      conhecidos.forEach(function (nome) {
        var padrao = new RegExp("\\b" + escapar(nome) + "\\b", "i");
        var m2 = sobra.match(padrao);
        if (m2) { achados.push({ nome: nome, pos: m2.index }); sobra = sobra.replace(padrao, " "); }
      });
      achados.sort(function (a, b) { return a.pos - b.pos; });
      achados.forEach(function (a) { if (nomes.indexOf(a.nome) === -1) nomes.push(a.nome); });
      var limpo = sobra.replace(/\s+/g, " ").trim();
      if (limpo) resto.push(limpo);
    });
    return { ias: nomes, descricao: resto.join(" ").trim(), conecta: partes.length > 1 };
  }

  // Ícone azul do KOD no canto direito inferior, piscando enquanto gera e
  // mostrando "feito" ao concluir. Só no navegador.
  function mostrarIcone(estado) {
    if (typeof document === "undefined") return null;
    var id = "kod-icone-konector";
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement("div");
      el.id = id;
      el.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:2147483647;" +
        "background:#050a14;color:" + AZUL_KOD + ";border:2px solid " + AZUL_KOD +
        ";border-radius:999px;padding:8px 14px;font:700 14px system-ui;" +
        "box-shadow:0 0 18px " + AZUL_KOD + "88";
      document.body.appendChild(el);
    }
    el.textContent = estado === "feito" ? "K- feito" : "K- konector";
    el.style.opacity = "1";
    if (estado !== "feito") {
      var ligado = true;
      el._timer = setInterval(function () {
        ligado = !ligado;
        el.style.opacity = ligado ? "1" : "0.35";
      }, 450);
    } else if (el._timer) {
      clearInterval(el._timer);
      setTimeout(function () { el.remove(); }, 2500);
    }
    return el;
  }

  // Liga o comando numa caixa de digitar: digitou K- ... K-, chama aoFechar
  // com o comando lido, sem precisar de Enter.
  function ligarCaixa(caixa, aoFechar) {
    if (!caixa || typeof caixa.addEventListener !== "function") return;
    caixa.addEventListener("input", function () {
      var valor = caixa.value || "";
      if (/^K-/.test(valor.trim())) mostrarIcone("gerando");
      if (/^K-[\s\S]*K-$/.test(valor.trim()) && valor.trim().length > 4) {
        var comando = lerComandoK(valor);
        if (comando && typeof aoFechar === "function") aoFechar(comando);
        mostrarIcone("feito");
      }
    });
  }

  var api = { lerComandoK: lerComandoK, mostrarIcone: mostrarIcone,
    ligarCaixa: ligarCaixa, IAS: IAS, AZUL_KOD: AZUL_KOD };
  global.KCommand = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);

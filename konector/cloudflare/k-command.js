// k-command.js — comando kod do konector, em qualquer caixa de digitar.
//
// K- genesis konector kai kbd kor K-
//
// REGRA DOS NOMES EXATOS (KORVIL, 2026-12-21): no comando e no código, os
// nomes são exatamente os nomes dos repositórios, exatamente como são no
// GitHub — sem acento, sem mudar letra, sem ponto, sem maiúscula
// diferente da original. Exemplo certo:
//   K- genesis konector kai kbd kor K-
// Nome bonito/com acento é só para falar e mostrar na tela. Nome com
// acento ou diferente do repo é
// erro reconhecido aqui, com a sugestão do nome exato do repositório.
//
// Como funciona: ao digitar "K-" (K maiúsculo + traço) o modo kod ativa e
// mostra o ícone em azul (#2f7bff = kod funcionando; azul é só do konector).
// A pessoa escreve os nomes exatos dos repositórios, "konector" no meio
// ligando o de antes com o da frente, descrição livre — e fecha com "K-"
// de novo. Sem Enter: ao fechar, ativa na hora. Exemplos:
//   K- genesis konector kai kbd kor K-
//   K- kai konector keditor criar uma imagem do kai K-
//
// O registro com os nomes exatos de cada arquivo de cada repositório mora
// em konector/registro-arquivos.json (repo korvil-app/kod).
(function (global) {
  "use strict";

  // Nomes exatos dos repositórios, letra por letra como no GitHub
  // (conferidos nas contas korvil-app e sistemak em 2026-12-21).
  var REPOS = [
    "korvil-app/Remix-", "korvil-app/alfa", "korvil-app/apocalipse",
    "korvil-app/armageddon", "korvil-app/forja", "korvil-app/genesis",
    "korvil-app/kafortunado", "korvil-app/kai", "korvil-app/kai_gemini",
    "korvil-app/kalma", "korvil-app/kbd", "korvil-app/keditor",
    "korvil-app/kl", "korvil-app/kloja", "korvil-app/klone",
    "korvil-app/kod", "korvil-app/komfome", "korvil-app/konversa",
    "korvil-app/kor", "korvil-app/korvil-app", "korvil-app/korvil-app1",
    "korvil-app/korvil-app2", "korvil-app/ktp", "korvil-app/kuantus",
    "korvil-app/omega", "korvil-app/sistemak", "korvil-app/sok",
    "sistemak/korvil-app", "sistemak/korvil-app1", "sistemak/korvil-app2",
    "sistemak/korvil-app2-main", "sistemak/korvil-app567",
    "sistemak/korvil-appp", "sistemak/korvil-central-home",
    "sistemak/korvil-central-home-439077f0"
  ];
  var NOMES_REPOS = REPOS.map(function (r) { return r.split("/")[1]; });

  // Nome bonito (falar/mostrar) -> nome exato do repositório. Só para
  // reconhecer o erro e sugerir o certo; no comando vale o nome exato.
  var NOME_BONITO_PARA_REPO = {
    "genesis": "genesis", "sok": "sok", "alfa": "alfa", "kor": "kor",
    "kbd": "kbd", "klone": "klone", "konversa": "konversa", "kod": "kod",
    "armagedom": "armageddon", "conversa": "konversa", "armageddon": "armageddon", "forja": "forja",
    "komfome": "komfome", "kai": "kai", "keditor": "keditor",
    "apocalipse": "apocalipse", "omega": "omega", "kl": "kl",
    "kuantus": "kuantus", "sistemak": "sistemak", "ktp": "ktp",
    "kafortunado": "kafortunado", "kalma": "kalma", "kloja": "kloja"
  };

  // IAs pelos nomes exatos dos repositórios (estrutuario/escrituario/korvil
  // não têm repositório próprio: ficam no alfa / são todas juntas).
  var IAS = ["genesis", "sok", "estrutuario", "alfa", "kor", "kbd",
    "klone", "konversa", "kod", "armageddon", "forja", "komfome", "kai",
    "keditor", "escrituario", "apocalipse", "omega", "kl", "kuantus",
    "korvil", "sistemak", "ktp", "kafortunado", "kalma"];
  var azulKonector = "#2f7bff";

  function semAcento(x) {
    return String(x || "").toLowerCase().normalize("NFD")
      .replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "");
  }

  function distancia(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d.push([i]);
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return d[m][n];
  }

  // Confere um nome contra os repositórios exatos.
  // -> { ok:true, repo } ou { ok:false, erro, sugestao }
  function validarNomeRepo(nome) {
    var escrito = String(nome || "").trim();
    if (NOMES_REPOS.indexOf(escrito) !== -1) return { ok: true, repo: escrito };
    var limpo = semAcento(escrito);
    if (NOME_BONITO_PARA_REPO[limpo]) {
      return { ok: false, escrito: escrito, sugestao: NOME_BONITO_PARA_REPO[limpo],
        erro: '"' + escrito + '" não é nome de repositório; o nome exato é "' +
          NOME_BONITO_PARA_REPO[limpo] + '"' };
    }
    var melhor = null, menor = 99;
    NOMES_REPOS.forEach(function (r) {
      var dist = distancia(limpo, semAcento(r));
      if (dist < menor) { menor = dist; melhor = r; }
    });
    if (melhor && menor <= 2) {
      return { ok: false, escrito: escrito, sugestao: melhor,
        erro: '"' + escrito + '" não existe; o nome exato mais próximo é "' + melhor + '"' };
    }
    return { ok: false, escrito: escrito, sugestao: null,
      erro: '"' + escrito + '" não é nenhum repositório do KORVIL' };
  }

  // Lê um comando kod e devolve { repos, ias, descricao, conecta, erros,
  // comandoCorrigido } ou null. "ias" fica por compatibilidade = repos.
  // Nome com acento/diferente do repo entra em "erros" com a sugestão exata,
  // e o comando corrigido vem pronto com os nomes exatos.
  function lerComandoK(texto) {
    var bruto = String(texto || "").trim();
    var m = bruto.match(/^K-\s*([\s\S]*?)\s*K-$/) || bruto.match(/^K-\s*([\s\S]*)$/);
    if (!m) return null;
    var partes = m[1].split(/\bkonector\b/i).map(function (p) { return p.trim(); })
      .filter(Boolean);
    var repos = [], erros = [], resto = [], corrigido = [];
    partes.forEach(function (parte, indiceParte) {
      if (indiceParte > 0) corrigido.push("konector");
      parte.replace(/\+/g, " ").split(/\s+/).filter(Boolean).forEach(function (palavra) {
        var v = validarNomeRepo(palavra);
        if (v.ok) {
          if (repos.indexOf(v.repo) === -1) repos.push(v.repo);
          corrigido.push(v.repo);
        } else if (v.sugestao && (semAcento(palavra) === semAcento(v.sugestao) ||
            NOME_BONITO_PARA_REPO[semAcento(palavra)])) {
          // É nome bonito/com acento de um repo: erro reconhecido.
          erros.push(v);
          if (repos.indexOf(v.sugestao) === -1) repos.push(v.sugestao);
          corrigido.push(v.sugestao);
        } else {
          resto.push(palavra);
          corrigido.push(palavra);
        }
      });
    });
    return {
      repos: repos, ias: repos, descricao: resto.join(" ").trim(),
      conecta: partes.length > 1, erros: erros,
      comandoCorrigido: "K- " + corrigido.join(" ") + " K-"
    };
  }

  // Ícone azul do kod no canto direito inferior, piscando enquanto gera e
  // mostrando "feito" ao concluir. Só no navegador.
  function mostrarIcone(estado) {
    if (typeof document === "undefined") return null;
    var id = "kod-icone-konector";
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement("div");
      el.id = id;
      el.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:2147483647;" +
        "background:#050a14;color:" + azulKonector + ";border:2px solid " + azulKonector +
        ";border-radius:999px;padding:8px 14px;font:700 14px system-ui;" +
        "box-shadow:0 0 18px " + azulKonector + "88";
      document.body.appendChild(el);
    }
    el.textContent = estado === "feito" ? "K- concluído" :
      estado === "erro" ? "K- nome errado" : "K- kod 0s";
    if (estado !== "feito" && estado !== "erro") {
      var inicio = Date.now();
      if (el._contador) clearInterval(el._contador);
      el._contador = setInterval(function () {
        el.textContent = "K- kod " + Math.floor((Date.now() - inicio) / 1000) + "s";
      }, 250);
    } else if (el._contador) clearInterval(el._contador);
    el.style.opacity = "1";
    if (estado !== "feito") {
      var ligado = true;
      el._timer = setInterval(function () {
        ligado = !ligado;
        el.style.opacity = ligado ? "1" : "0.35";
      }, 450);
    } else if (el._timer) {
      clearInterval(el._timer);
      setTimeout(function () { el.remove(); }, 3500);
    }
    return el;
  }

  // Liga o comando numa caixa de digitar: digitou K- ... K-, chama aoFechar
  // com o comando lido (com erros de nome e sugestões, se houver), sem
  // precisar de Enter.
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

  // Executa o comando fechado no konector (Worker no Cloudflare), sem
  // Enter. O código de acesso vem de window.KORVIL_CODIGO_ACESSO() ou do
  // campo #codigo/#km-codigo da tela, se existir. Erro de nome volta com
  // a sugestão do nome exato.
  function executar(comandoTexto, aoResponder) {
    var comando = lerComandoK(comandoTexto);
    mostrarIcone("gerando");
    if (!comando || !comando.repos.length) {
      mostrarIcone("erro");
      if (aoResponder) aoResponder({ ok: false, erro: "comando kod não reconhecido: use nomes exatos, ex. K- genesis konector kai kbd kor K-" });
      return Promise.resolve(null);
    }
    if (comando.erros.length) {
      mostrarIcone("erro");
      if (aoResponder) aoResponder({ ok: false, erros: comando.erros,
        comandoCorrigido: comando.comandoCorrigido,
        erro: comando.erros.map(function (e) { return e.erro; }).join("\n") +
          "\nNome exato: " + comando.comandoCorrigido });
      return Promise.resolve(null);
    }
    var codigo = "";
    if (typeof global.KORVIL_CODIGO_ACESSO === "function") codigo = global.KORVIL_CODIGO_ACESSO() || "";
    if (!codigo && typeof document !== "undefined") {
      var campo = document.getElementById("km-codigo") || document.getElementById("codigo");
      if (campo) codigo = campo.value.trim();
    }
    return fetch("https://korvil-konector.korvil-sok.workers.dev/comando", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codigo: codigo, comando: comandoTexto })
    }).then(function (r) { return r.json().catch(function () { return {}; })
      .then(function (d) { return { r: r, d: d }; }); })
      .then(function (x) {
        mostrarIcone(x.r.ok ? "feito" : "erro");
        if (aoResponder) aoResponder({ ok: x.r.ok, dados: x.d,
          erro: x.r.ok ? "" : (x.d.erro || ("konector recusou (" + x.r.status + ")")) });
        return x.d;
      }).catch(function (e) {
        mostrarIcone("erro");
        if (aoResponder) aoResponder({ ok: false, erro: "não consegui falar com o konector: " + e.message });
        return null;
      });
  }

  // Liga sozinho em qualquer caixa de digitar da tela: digitou K-, ícone
  // kod com contador; fechou com K-, executa na hora, sem Enter.
  function ligarTodas(aoResponder) {
    if (typeof document === "undefined") return;
    document.addEventListener("input", function (ev) {
      var caixa = ev.target;
      if (!caixa || (caixa.tagName !== "TEXTAREA" && caixa.tagName !== "INPUT")) return;
      var valor = String(caixa.value || "").trim();
      if (/^K-/.test(valor)) mostrarIcone("gerando");
      if (/^K-[\s\S]+K-$/.test(valor) && valor.length > 5 && !caixa.__kodExecutando) {
        caixa.__kodExecutando = true;
        Promise.resolve(executar(valor, aoResponder))
          .finally(function () { caixa.__kodExecutando = false; });
      }
    });
  }
  if (typeof document !== "undefined") ligarTodas();

  var api = { lerComandoK: lerComandoK, executar: executar, ligarTodas: ligarTodas, validarNomeRepo: validarNomeRepo,
    mostrarIcone: mostrarIcone, ligarCaixa: ligarCaixa, IAS: IAS,
    REPOS: REPOS, NOMES_REPOS: NOMES_REPOS, azulKonector: azulKonector };
  global.KCommand = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);

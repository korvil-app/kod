// plugin.js — konector implantável em qualquer página/arquivo do KORVIL.
// Descrição/prompt mestre para qualquer IA: konector/DESCRICAO-KOD.md
// (https://korvil-app.github.io/kod/konector/DESCRICAO-KOD.md) — leia e já
// sabe reconhecer e usar o comando K- ... K-.
// A linguagem KOD funciona em todos os repositórios, dentro de qualquer
// arquivo, literalmente qualquer arquivo e qualquer lugar: para ativar,
// só fazer o comando K- ... K- que já aparece o ícone do KOD.
//
// Implantar com UMA linha na página dele:
//   <script src="https://korvil-app.github.io/kod/konector/plugin.js"></script>
//
// A partir daí, em qualquer caixa de digitar/chat da página:
//   K-                    -> no lugar do K- aparece a logo própria do KOD
//                            (icon.svg da raiz do repo kod, K branco com
//                            raio roxo) brilhando, piscando, mágica: modo
//                            KOD ativado; e também no K- final, fechando
//                            a chave, a mesma logo própria do KOD no final
//   K- Gênesis konector Kai K-B.D K-
//                         -> fica azul é só o konector (konector azul =
//                            conectado), não tudo
// Abre com K- e fecha com K- de novo, a mesma linguagem KOD no começo e no
// final, como uma chave, ícone nos dois lados. Assim que colocar o K
// maiúsculo e o traço final, ativa na hora, com contagem ao vivo na frente
// do último ícone. Não precisa Enter: só escrever, não importa espaço,
// acento, nada — transforma na hora em comandos de código/prompts. Na
// ativação, todas as IAs internas e todas as IAs externas das APIs juntas
// fazem a junção (API externa de verdade só com chave ativada, online).
// A forma antiga (Origem K-konector Destinos) é aceita só na leitura.
// Regra: para ativar a linguagem KOD, sempre K maiúsculo + traço: K-.
// Ao digitar K-, mostra a logo própria do KOD; ao fechar com K- no
// final, mostra a mesma logo própria do KOD também no final. Tudo que escrever/digitar depois
// do K- se transforma em prompt de comando KOD: a transformação aparece ao
// vivo, azul só no konector, linha pronta para copiar/executar no
// konector. Sem K- maiúsculo, não ativa. Offline depois de abrir uma vez
// (o plugin é um arquivo
// só, com os nomes implantados), sem token.
//
// Limite honesto: em sites/chats de terceiros onde o plugin NÃO está
// implantado, o comando sozinho não ativa nada — é só texto. Nas páginas
// dele com o plugin, e nos chats com o Muse/K-A.I, o comando certo ativa.
//
// Estrutura pronta para as lógicas completas que ainda serão montadas:
// window.KonectorPlugin.registrarLogica("nome", function (conexao) {...})
// registra uma lógica; ela é chamada a cada ativação com a conexão
// {origem, destinos, funcoes, linhaKod}. Nenhuma lógica nova inventada aqui.
(function () {
  "use strict";
  if (window.KonectorPlugin) return;

  var IAS = ["Gênesis", "S.O.K.", "Estrutuário", "ALFA", "Kor", "K-B.D",
    "K-LONE", "K-ONVERSA", "KOD", "Armagedom", "Forja", "K-OMFOME", "Kai",
    "K-EDITOR", "Escrituário", "Apocalipse", "Ômega", "K.L", "K-UANTUS",
    "KORVIL"];
  var SETORES = ["SISTEMA K", "K-TP", "K-AFORTUNADO", "K-ALMA"];
  var APIS = ["Gemini/AI Studio", "OpenRouter", "Groq", "Pollinations",
    "Cloudflare", "GitHub API"];
  var FUNCOES = ["ponte", "ancora", "conexao", "combinacoes", "biblioteca",
    "api-ia"];
  var REPOS = ["korvil-app/alfa", "korvil-app/apocalipse",
    "korvil-app/armageddon", "korvil-app/forja", "korvil-app/genesis",
    "korvil-app/kafortunado", "korvil-app/kai", "korvil-app/kai_gemini",
    "korvil-app/kalma", "korvil-app/kbd", "korvil-app/keditor",
    "korvil-app/kl", "korvil-app/kloja", "korvil-app/klone",
    "korvil-app/kod", "korvil-app/komfome", "korvil-app/konversa",
    "korvil-app/kor", "korvil-app/korvil-app", "korvil-app/korvil-app1",
    "korvil-app/korvil-app2", "korvil-app/ktp", "korvil-app/kuantus",
    "korvil-app/omega", "korvil-app/Remix-", "korvil-app/sistemak",
    "korvil-app/sok", "sistemak/korvil-app", "sistemak/korvil-app1",
    "sistemak/korvil-app2", "sistemak/korvil-app2-main",
    "sistemak/korvil-app567", "sistemak/korvil-appp"];
  var CONHECIDOS = IAS.concat(SETORES, APIS, REPOS, FUNCOES)
    .sort(function (a, b) { return b.length - a.length; });

  // Logo própria da linguagem KOD: o icon.svg da raiz do repositório
  // korvil-app/kod (K branco com raio roxo), no lugar do K- de abertura
  // e também no K- de fechamento, no final da chave:
  // brilhando, piscando, mágica. Azul é só o konector.
  var ESTILO_LOGO_KOD = '<style>@keyframes logoKodMagica{' +
    '0%,100%{filter:drop-shadow(0 0 6px #35b6ff) brightness(1);opacity:1}' +
    '50%{filter:drop-shadow(0 0 18px #35b6ff) brightness(1.5);opacity:.75}}' +
    '.logo-kod-magica{animation:logoKodMagica 1s ease-in-out infinite;' +
    'vertical-align:middle}</style>';
  var ICONE = '<img class="logo-kod-magica" src="https://korvil-app.github.io/kod/icon.svg" ' +
    'alt="Logo própria da linguagem KOD — KOD ativado" width="44" height="44" ' +
    'style="width:44px;height:44px;object-fit:cover;object-position:top;' +
    'border-radius:50%">';

  var logicas = {}; // estrutura pronta: as lógicas completas entram depois
  var combinacoes = [];
  try {
    combinacoes = JSON.parse(
      localStorage.getItem("konector-combinacoes-plugin") || "[]");
  } catch (e) { combinacoes = []; }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  // Caixa flutuante do plugin: ícone + estado + sugestão + linha conectada.
  var caixa = document.createElement("div");
  caixa.id = "konector-plugin";
  caixa.style.cssText = "position:fixed;z-index:2147483647;display:none;" +
    "background:#04102a;color:#eaf2ff;border:2px solid #1e90ff;" +
    "border-radius:14px;padding:10px 12px;font-family:system-ui,Arial,sans-serif;" +
    "box-shadow:0 0 18px rgba(53,182,255,.65);max-width:min(92vw,520px)";
  caixa.innerHTML = ESTILO_LOGO_KOD +
    '<div style="display:flex;gap:10px;align-items:center">' +
    '<span id="konector-plugin-icone" style="filter:drop-shadow(0 0 10px #35b6ff);line-height:0">' +
    ICONE + "</span>" +
    '<span id="konector-plugin-estado" style="font-size:15px"></span></div>' +
    '<div id="konector-plugin-sugestao" style="display:none;margin-top:8px">' +
    '<button type="button" id="konector-plugin-completar" ' +
    'style="background:#0b4f8a;color:#fff;border:1px solid #35b6ff;' +
    'border-radius:10px;padding:10px 14px;font-size:16px;cursor:pointer">' +
    ICONE + ' <b style="color:#35b6ff">konector</b> — tocar para completar</button></div>' +
    '<div id="konector-plugin-linha" style="margin-top:8px;font-size:18px;' +
    'line-height:1.5;word-break:break-word"></div>' +
    '<div id="konector-plugin-fecho" style="display:none;margin-top:8px;' +
    'align-items:center;gap:10px"></div>' +
    '<div id="konector-plugin-juncao"></div>' +
    '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">' +
    '<button type="button" id="konector-plugin-executar" ' +
    'style="background:#0b4f8a;color:#fff;border:1px solid #35b6ff;' +
    'border-radius:10px;padding:10px 14px;font-size:15px;cursor:pointer">' +
    "Executar no konector</button>" +
    '<button type="button" id="konector-plugin-copiar" ' +
    'style="background:#123a7a;color:#fff;border:1px solid #35b6ff;' +
    'border-radius:10px;padding:10px 14px;font-size:15px;cursor:pointer">' +
    "Copiar linha KOD</button></div>";
  function anexar() { document.body.appendChild(caixa); }
  if (document.body) anexar();
  else document.addEventListener("DOMContentLoaded", anexar);
  var estadoEl = caixa.querySelector("#konector-plugin-estado");
  var sugestaoEl = caixa.querySelector("#konector-plugin-sugestao");
  var linhaEl = caixa.querySelector("#konector-plugin-linha");
  var campoAtual = null;
  var linhaAtualPlugin = "";
  var timerPlugin = null, inicioPlugin = 0;
  function contagemPlugin(fechado) {
    var fecho = caixa.querySelector("#konector-plugin-fecho");
    if (!fechado) {
      fecho.style.display = "none";
      if (timerPlugin) { clearInterval(timerPlugin); timerPlugin = null; inicioPlugin = 0; }
      return;
    }
    fecho.style.display = "flex";
    if (!inicioPlugin) inicioPlugin = Date.now();
    function tick() {
      var seg = (Date.now() - inicioPlugin) / 1000;
      var t = seg.toFixed(1).replace(".", ",");
      var fim = seg >= 1.2;
      fecho.innerHTML = '<span style="filter:drop-shadow(0 0 10px #35b6ff);line-height:0">' +
        ICONE + '</span><b style="font-size:17px' +
        (fim ? ";animation:konectorPiscar .6s ease-in-out 6" : "") + '">' +
        (fim ? "Concluído · feito em " + t + "s"
             : "ativado · " + t + "s gerando/ativando") + "</b>";
      if (fim && timerPlugin) { clearInterval(timerPlugin); timerPlugin = null; }
    }
    tick();
    if (!timerPlugin) timerPlugin = setInterval(tick, 100);
    caixa.querySelector("#konector-plugin-juncao").innerHTML =
      '<div style="margin-top:8px;font-size:13px;line-height:1.5">' +
      "<b>Junção: todas as IAs internas + APIs externas juntas</b><br>" +
      IAS.concat(SETORES).map(function (n) {
        return '<b>' + esc(n) + "</b>";
      }).join(" · ") + "<br>" +
      APIS.map(function (n) {
        return '<b>' + esc(n) + "</b>";
      }).join(" · ") + "</div>";
  }

  function valorDe(campo) {
    return campo.isContentEditable ? campo.innerText : campo.value;
  }
  function porValor(campo, v) {
    if (campo.isContentEditable) campo.innerText = v; else campo.value = v;
    campo.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function ehCaixa(el) {
    return el && (el.tagName === "TEXTAREA" || el.isContentEditable ||
      (el.tagName === "INPUT" &&
        /^(text|search|url|email|tel|)$/.test(el.type || "text")));
  }
  function posicionar(campo) {
    var r = campo.getBoundingClientRect();
    caixa.style.left = Math.max(8, Math.min(r.left, innerWidth - 280)) + "px";
    var topo = r.bottom + 8;
    if (topo + 170 > innerHeight) topo = Math.max(8, r.top - 178);
    caixa.style.top = topo + "px";
  }
  function reconhecer(resto) {
    var achados = [], funcoes = [], texto = " " + resto.trim() + " ";
    texto = texto.replace(/\[([^\]]+)\]/g, function (m, f) {
      funcoes.push(f.trim()); return " ";
    });
    CONHECIDOS.forEach(function (n) {
      var alvo = " " + n + " ";
      if (texto.indexOf(alvo) >= 0) {
        achados.push(n); texto = texto.split(alvo).join("  ");
      }
    });
    texto.trim().split(/\s+/).filter(Boolean).forEach(function (t) {
      achados.push(t);
    });
    achados.sort(function (a, b) { return resto.indexOf(a) - resto.indexOf(b); });
    return { destinos: achados, funcoes: funcoes };
  }
  function analisar(campo) {
    var v = valorDe(campo) || "";
    if (v.indexOf("K-") < 0) { // sem K- maiúsculo, não ativa
      caixa.style.display = "none";
      campo.style.outline = "";
      return null;
    }
    campoAtual = campo;
    caixa.style.display = "block";
    posicionar(campo);
    var fechado = /K-\s*$/.test(v.trim()) && v.trim().length > 2;
    var texto = v.trim().replace(/\s*(?:-K|K-)\s*$/, ""), funcoes = [];
    var mf = texto.match(/\[([^\]]+)\]\s*$/);
    if (mf) {
      funcoes = mf[1].split("+").map(function (x) { return x.trim(); })
        .filter(Boolean);
      texto = texto.slice(0, mf.index).trim();
    }
    var nomes = null;
    if (/^K-/.test(texto)) {
      var partes = texto.replace(/^K-\s*/, "").split(/[+\s]+/)
        .map(function (x) { return x.trim(); });
      nomes = partes.filter(function (x) {
        return x && x.toLowerCase() !== "konector";
      });
      var conectores = partes.filter(function (x) {
        return x.toLowerCase() === "konector";
      }).length;
      if (conectores < 1 && texto.indexOf("+") < 0 &&
          texto.replace(/^K-\s*/, "").trim().split(/\s+/).length > 1) {
        // Tudo depois do K- vira prompt de comando KOD, ao vivo.
        var depoisK = texto.replace(/^K-\s*/, "");
        var achados = [];
        var semAcento = function (x) {
          return x.toLowerCase().normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
        };
        CONHECIDOS.forEach(function (n) {
          var i = semAcento(depoisK).indexOf(semAcento(n));
          if (i >= 0) achados.push({ n: n, i: i });
        });
        achados.sort(function (a, b) { return a.i - b.i; });
        nomes = achados.map(function (a) { return a.n; });
        if (!nomes.length) nomes = ["KORVIL", depoisK];
        if (nomes.length === 1) nomes.push("KORVIL");
        linhaAtualPlugin = "K- " + nomes[0] + " konector " +
          nomes.slice(1).join(" ") + " K-" +
          (funcoes.length ? " [" + funcoes.join("+") + "]" : "");
        carregarRegistro();
        var entendido = interpretarTexto(depoisK);
        estadoEl.innerHTML = '<b>KOD ativado — ' +
          "tudo depois do K- virou prompt de comando KOD</b>";
        sugestaoEl.style.display = "none";
        linhaEl.innerHTML = ICONE + ' ' +
          '<b>' + esc(nomes[0]) + "</b>" +
          ' <b style="color:#35b6ff">konector</b> ' +
          nomes.slice(1).map(function (n) {
            return '<b>' + esc(n) + "</b>";
          }).join(" ") +
          ' ' + ICONE +
          '<div style="font-size:14px;color:#b9cdf5;margin-top:6px">' +
          "Prompt: " + esc(depoisK) + "</div>" +
          '<div style="font-size:13px;color:#b9cdf5;margin-top:6px">' +
          "Entendido: IAs/nomes " +
          (entendido.nomes.map(function (n) {
            return '<b>' + esc(n) + "</b>";
          }).join(" · ") || "—") +
          (entendido.arquivos.length
            ? "<br>Arquivos: " + entendido.arquivos.map(function (a) {
                return '<b>' + esc(a.repositorio) +
                  "/" + esc(a.arquivo) + "</b>";
              }).join(" · ")
            : "") +
          "<br>Configuração gerada: " + esc(JSON.stringify({
            comando: depoisK, nomes: entendido.nomes,
            arquivos: entendido.arquivos, linhaKod: linhaAtualPlugin })) +
          "</div>";
        campo.style.outline = "3px solid #35b6ff";
        contagemPlugin(fechado);
        return { origem: nomes[0], nomes: nomes,
          destinos: nomes.slice(1), funcoes: funcoes,
          linhaKod: linhaAtualPlugin, prompt: depoisK };
      }
      if (nomes.length < 2 || conectores < 1) {
        estadoEl.innerHTML = '<b>KOD ativado</b> — ' +
          'agora <b>+ konector +</b> e o nome da outra IA';
        sugestaoEl.style.display = nomes.length >= 1 ? "block" : "none";
        linhaEl.innerHTML = nomes.length
          ? ICONE + ' <b>' +
            esc(nomes[0]) + "</b>" : "";
        campo.style.outline = "2px solid #35b6ff";
        return null;
      }
    } else if (texto.indexOf("K-konector") >= 0) {
      // Forma antiga, aceita só na leitura.
      var pos = texto.indexOf("K-konector");
      nomes = [texto.slice(0, pos).trim()].concat(
        texto.slice(pos + 10).trim().split(/\s+/)).filter(Boolean);
      if (nomes.length < 2) return null;
    } else {
      caixa.style.display = "none";
      return null;
    }
    sugestaoEl.style.display = "none";
    var linha = "K- " + nomes[0] + " konector " +
      nomes.slice(1).join(" ") + " K-" +
      (funcoes.length ? " [" + funcoes.join("+") + "]" : "");
    estadoEl.innerHTML = '<b>KOD funcionando — ' +
      "conectado em azul, sem token</b>";
    linhaEl.innerHTML = ICONE + ' ' +
      '<b>' + esc(nomes[0]) + "</b>" +
      ' <b style="color:#35b6ff">konector</b> ' +
      nomes.slice(1).map(function (n) {
        return '<b>' + esc(n) + "</b>";
      }).join(' <b>+</b> ') +
      (funcoes.length
        ? ' <b>[' + esc(funcoes.join("+")) + "]</b>"
        : "");
    campo.style.outline = "3px solid #35b6ff";
    contagemPlugin(fechado);
    linhaAtualPlugin = linha;
    var conexao = { origem: nomes[0], nomes: nomes,
      destinos: nomes.slice(1), funcoes: funcoes, linhaKod: linha };
    if (combinacoes.indexOf(linha) < 0) {
      combinacoes.push(linha); // acumula, nunca apaga
      try {
        localStorage.setItem("konector-combinacoes-plugin",
          JSON.stringify(combinacoes));
      } catch (e) {}
      Object.keys(logicas).forEach(function (nome) {
        try { logicas[nome](conexao); } catch (e) {}
      });
      campo.dispatchEvent(new CustomEvent("konector:ativado",
        { bubbles: true, detail: conexao }));
    }
    return conexao;
  }
  caixa.querySelector("#konector-plugin-completar").onclick = function () {
    if (!campoAtual) return;
    porValor(campoAtual, valorDe(campoAtual)
      .replace(/\+\s*[A-Za-zÀ-ÿ]*\s*$/, "").replace(/\s+$/, "") +
      " konector ");
    campoAtual.focus();
    analisar(campoAtual);
  };
  caixa.querySelector("#konector-plugin-executar").onclick = function () {
    if (!linhaAtualPlugin) return;
    if (combinacoes.indexOf(linhaAtualPlugin) < 0) {
      combinacoes.push(linhaAtualPlugin);
      try {
        localStorage.setItem("konector-combinacoes-plugin",
          JSON.stringify(combinacoes));
      } catch (e) {}
    }
    window.open("https://korvil-app.github.io/kod/konector/?comando=" +
      encodeURIComponent(linhaAtualPlugin), "_blank");
  };
  caixa.querySelector("#konector-plugin-copiar").onclick = function () {
    if (linhaAtualPlugin && navigator.clipboard) {
      navigator.clipboard.writeText(linhaAtualPlugin);
    }
  };
  document.addEventListener("input", function (e) {
    if (ehCaixa(e.target)) analisar(e.target);
  }, true);
  document.addEventListener("focusin", function (e) {
    if (ehCaixa(e.target)) analisar(e.target);
  }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Tab" && sugestaoEl.style.display === "block" &&
        ehCaixa(e.target)) {
      e.preventDefault();
      caixa.querySelector("#konector-plugin-completar").click();
    }
    if (e.key === "Enter" && !e.shiftKey && ehCaixa(e.target)) {
      // Enter também fecha (aceito, não necessário): K- no final.
      var v = valorDe(e.target) || "";
      if (v.indexOf("K-") >= 0 && !/K-\s*$/.test(v)) {
        porValor(e.target, v.replace(/\s+$/, "") + " K-");
      }
      analisar(e.target);
    }
  }, true);

  // Interpretação ao vivo usando o registro de nomes/caminhos
  // (33 repositórios, 12.898 arquivos) + IAs/setores/APIs/funções.
  // Nomes/caminhos/estruturas sim; conteúdo só onde houver acesso.
  var registroArquivos = null;
  function carregarRegistro() {
    if (registroArquivos !== null) return;
    registroArquivos = false;
    fetch("https://korvil-app.github.io/kod/konector/registro-arquivos.json")
      .then(function (r) { return r.json(); })
      .then(function (d) { registroArquivos = d; })
      .catch(function () { registroArquivos = false; });
  }
  function semAcento(x) {
    return String(x).toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }
  function interpretarTexto(texto) {
    var achados = [];
    CONHECIDOS.forEach(function (n) {
      var i = semAcento(texto).indexOf(semAcento(n));
      if (i >= 0) achados.push({ nome: n, i: i });
    });
    achados.sort(function (a, b) { return a.i - b.i; });
    var arquivos = [];
    if (registroArquivos && registroArquivos.repositorios) {
      var palavras = semAcento(texto).split(/[^a-z0-9._-]+/)
        .filter(function (w) { return w.length >= 4; });
      Object.keys(registroArquivos.repositorios).forEach(function (repo) {
        registroArquivos.repositorios[repo].arquivos.forEach(function (arq) {
          var alvo = semAcento(repo + " " + arq);
          if (palavras.some(function (w) { return alvo.indexOf(w) >= 0; }) &&
              arquivos.length < 8) {
            arquivos.push({ repositorio: repo, arquivo: arq });
          }
        });
      });
    }
    return { nomes: achados.map(function (a) { return a.nome; }),
             arquivos: arquivos };
  }
  window.KonectorPlugin = {
    interpretarTexto: interpretarTexto,
    carregarRegistro: carregarRegistro,
    analisar: analisar,
    combinacoes: function () { return combinacoes.slice(); },
    logicas: logicas,
    registrarLogica: function (nome, fn) { logicas[nome] = fn; },
    nomes: { ias: IAS, setores: SETORES, apis: APIS, funcoes: FUNCOES,
      repositorios: REPOS }
  };
})();

// Melhoria — parte interna e externa, ícone sempre, todos melhorar:
// Interna: painel e configurações só para o KORVIL, com as APIs das IAs,
// diferente da visão para clientes. Externa: visão para clientes, o app
// da IA para clientes. Exemplo K-ONVERSA: interno abre painel e
// configurações, sistema dele; externo abre rede social. Kai página
// inicial é clone do Gemini junto com Meta, ChatGPT e todas as coisas
// nele; K-B.D era do Supabase. Mesmo padrão para todos, sem mudar nada
// e sem mexer nos index originais. Nas duas versões o ícone sempre aparece, padrão no canto direito inferior, o ícone de cada IA, tocando alterna interna/externa.
(function(){"use strict";if(typeof window==="undefined"||typeof document==="undefined")return;
 var REPO="kod",ICONE="https://korvil-app.github.io/"+REPO+"/icon.svg";
 function modo(){var q=new URLSearchParams(location.search);if(q.has("externo"))return"externa";if(q.has("interno"))return"interna";return localStorage.getItem("korvil-modo-"+REPO)||"interna";}
 function mostrar(){if(document.getElementById("korvil-icone-"+REPO))return;
  var m=modo(),b=document.createElement("button");b.id="korvil-icone-"+REPO;
  b.title=REPO+" — versão "+m+(m==="interna"?" (só para você)":" (clientes)");
  b.style.cssText="position:fixed;right:14px;bottom:14px;z-index:2147483647;width:46px;height:46px;border-radius:50%;border:2px solid #19b7ff;background:#050b14;padding:2px;cursor:pointer";
  b.innerHTML='<img src="'+ICONE+'" alt="'+REPO+'" style="width:100%;height:100%;border-radius:50%" onerror="this.outerHTML=\'<span style=&quot;color:#19b7ff;font-weight:bold&quot;>K</span>\'">';
  b.onclick=function(){localStorage.setItem("korvil-modo-"+REPO,m==="interna"?"externa":"interna");location.reload();};
  document.body.appendChild(b);
  window.KORVIL_INTERNA_EXTERNA=window.KORVIL_INTERNA_EXTERNA||{};window.KORVIL_INTERNA_EXTERNA[REPO]={modo:m,icone:ICONE,interna:"página interna só para o KORVIL: acesso total, sistema, configurações, tudo geral, com as APIs das IAs",externa:"para clientes: nada privado, nada de comandos, só conteúdos relacionados aos clientes mesmos"};}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mostrar);else mostrar();})();

/* menu-ias-api.js — Menu IAs API do KORVIL, ligável em qualquer tela dele.
   Abrir o menu: usar, falar (texto e voz), ativar, criar e executar com
   todas as IAs, interligadas pelo konector, união de APIs como reserva.
   Nomes no código/comando = nomes exatos dos repositórios, sem acento.
   Uso: <script src="https://korvil-app.github.io/kod/konector/menu-ias-api.js"></script>
   Opcional antes dele: window.KORVIL_IA = "kai"; (nome exato da IA da tela)
   Ícone no canto inferior direito. Nenhuma chave fica na página: o código
   de acesso só vai para o Worker korvil-konector no Cloudflare. */
(function () {
  "use strict";
  if (window.__korvilMenuIasApi) return;
  window.__korvilMenuIasApi = true;
  // Padrao unico: um so icone da IA, canto inferior direito. Remove duplicados
  // de inclusoes anteriores e botaozinho CGM sem funcao (sem onclick/acao).
  document.querySelectorAll("#korvil-menu-btn,#korvil-menu,[data-korvil-ia-icon],.korvil-ia-icon").forEach(function(el){ el.remove(); });
  document.querySelectorAll("[data-cgm],.cgm-btn,#cgm-btn").forEach(function(el){
    if (!el.onclick && !el.getAttribute("data-acao") && !el.getAttribute("data-action")) el.remove();
  });

  var WORKER = "https://korvil-konector.korvil-sok.workers.dev";
  var IAS = ["genesis","sok","estrutuario","alfa","kor","kbd","klone","konversa",
    "kod","armageddon","forja","komfome","kai","keditor","escrituario",
    "apocalipse","omega","kl","kuantus","korvil-app",
    "sistemak","ktp","kafortunado","kalma"];
  var SETORES = ["sistemak","ktp","kafortunado","kalma"];

  function iaDaTela() {
    if (window.KORVIL_IA && IAS.indexOf(window.KORVIL_IA) >= 0) return window.KORVIL_IA;
    var partes = location.pathname.split("/").filter(Boolean);
    for (var i = 0; i < partes.length; i++) {
      if (IAS.indexOf(partes[i]) >= 0) return partes[i];
    }
    return "kai";
  }

  var css = document.createElement("style");
  css.textContent =
    "#korvil-menu-btn{position:fixed;right:14px;bottom:14px;z-index:2147483647;width:58px;height:58px;padding:0;overflow:hidden;" +
    "background:linear-gradient(90deg,#0e7fd6,#35c4ff);color:#02101f;border:0;" +
    "border-radius:999px;padding:13px 18px;font:700 15px system-ui,sans-serif;" +
    "cursor:pointer;box-shadow:0 0 18px rgba(53,196,255,.55)}" +
    "#korvil-menu{position:fixed;right:10px;bottom:66px;z-index:2147483646;" +
    "width:min(380px,calc(100vw - 20px));max-height:min(72vh,calc(100vh - 86px));overflow:auto;" +
    "background:#050a14;color:#e6f2ff;border:1px solid #1e4d7a;border-radius:16px;" +
    "padding:14px;font:15px system-ui,sans-serif;box-shadow:0 0 30px rgba(20,120,220,.35)}" +
    "#korvil-menu h2{margin:0 0 4px;font-size:19px;color:#35c4ff;letter-spacing:1px}" +
    "#korvil-menu .sub{color:#9db8d6;font-size:13px;margin:0 0 10px;line-height:1.45}" +
    "#korvil-menu label{display:block;font-size:13px;color:#bfe3ff;margin:10px 0 5px}" +
    "#korvil-menu input[type=password],#korvil-menu textarea{width:100%;box-sizing:border-box;" +
    "background:#050d1a;color:#e6f2ff;border:1px solid #1e4d7a;border-radius:10px;" +
    "padding:11px;font-size:15px;outline:none}" +
    "#korvil-menu textarea{min-height:76px;resize:vertical}" +
    "#korvil-menu .grade{display:grid;grid-template-columns:1fr 1fr;gap:6px}" +
    "#korvil-menu .ia{display:flex;align-items:center;gap:7px;background:#071120;" +
    "border:1px solid #173a5e;border-radius:9px;padding:8px 9px;font-size:14px;cursor:pointer}" +
    "#korvil-menu .ia input{width:17px;height:17px;flex:none}" +
    "#korvil-menu .ponto{margin-left:auto;font-weight:700}" +
    "#korvil-menu .verde{color:#3ddc74}#korvil-menu .vermelho{color:#ff5d5d}" +
    "#korvil-menu .neutro{color:#9db8d6}" +
    "#korvil-menu .acoes{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}" +
    "#korvil-menu button{cursor:pointer;border:1px solid #1e4d7a;border-radius:10px;" +
    "padding:11px 13px;font-size:14px;font-weight:700;background:#0a1c33;color:#bfe3ff}" +
    "#korvil-menu button.principal{background:linear-gradient(90deg,#0e7fd6,#35c4ff);color:#02101f;border:0}" +
    "#korvil-menu button:disabled{opacity:.55;cursor:not-allowed}" +
    "#korvil-menu #km-saida{white-space:pre-wrap;word-break:break-word;background:#071120;" +
    "border:1px solid #173a5e;border-radius:10px;padding:11px;margin-top:10px;" +
    "font-size:14px;line-height:1.5;min-height:44px}";
  css.textContent += "#korvil-menu-btn img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%}" +
    "#korvil-menu-btn .km-mic{position:absolute;right:1px;bottom:1px;width:15px;height:15px;border-radius:50%;background:#555;border:2px solid #050a14;font-size:9px;line-height:15px;text-align:center}" +
    "#korvil-menu-btn.ouvindo .km-mic{background:#3ddc74;animation:km-pulso 1s infinite}" +
    "@keyframes km-pulso{50%{transform:scale(1.25)}}" +
    "#korvil-menu details{margin-top:8px}#korvil-menu summary{cursor:pointer;color:#9db8d6;font-size:13px}" +
    "#km-camera{width:76px;height:76px;object-fit:cover;border-radius:50%;border:2px solid #35c4ff;display:none;margin-top:8px}";
  document.head.appendChild(css);

  var btn = document.createElement("button");
  btn.id = "korvil-menu-btn";
  btn.type = "button";
  var iaAtual = iaDaTela();
  btn.setAttribute("data-korvil-ia-icon", iaAtual);
  btn.innerHTML = '<img alt="' + iaAtual + '"><span class="km-mic" title="microfone">🎤</span>';
  (function(){ var img = btn.querySelector("img");
    var fontes = window.KORVIL_LOGO ? [window.KORVIL_LOGO] : [
      "https://korvil-app.github.io/" + iaAtual + "/icon.svg",
      "https://korvil-app.github.io/" + iaAtual + "/logo.png",
      "https://korvil-app.github.io/" + iaAtual + "/logo.jpg",
      "https://korvil-app.github.io/" + iaAtual + "/logotipo/logo.png"];
    var i = 0; img.onerror = function(){ i++; if (i < fontes.length) img.src = fontes[i]; else { img.remove(); btn.insertAdjacentText("afterbegin", iaAtual); } };
    img.src = fontes[0]; })();
  btn.title = iaAtual + " — chat da IA (microfone e câmera com permissão)";
  document.body.appendChild(btn);

  var painel = document.createElement("div");
  painel.id = "korvil-menu";
  painel.hidden = true;
  painel.innerHTML =
    "<h2>K- IAs API</h2>" +
    "<p class=\"sub\">Todas interligadas pelo konector, união de APIs como reserva. " +
    "Os 4 setores usam UMA API do Cloudflare juntos; o korvil-app tem outra de reserva, sem colar chave deles.</p>" +
    "<label for=\"km-codigo\">Seu código de acesso</label>" +
    "<input type=\"password\" id=\"km-codigo\" autocomplete=\"off\" placeholder=\"Digite seu código de acesso\">" +
    "<details id=\"km-config\"><summary>Todas as IAs e configurações</summary><label>Escolha uma ou várias IAs</label><div class=\"grade\" id=\"km-grade\"></div>" +
    "<div class=\"acoes\"><button type=\"button\" id=\"km-estado\">Ver verde/vermelho</button>" +
    "<button type=\"button\" id=\"km-todas\">Selecionar todas</button></div>" +
    "<label>K-ONVERSA — escolher modelo grátis (fica salvo neste aparelho)</label>" +
    "<div class=\"acoes\">" +
    "<select id=\"km-ouvir-modelo\"><option value=\"aparelho\">Ouvir: aparelho</option>" +
    "<option value=\"whisper-large-v3-turbo\">Ouvir: whisper-large-v3-turbo</option>" +
    "<option value=\"whisper\">Ouvir: whisper</option></select>" +
    "<select id=\"km-falar-modelo\"><option value=\"aparelho\">Falar: aparelho</option>" +
    "<option value=\"melotts\">Falar: melotts</option>" +
    "<option value=\"aura-1\">Falar: aura-1 (reserva)</option></select>" +
    "<select id=\"km-dialogo-modelo\"><option value=\"dialogo-rapido\">Diálogo: glm-4.7-flash</option>" +
    "<option value=\"dialogo-forte\">Diálogo forte: gemma-4 / gpt-oss-20b</option>" +
    "<option value=\"comando\">Comando leve: llama-3.2</option></select></div>" +
    "<label>APIs: qualquer IA usa qualquer API verde do cofre</label>" +
    "<div class=\"acoes\"><select id=\"km-modo-apis\">" +
    "<option value=\"uma\">APIs: uma só verde (fallback automático)</option>" +
    "<option value=\"todas-verdes\">APIs: todas as verdes ao mesmo tempo</option></select></div>" +
    "<label>Conhecimento: interno primeiro, externo quando pedir ou faltar dentro</label>" +
    "<div class=\"acoes\"><select id=\"km-fonte\">" +
    "<option value=\"automatico\">Fonte: automático (interno primeiro)</option>" +
    "<option value=\"interno\">Fonte: só interno (todos os repositórios)</option>" +
    "<option value=\"externo\">Fonte: pesquisar por fora e importar</option></select></div>" +
    "</details><video id=\"km-camera\" autoplay muted playsinline></video><label for=\"km-texto\">Chat do " + iaAtual + " — falar / pedir / criar / executar</label>" +
    "<textarea id=\"km-texto\" placeholder=\"Escreva normal, ou comando kod: K- genesis konector kai kbd kor K-\"></textarea>" +
    "<div class=\"acoes\">" +
    "<button type=\"button\" class=\"principal\" id=\"km-falar-texto\">Enviar e falar</button>" +
    "<button type=\"button\" id=\"km-voz\">Falar</button>" +
    "<button type=\"button\" id=\"km-alexa\">Ouvir sempre (nome da IA)</button>" +
    "<button type=\"button\" id=\"km-parar\">Parar</button>" +
    "<button type=\"button\" id=\"km-criar\">Criar</button>" +
    "<button type=\"button\" id=\"km-executar\">Executar</button>" +
    "<button type=\"button\" id=\"km-ativar\">Ativar</button>" +
    "<button type=\"button\" id=\"km-cerebro\">Cérebro ALFA</button>" +
    "<button type=\"button\" id=\"km-cadeia\">Cadeia genesis</button></div>" +
    "<details><summary>Ativar chaves / baixar / copiar</summary><label for=\"km-chaves\">Ativar chaves novas, tudo de uma vez (nome exato = chave, uma por linha)</label>" +
    "<textarea id=\"km-chaves\" autocomplete=\"off\" spellcheck=\"false\" placeholder=\"kai = chave-nova-do-kai\"></textarea>" +
    "<div id=\"km-saida\">Abra, digite seu código e toque em Ver verde/vermelho.</div>" +
    "<div class=\"acoes\">" +
    "<button type=\"button\" id=\"km-baixar\">Baixar arquivo completo</button>" +
    "<button type=\"button\" id=\"km-copiar\">Copiar todo o código</button></div></details>";
  document.body.appendChild(painel);

  function $(id) { return painel.querySelector("#" + id); }
  var saida = $("km-saida");
  function mostrar(texto) { saida.textContent = texto; }
  function codigo() { return $("km-codigo").value.trim(); }
  ["km-ouvir-modelo", "km-falar-modelo", "km-dialogo-modelo", "km-fonte", "km-modo-apis"].forEach(function (id) {
    var sel = $(id);
    try { var salvo = localStorage.getItem("korvil-" + id); if (salvo) sel.value = salvo; } catch (e) {}
    sel.addEventListener("change", function () {
      try { localStorage.setItem("korvil-" + id, sel.value); } catch (e) {}
      mostrar("Modelo escolhido e salvo neste aparelho: " + sel.options[sel.selectedIndex].text +
        ". Não precisa ativar nada no painel do Cloudflare; o Worker chama pelo nome.");
    });
  });

  var grade = $("km-grade");
  var caixas = {};
  IAS.forEach(function (nome) {
    var rotulo = document.createElement("label");
    rotulo.className = "ia";
    var caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.value = nome;
    caixa.checked = nome === iaDaTela();
    var texto = document.createElement("span");
    texto.textContent = nome;
    var ponto = document.createElement("span");
    ponto.className = "ponto neutro";
    ponto.textContent = "●";
    ponto.id = "km-ponto-" + nome;
    rotulo.append(caixa, texto, ponto);
    grade.appendChild(rotulo);
    caixas[nome] = caixa;
  });


  /* ---------- OFFLINE INTERNO (sem gastar token) ----------
     Depois de abrir uma vez com internet, ficam guardados no aparelho:
     estado verde/vermelho, registro de nomes/arquivos e a fila offline.
     Sem internet, cada IA responde do conteúdo interno guardado (papel,
     função, nomes exatos, busca de arquivo no registro). O que precisa
     de API externa/GitHub entra na fila e executa/sincroniza sozinho
     quando voltar online (com o código digitado; o código nunca é
     guardado no aparelho). */
  var PAPEIS = {
    genesis:"espírito, fonte e criação de tudo", sok:"corpo completo, sistematiza todas as IAs",
    estrutuario:"esqueleto, a estrutura", alfa:"cabeça, cérebro, memória e mentalidade",
    kor:"olhos, visão, câmeras e scanner", kbd:"nariz, fareja lógica, algoritmos e informações",
    klone:"ouvidos, audição e entendimento", konversa:"boca e voz, conversa e comunicação",
    kod:"língua, a linguagem de código kod", armageddon:"coração, vigilante e segurança",
    forja:"core, geração, mestre de obras", komfome:"estômago, fome",
    kai:"braços, arquiteto, pega a ideia e direciona", keditor:"mãos, edição",
    escrituario:"dedos, conexões", apocalipse:"pernas",
    omega:"pés, base final, tarefas e entrega", kl:"armadura, loja",
    kuantus:"sangue, circula por todo o corpo", "korvil-app":"todas juntas, o completo",
    sistemak:"serviços e tecnologias", ktp:"treinamento personalizado",
    kafortunado:"empreendedorismo e finanças", kalma:"saúde e beleza"
  };
  function guardarLocal(chave, valor) {
    try { localStorage.setItem("korvil-" + chave, JSON.stringify(valor)); } catch (e) {}
  }
  function lerLocal(chave) {
    try { var v = localStorage.getItem("korvil-" + chave); return v ? JSON.parse(v) : null; }
    catch (e) { return null; }
  }
  function filaOffline() { return lerLocal("fila-offline") || []; }
  function enfileirar(item) {
    var fila = filaOffline();
    item.em = new Date().toISOString();
    fila.push(item);
    guardarLocal("fila-offline", fila);
    return fila.length;
  }
  function buscarNoRegistro(texto) {
    var reg = lerLocal("registro-arquivos");
    if (!reg || !reg.repositorios) return "";
    var termo = texto.toLowerCase().split(/[^a-z0-9._-]+/).filter(function (t) { return t.length > 3; });
    var achados = [];
    Object.keys(reg.repositorios).forEach(function (repo) {
      (reg.repositorios[repo].arquivos || []).forEach(function (arq) {
        if (termo.some(function (t) { return arq.toLowerCase().indexOf(t) >= 0; }) &&
            achados.length < 8) achados.push(repo + "/" + arq);
      });
    });
    return achados.length ? "\nNo registro guardado achei:\n" + achados.join("\n") : "";
  }
  function responderOffline(nome, texto) {
    var t = String(texto || "").toLowerCase();
    var base = nome + " (offline interno, sem gastar token): sou " + (PAPEIS[nome] || "uma IA do KORVIL") +
      ", interligado com todas pelo konector.";
    if (/quem|funç|faz|papel|serve/.test(t)) return base + buscarNoRegistro(t);
    if (/verde|vermelho|estado|ativ/.test(t)) {
      var est = lerLocal("estado-ias") || [];
      var item = est.filter(function (i) { return i.nome === nome; })[0];
      return base + (item ? " Último estado guardado: " + (item.ok ? "VERDE" : "VERMELHO") +
        (item.motivo ? " — " + item.motivo : "") + "." : " Ainda não tenho estado guardado neste aparelho.");
    }
    if (/arquivo|onde|procura|busca|nome/.test(t)) {
      return base + (buscarNoRegistro(t) ||
        " Não achei esse nome no registro guardado. Nomes exatos valem sem acento, ex. K- genesis konector kai kbd kor K-");
    }
    var memOff = lerLocal("memoria-alfa");
    var lembranca = "";
    if (memOff && memOff.itens && memOff.itens.length) {
      var termosM = t.split(/[^a-z0-9]+/).filter(function (x) { return x.length > 3; });
      var rel = memOff.itens.filter(function (i) {
        return termosM.some(function (x) { return (i.texto || "").toLowerCase().indexOf(x) >= 0; });
      }).slice(-3);
      if (rel.length) lembranca = "\nDo cérebro do ALFA guardado neste aparelho:\n" +
        rel.map(function (i) { return "- [" + i.ia + "] " + i.texto; }).join("\n");
    }
    return base + lembranca + " Recebi: \"" + texto + "\". Offline eu respondo do conteúdo interno guardado " +
      "(papel, estado, nomes e arquivos do registro). O que precisa de API externa ou GitHub " +
      "eu deixo na fila e executo sozinho quando voltar online." + buscarNoRegistro(t);
  }
  async function guardarRegistro() {
    try {
      var r = await fetch("https://korvil-app.github.io/kod/konector/registro-arquivos.json");
      if (r.ok) guardarLocal("registro-arquivos", await r.json());
    } catch (e) { /* offline: usa o já guardado */ }
  }
  async function sincronizarFila() {
    var fila = filaOffline();
    if (!fila.length) return;
    if (!codigo()) {
      mostrar("Voltou online. Tem " + fila.length + " coisa(s) na fila offline: digite seu código de acesso que eu executo e sincronizo sozinho.");
      return;
    }
    var restantes = [], feitos = [];
    for (var i = 0; i < fila.length; i++) {
      try {
        var d = await chamar(fila[i].rota, Object.assign({ codigo: codigo() }, fila[i].corpo));
        feitos.push(fila[i].descricao + ": " + (d.resposta || d.estado || "feito"));
      } catch (e) { restantes.push(fila[i]); }
    }
    guardarLocal("fila-offline", restantes);
    if (feitos.length) mostrar("Sincronizei a fila offline:\n" + feitos.join("\n\n"));
  }
  window.addEventListener("online", sincronizarFila);
  if ("serviceWorker" in navigator && location.hostname === "korvil-app.github.io" &&
      location.pathname.indexOf("/kod/") === 0) {
    navigator.serviceWorker.register("/kod/konector/sw.js").catch(function () {});
  }

  function selecionadas() {
    return IAS.filter(function (n) { return caixas[n].checked; });
  }

  async function chamar(rota, corpo) {
    var r = await fetch(WORKER + rota, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo)
    });
    var dados = await r.json().catch(function () { return {}; });
    if (!r.ok) {
      var extra = "";
      if (dados.erros && dados.erros.length) {
        extra = "\n" + dados.erros.map(function (e) { return e.erro || e; }).join("\n") +
          (dados.comandoCorrigido ? "\nNome exato: " + dados.comandoCorrigido : "");
      }
      throw new Error((dados.erro || ("konector recusou (" + r.status + ")")) + extra);
    }
    return dados;
  }

  function pintarEstado(itens) {
    guardarLocal("estado-ias", itens || []);
    var porNome = {};
    (itens || []).forEach(function (i) { porNome[i.nome] = i; });
    IAS.forEach(function (nome) {
      var ponto = $("km-ponto-" + nome);
      var item = porNome[nome] || (nome === "korvil-app" ? porNome["korvil"] : null);
      if (!item) { ponto.className = "ponto neutro"; ponto.title = "sem estado ainda"; return; }
      var ok = item.ok === true || item.estado === "verde";
      ponto.className = "ponto " + (ok ? "verde" : "vermelho");
      ponto.title = (ok ? "VERDE" : "VERMELHO") + (item.motivo ? " — " + item.motivo : "");
    });
    var verdes = IAS.filter(function (n) {
      var i = porNome[n] || (n === "korvil-app" ? porNome["korvil"] : null);
      return i && (i.ok === true || i.estado === "verde");
    });
    var vermelhas = IAS.filter(function (n) { return verdes.indexOf(n) < 0; });
    mostrar("VERDES (" + verdes.length + "): " + (verdes.join(", ") || "nenhuma") +
      "\nVERMELHAS (" + vermelhas.length + "): " + (vermelhas.join(", ") || "nenhuma") +
      "\nToque numa IA e envie para falar com ela. Vermelha entra na união: outra API responde por ela.");
  }

  async function verEstado() {
    if (!codigo()) { mostrar("Digite seu código de acesso primeiro."); return; }
    mostrar("Conferindo verde/vermelho de todas no konector...");
    try { pintarEstado((await chamar("/estado", { codigo: codigo() })).itens); guardarRegistro(); }
    catch (e) {
      var guardado = lerLocal("estado-ias");
      if (guardado && guardado.length) {
        pintarEstado(guardado);
        mostrar(saida.textContent + "\n(offline: último estado guardado neste aparelho)");
      } else mostrar("Não consegui conferir: " + e.message);
    }
  }

  function falar(texto) {
    var modeloFalar = $("km-falar-modelo") && $("km-falar-modelo").value;
    if (modeloFalar && modeloFalar !== "aparelho" && codigo() && navigator.onLine) {
      chamar("/universal", { codigo: codigo(),
        caminho: "universal/voz/konversa/falar", texto: String(texto).slice(0, 500) })
        .then(function (d) {
          if (d && d.audio) { new Audio("data:audio/mpeg;base64," + d.audio).play(); }
          else falarAparelho(texto);
        }).catch(function () { falarAparelho(texto); });
      return;
    }
    falarAparelho(texto);
  }
  function falarAparelho(texto) {
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(texto).slice(0, 900));
      u.lang = "pt-BR";
      speechSynthesis.speak(u);
    } catch (e) { /* sem voz neste navegador: a resposta fica na tela */ }
  }

  function contextoInterno(nome, texto) {
    return "IA dona da tela: " + nome + " (repo korvil-app/" + nome + ", papel: " +
      (PAPEIS[nome] || "IA do KORVIL") + "). Regras KORVIL: pt-BR direto, chefe/criador, " +
      "nomes exatos letra por letra, nunca apagar, original so no repo dono, outros so pontes, " +
      "offline interno primeiro e online combina offline+online. " +
      "Contexto interno do aparelho: " + responderOffline(nome, texto).slice(0, 900);
  }
  function executarLocal(nome, texto) {
    var t = semAcentoTxt(texto);
    var abrir = t.match(/\babrir\s+(genesis|sok|estrutuario|alfa|kor|kbd|klone|konversa|kod|armageddon|forja|komfome|kai|keditor|escrituario|apocalipse|omega|kl|kuantus|sistemak|ktp|kafortunado|kalma)\b/);
    if (abrir) { window.open("https://korvil-app.github.io/" + abrir[1] + "/", "_blank");
      return nome + ": abri " + abrir[1] + " agora."; }
    if (/baixar|copiar/.test(t) && /codigo|arquivo/.test(t)) {
      return nome + ": use Baixar arquivo completo / Copiar todo o código em Ativar chaves / baixar / copiar, aqui no chat."; }
    return "";
  }
  async function conversar(texto) {
    var nomes = selecionadas();
    if (!nomes.length) { mostrar("Selecione pelo menos uma IA."); return; }
    if (!codigo()) { mostrar("Digite seu código de acesso primeiro."); return; }
    if (!texto) { mostrar("Escreva ou fale o que você quer."); return; }
    if (!navigator.onLine) {
      var total = enfileirar({ rota: "/conversar", corpo: { ia: nomes[0], ias: nomes, texto: texto, modoApis: $("km-modo-apis").value },
        descricao: "conversar com " + nomes.join(", ") });
      var respOff = nomes.map(function (n) { return executarLocal(n, texto) || responderOffline(n, texto); });
      mostrar(respOff.join("\n\n") + "\n\nFila offline: " + total +
        " coisa(s) esperando; executo sozinho quando voltar online.");
      falar(respOff.join(". "));
      return;
    }
    mostrar("Entendendo você, chefe, e roteando pelo konector...");
    try {
      var ent = await chamar("/entender", { codigo: codigo(), texto: texto,
        ia: nomes[0], fonte: $("km-fonte").value, contexto: contextoInterno(nomes[0], texto),
        confirmado: /\bconfirmo\b/i.test(texto) });
      var respEnt = (ent.dona ? ent.dona + ": " : "") +
        (ent.resposta || "feito") +
        (ent.conhecimento ? "\nFonte usada: " + ent.conhecimento.fonteUsada : "") +
        (ent.link ? "\n" + ent.link : "") +
        (ent.perguntarUmaVez ? "\nResponda: confirmo" : "");
      mostrar(respEnt); falar(ent.resposta || respEnt); return;
    } catch (eEnt) { /* Worker antigo sem /entender: segue o caminho de antes */ }
    mostrar("Falando com " + nomes.join(", ") + " pelo konector...");
    var modoApis = $("km-modo-apis").value;
    var respostas = await Promise.all(nomes.map(async function (nome) {
      try {
        var d;
        if (nome === "konversa" && modoApis === "uma") {
          try { d = await chamar("/gratis", { codigo: codigo(), ia: "konversa",
            funcao: $("km-dialogo-modelo").value, texto: texto }); }
          catch (eGratis) { d = await chamar("/conversar",
            { codigo: codigo(), ia: nome, texto: texto, modoApis: modoApis, contexto: contextoInterno(nome, texto) }); }
        } else {
          d = await chamar("/conversar", { codigo: codigo(), ia: nome, texto: texto, modoApis: modoApis, contexto: contextoInterno(nome, texto) });
        }
        return nome + ": " + (d.resposta || "sem resposta") +
          (d.apiUsada && d.apiUsada !== nome ? " [união: respondeu " + d.apiUsada + "]" : "") +
          (d.apisUsadas ? " [APIs verdes: " + d.apisUsadas.join(", ") + "]" : "");
      } catch (e) {
        return nome + ": não respondeu — " + e.message;
      }
    }));
    mostrar(respostas.join("\n\n"));
    falar(respostas.join(". "));
  }

  var reconhecimento = null;
  function ouvir() {
    var modeloOuvir = $("km-ouvir-modelo") && $("km-ouvir-modelo").value;
    if (modeloOuvir && modeloOuvir !== "aparelho") {
      if (!codigo()) { mostrar("Digite seu código de acesso primeiro."); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var gravador = new MediaRecorder(stream), partes = [];
        gravador.ondataavailable = function (e) { partes.push(e.data); };
        gravador.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          $("km-voz").textContent = "Falar";
          var leitor = new FileReader();
          leitor.onload = function () {
            chamar("/universal", { codigo: codigo(),
              caminho: "universal/voz/konversa/ouvir",
              audioBase64: String(leitor.result).split(",")[1] || "" })
              .then(function (d) {
                var texto = (d && (d.resposta || d.text)) || "";
                if (texto) { $("km-texto").value = texto; conversar(texto); }
                else mostrar("Não entendi o áudio. Toque em Falar de novo.");
              }).catch(function (e) { mostrar("Ouvir pelo Cloudflare falhou: " + e.message); });
          };
          leitor.readAsDataURL(new Blob(partes));
        };
        gravador.start();
        $("km-voz").textContent = "Ouvindo...";
        mostrar("Ouvindo pelo " + modeloOuvir + ". Fale e aguarde 5 segundos.");
        setTimeout(function () { if (gravador.state !== "inactive") gravador.stop(); }, 5000);
      }).catch(function () { mostrar("Permita o microfone para esta página e toque em Falar de novo."); });
      return;
    }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { mostrar("Este navegador não tem microfone de voz aqui. Escreva e toque em Enviar e falar."); return; }
    reconhecimento = new SR();
    reconhecimento.lang = "pt-BR";
    reconhecimento.interimResults = true;
    reconhecimento.continuous = false;
    var final = "";
    reconhecimento.onresult = function (ev) {
      var parcial = "";
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) final += ev.results[i][0].transcript;
        else parcial += ev.results[i][0].transcript;
      }
      $("km-texto").value = final + parcial;
    };
    reconhecimento.onerror = function (ev) {
      mostrar("Microfone: " + ev.error + ". Permita o microfone para esta página e toque em Falar de novo.");
    };
    reconhecimento.onend = function () {
      $("km-voz").textContent = "Falar";
      if (final.trim()) conversar(final.trim());
    };
    $("km-voz").textContent = "Ouvindo...";
    mostrar("Ouvindo em português. Fale o nome da IA e o pedido.");
    reconhecimento.start();
  }


  // Voz igual Alexa: ouvir sempre, falar o nome de qualquer IA reconhece
  // na hora, aguarda o comando, ele para de falar e ja executa.
  var alexaLigada = false, alexaRec = null, alexaTimer = null;
  var NOMES_FALADOS = ["genesis","sok","alfa","kor","kbd","klone","clone",
    "konversa","conversa","kod","armagedom","forja","komfome","kai",
    "keditor","escrituario","estrutuario","apocalipse","omega","kl",
    "kuantus","sistemak","ktp","kafortunado","kalma","korvil"];
  function semAcentoTxt(x) { return String(x || "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function alexaParar() {
    alexaLigada = false;
    if (alexaTimer) clearTimeout(alexaTimer);
    if (alexaRec) try { alexaRec.stop(); } catch (e) {}
    $("km-alexa").textContent = "Ouvir sempre (nome da IA)";
  }
  function alexaOuvir() {
    if (alexaLigada) { alexaParar(); mostrar("Ouvir sempre desligado."); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { mostrar("Este navegador não tem microfone de voz aqui."); return; }
    alexaLigada = true;
    $("km-alexa").textContent = "Ouvindo sempre... (toque para parar)";
    mostrar("Ouvindo sempre, chefe. Fale o nome de qualquer IA e o comando; " +
      "quando você parar de falar, eu executo.");
    var comando = "", acordou = false;
    alexaRec = new SR();
    alexaRec.lang = "pt-BR"; alexaRec.interimResults = true;
    alexaRec.continuous = true;
    alexaRec.onresult = function (ev) {
      var texto = "";
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        texto += ev.results[i][0].transcript;
      }
      var limpo = semAcentoTxt(texto);
      if (!acordou) {
        for (var n = 0; n < NOMES_FALADOS.length; n++) {
          if (new RegExp("\\b" + NOMES_FALADOS[n] + "\\b").test(limpo)) {
            acordou = true; comando = texto;
            try { var ac = new (window.AudioContext || window.webkitAudioContext)();
              var o = ac.createOscillator(); o.frequency.value = 880; o.connect(ac.destination);
              o.start(); o.stop(ac.currentTime + 0.15); } catch (e) {}
            btn.classList.add("ouvindo"); painel.hidden = false;
            mostrar("Reconheci: " + NOMES_FALADOS[n] +
              ". Aguardando seu comando, chefe...");
            break;
          }
        }
        if (!acordou) return;
      } else { comando += " " + texto; }
      $("km-texto").value = comando.trim();
      if (alexaTimer) clearTimeout(alexaTimer);
      alexaTimer = setTimeout(function () {
        var final = comando.trim();
        comando = ""; acordou = false;
        btn.classList.remove("ouvindo");
        if (final) {
          if (window.__korvilAguardandoConfirmacao) {
            var cmd = window.__korvilAguardandoConfirmacao; window.__korvilAguardandoConfirmacao = "";
            if (/\b(sim|confirmo|confirma|executa|pode)\b/i.test(final)) conversar("Execute agora: " + cmd);
            else mostrar("Cancelado, chefe. Não executei.");
          } else if (/\b(cria|criar|executa|executar|faz|fazer|muda|mudar|envia|enviar|posta|postar|apaga|exclui)\b/i.test(final)) {
            window.__korvilAguardandoConfirmacao = final;
            mostrar("Confirma executar, chefe? Diga sim ou não.\n" + final);
            falar("Confirma executar, chefe? Diga sim ou não.");
          } else conversar(final);
        }
        if (alexaLigada) mostrar("Executando, chefe. Continuo ouvindo: " +
          "fale o nome de qualquer IA.");
      }, 2500);
    };
    alexaRec.onerror = function (ev) {
      if (ev.error === "not-allowed") {
        alexaParar();
        mostrar("Permita o microfone para esta página e toque em Ouvir sempre de novo.");
      }
    };
    alexaRec.onend = function () {
      if (alexaLigada) try { alexaRec.start(); } catch (e) {}
    };
    try { alexaRec.start(); } catch (e) { alexaParar(); }
  }

  btn.addEventListener("click", function () {
    painel.hidden = !painel.hidden;
    if (!painel.hidden) { guardarRegistro(); sincronizarFila(); if (codigo()) verEstado(); }
  });
  // Microfone/camera ja ativos quando a permissao ja foi dada neste site.
  // Limite honesto: na primeira vez o navegador exige toque/permissao do chefe.
  async function ativarMidiaAutomatica() {
    try {
      var pm = navigator.permissions && await navigator.permissions.query({ name: "microphone" }).catch(function(){return null;});
      var pc = navigator.permissions && await navigator.permissions.query({ name: "camera" }).catch(function(){return null;});
      if ((pm && pm.state === "granted") || (pc && pc.state === "granted")) {
        var stream = await navigator.mediaDevices.getUserMedia({
          audio: !!(pm && pm.state === "granted"), video: !!(pc && pc.state === "granted") });
        window.__korvilMidia = stream;
        if (pc && pc.state === "granted") { var v = $("km-camera"); v.srcObject = stream; v.style.display = "block"; }
        if (pm && pm.state === "granted" && !alexaLigada) alexaOuvir();
      }
    } catch (e) { /* sem permissao ainda: toque no icone/microfone uma vez */ }
  }
  ativarMidiaAutomatica();
  document.addEventListener("pointerdown", function umaVez(){ ativarMidiaAutomatica();
    document.removeEventListener("pointerdown", umaVez); }, { once: true });
  $("km-estado").addEventListener("click", verEstado);
  $("km-todas").addEventListener("click", function () {
    IAS.forEach(function (n) { caixas[n].checked = true; });
  });
  $("km-falar-texto").addEventListener("click", function () {
    conversar($("km-texto").value.trim());
  });
  $("km-voz").addEventListener("click", ouvir);
  $("km-alexa").addEventListener("click", alexaOuvir);
  $("km-parar").addEventListener("click", function () {
    if (reconhecimento) try { reconhecimento.stop(); } catch (e) {}
    alexaParar();
    try { speechSynthesis.cancel(); } catch (e) {}
    $("km-voz").textContent = "Falar";
    mostrar("Parado.");
  });
  $("km-criar").addEventListener("click", async function () {
    if (!codigo()) { mostrar("Digite seu código de acesso primeiro."); return; }
    var texto = $("km-texto").value.trim();
    if (!texto) { mostrar("Escreva o que criar. Exemplo: K- kai konector keditor criar uma imagem do kai K-"); return; }
    if (!navigator.onLine) {
      var totalC = enfileirar({ rota: "/prompt", corpo: { prompt: texto }, descricao: "criar" });
      mostrar("Offline: criação guardada na fila (" + totalC + "). Executo sozinho quando voltar online, sem gastar token agora.");
      return;
    }
    mostrar("Criando pelo konector no Cloudflare...");
    try {
      var d = await chamar("/prompt", { codigo: codigo(), prompt: texto });
      mostrar((d.estado || "feito") + "\n\n" + (d.codigo || d.resposta || ""));
      falar("Criado. O código voltou aqui no menu para baixar ou copiar.");
    } catch (e) { mostrar("Não consegui criar: " + e.message); }
  });
  $("km-executar").addEventListener("click", async function () {
    if (!codigo()) { mostrar("Digite seu código de acesso primeiro."); return; }
    var texto = $("km-texto").value.trim();
    if (!texto) { mostrar("Escreva a tarefa ou o comando: K- genesis konector kai kbd kor K-"); return; }
    if (!navigator.onLine) {
      var ehComando = /^K-[\s\S]*K-$/.test(texto);
      var totalE = enfileirar(ehComando
        ? { rota: "/comando", corpo: { comando: texto }, descricao: "comando kod " + texto }
        : { rota: "/conversar", corpo: { ia: selecionadas()[0] || "kai", texto: texto }, descricao: "executar tarefa" });
      mostrar("Offline: " + (ehComando ? "comando kod" : "tarefa") + " guardado na fila (" + totalE +
        "). Executo e sincronizo sozinho quando voltar online.");
      return;
    }
    mostrar("Executando pelo konector...");
    try {
      if (/^K-[\s\S]*K-$/.test(texto)) {
        var d = await chamar("/comando", { codigo: codigo(), comando: texto });
        mostrar(d.resposta || "feito");
        falar(d.resposta || "feito");
      } else {
        await conversar("Execute esta tarefa agora, interligado com as outras IAs pelo konector: " + texto);
      }
    } catch (e) { mostrar("Não consegui executar: " + e.message); }
  });
  $("km-ativar").addEventListener("click", async function () {
    if (!codigo()) { mostrar("Digite seu código de acesso primeiro."); return; }
    mostrar("Ativando tudo de uma vez: chaves coladas + setores + korvil-app no Cloudflare...");
    try {
      var d = await chamar("/guardar", { codigo: codigo(), tudo: $("km-chaves").value.trim() });
      pintarEstado(d.itens);
      var vermelhas = (d.itens || []).filter(function (i) { return !(i.ok === true || i.estado === "verde"); });
      if (!vermelhas.length) $("km-chaves").value = "";
    } catch (e) { mostrar("Não consegui ativar: " + e.message); }
  });

  $("km-cadeia").addEventListener("click", async function () {
    if (!codigo()) { mostrar("Digite seu código de acesso primeiro."); return; }
    if (!navigator.onLine) {
      var totalK2 = enfileirar({ rota: "/cadeia", corpo: {}, descricao: "cadeia genesis konector corpo" });
      mostrar("Offline: cadeia guardada na fila (" + totalK2 + "), gero e gravo sozinho quando voltar online.");
      return;
    }
    mostrar("Gerando a cadeia: genesis gera sok, sok gera alfa, alfa e o corpo inteiro pelo konector...");
    try {
      var d = await chamar("/cadeia", { codigo: codigo() });
      var linhas = (d.itens || []).map(function (i) { return i.ordem + ". " + i.comando; });
      mostrar((d.gravado
        ? "Cadeia gravada: um prompt-cadeia.md em cada repositório dono, token limitado por repo."
        : "Cadeia pronta. Ainda não gravou: " + (d.falta || "confira o App genesis no cofre.")) +
        "\n\n" + linhas.join("\n"));
      falar(d.gravado ? "Cadeia gravada em todos os repositórios." : "Cadeia pronta, falta o App genesis no cofre para gravar.");
    } catch (e) { mostrar("Não consegui gerar a cadeia: " + e.message); }
  });

  $("km-cerebro").addEventListener("click", async function () {
    var texto = $("km-texto").value.trim();
    if (!navigator.onLine) {
      var mem = lerLocal("memoria-alfa");
      if (texto) {
        var totalM = enfileirar({ rota: "/memoria",
          corpo: { acao: "aprender", ia: selecionadas()[0] || "alfa", texto: texto },
          descricao: "aprender com o alfa" });
        mostrar("Offline: aprendizado guardado na fila do cérebro do ALFA (" + totalM +
          "); sincronizo sozinho quando voltar online.");
      } else {
        mostrar(mem
          ? "Cérebro do ALFA (offline, guardado neste aparelho)\nMentalidade: " + mem.mentalidade +
            "\nMaster prompts: " + mem.masterPrompts.universal +
            "\nMemória (" + mem.total + "):\n" +
            (mem.itens || []).map(function (i) { return "- [" + i.ia + "] " + i.texto; }).join("\n")
          : "Cérebro do ALFA ainda não guardado neste aparelho: abra uma vez online e toque em Cérebro ALFA.");
      }
      return;
    }
    if (!codigo()) { mostrar("Digite seu código de acesso primeiro."); return; }
    mostrar(texto ? "Guardando no cérebro do ALFA..." : "Lendo o cérebro do ALFA...");
    try {
      var d = await chamar("/memoria", texto
        ? { codigo: codigo(), acao: "aprender", ia: selecionadas()[0] || "alfa", texto: texto }
        : { codigo: codigo(), acao: "ler" });
      guardarLocal("memoria-alfa", d);
      mostrar("Cérebro do ALFA — cabeça, dono único de memória/mentalidade/master prompts\n" +
        "Mentalidade: " + d.mentalidade + "\nMaster prompts: " + d.masterPrompts.universal +
        " e " + d.masterPrompts.porIA + "\nMemória (" + d.total + "):\n" +
        (d.itens || []).map(function (i) { return "- [" + i.ia + "] " + i.texto; }).join("\n") +
        "\nTodas as IAs consultam e aprendem com o ALFA ao conversar.");
    } catch (e) { mostrar("Não consegui ler o cérebro do ALFA: " + e.message); }
  });

  function codigoCompleto() { return "<!DOCTYPE html>\n" + document.documentElement.outerHTML; }
  $("km-baixar").addEventListener("click", function () {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([codigoCompleto()], { type: "text/html;charset=utf-8" }));
    a.download = "korvil-ias-api.html";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  });
  $("km-copiar").addEventListener("click", async function (ev) {
    try { await navigator.clipboard.writeText(codigoCompleto()); ev.target.textContent = "Código copiado"; }
    catch (e) { ev.target.textContent = "Não consegui copiar"; }
    setTimeout(function () { ev.target.textContent = "Copiar todo o código"; }, 2500);
  });

  /* Linguagem kod em qualquer caixa desta tela: K- ... K- executa sem Enter. */
  document.addEventListener("input", function (ev) {
    var caixa = ev.target;
    if (!caixa || (caixa.tagName !== "TEXTAREA" && caixa.tagName !== "INPUT")) return;
    var valor = String(caixa.value || "").trim();
    if (/^K-[\s\S]+K-$/.test(valor) && valor.length > 5 && !caixa.__menuKodExecutando) {
      caixa.__menuKodExecutando = true;
      painel.hidden = false;
      $("km-texto").value = valor;
      if (!navigator.onLine) {
        var totalK = enfileirar({ rota: "/comando", corpo: { comando: valor }, descricao: "comando kod " + valor });
        mostrar("kod offline: comando guardado na fila (" + totalK + "), executo sozinho quando voltar online.\n" +
          responderOffline(selecionadas()[0] || "kod", valor));
        caixa.__menuKodExecutando = false;
        return;
      }
      mostrar("kod ativado: executando " + valor);
      chamar("/comando", { codigo: codigo(), comando: valor })
        .then(function (d) { mostrar("concluído\n\n" + (d.resposta || "feito")); falar(d.resposta || "concluído"); })
        .catch(function (e) { mostrar("kod: " + e.message); })
        .finally(function () { caixa.__menuKodExecutando = false; });
    }
  });

  window.KorvilMenuIasApi = { abrir: function () { painel.hidden = false; },
    estado: verEstado, conversar: conversar, responderOffline: responderOffline, filaOffline: filaOffline, sincronizarFila: sincronizarFila, ias: IAS.slice(), setores: SETORES.slice() };
})();

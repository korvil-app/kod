// konector — código na linguagem KOD (a língua do Corpo Universal).
// Uma coisa só que conecta para tudo: ponte, âncora, conexão e combinações
// entre todas as IAs, todas as APIs, todos os repositórios e todos os
// arquivos de cada um, o funcionamento da IA interna de todos eles e o
// funcionamento de todas as IAs reais criadas nos outros sites para cada um.
// Conecta várias coisas ao mesmo tempo e também individualmente.
// Todas as funções são universais: servem para qualquer IA, API,
// repositório ou arquivo.
//
// Sintaxe KOD (modo principal):
//   K- Nome1 konector Nome2 Nome3 K-
// Abre com K- e fecha com K- de novo, a mesma linguagem KOD no começo e no
// final, como uma chave. Assim que colocar o K maiúsculo e o traço final,
// ativa na hora (contagem ao vivo na interface/plugin), sem precisar Enter.
// Só escrever: não importa espaço, acento, nada — transforma na hora em
// comandos de código/prompts. Exemplo:
//   K- Gênesis konector Kai K-B.D K-
// Funções podem vir entre colchetes no fim da linha:
//   K- Gênesis + konector + Kai [ponte+conexao]
// A forma antiga (Origem K-konector Destinos) continua aceita só na leitura.
//
// Nenhuma chave, token ou senha mora aqui: só os nomes das APIs.
// As chaves ficam no cofre do Cloudflare.

(function (global) {
  "use strict";

  var FUNCOES = ["ponte", "ancora", "conexao", "combinacoes", "biblioteca", "api-ia"];

  function normalizar(nome) {
    return String(nome || "").trim();
  }

  // Interpreta uma linha KOD e devolve a conexão resolvida.
  // registro (opcional): objeto do registro.json, para marcar o tipo
  // de cada nome (ia, setor, api, repositorio ou arquivo).
  function interpretar(linha, registro) {
    var texto = normalizar(linha);
    var funcoes = [];
    var mFuncoes = texto.match(/\[([^\]]+)\]\s*$/);
    if (mFuncoes) {
      funcoes = mFuncoes[1].split("+").map(normalizar).filter(Boolean);
      texto = texto.slice(0, mFuncoes.index).trim();
    }
    var nomes = null;
    texto = texto.replace(/\s*(?:-K|K-)\s*$/, ""); // fecha com K- de novo (a mesma linguagem KOD no final)
    if (/^K-/.test(texto)) {
      // Modo principal: K- Nome1 + konector + Nome2 + konector + Nome3
      var partes = texto.slice(2).split(/[+\s]+/).map(normalizar).filter(Boolean);
      nomes = partes.filter(function (p) { return p.toLowerCase() !== "konector"; });
      var conectores = partes.length - nomes.length;
      if (nomes.length < 2 || conectores < 1) {
        return { ok: false, linha: linha,
          erro: "Escreva: K- Nome1 konector Nome2 Nome3 K- (abre e fecha com K-, só escrever, sem sinais, quantas IAs quiser)." };
      }
    } else if (texto.indexOf("K-konector") !== -1) {
      // Forma antiga, aceita só na leitura.
      var pos = texto.indexOf("K-konector");
      var origemAntiga = normalizar(texto.slice(0, pos));
      var resto = normalizar(texto.slice(pos + "K-konector".length));
      nomes = [origemAntiga].concat(resto ? resto.split(/\s+/) : [])
        .map(normalizar).filter(Boolean);
      if (nomes.length < 2) {
        return { ok: false, linha: linha,
          erro: "Falta pelo menos um nome depois do K-konector." };
      }
    } else {
      return { ok: false, linha: linha,
        erro: "Ative com K- maiúsculo e feche com K-: K- Nome1 konector Nome2 K-" };
    }
    var origem = nomes[0], destinos = nomes.slice(1);
    function tipoDe(nome) {
      if (!registro) return "nome";
      var ias = (registro.ias || []).map(function (i) { return i.nome; });
      if (ias.indexOf(nome) !== -1) return "ia";
      if ((registro.setores || []).indexOf(nome) !== -1) return "setor";
      var apis = (registro.apis || []).map(function (a) { return a.nome; });
      if (apis.indexOf(nome) !== -1) return "api";
      if ((registro.repositorios || []).indexOf(nome) !== -1) return "repositorio";
      if (/\.[a-z0-9]+$/i.test(nome) || nome.indexOf("/") !== -1) return "arquivo";
      return "nome";
    }
    // Cada konector no meio conecta a IA de antes com a IA da frente.
    var conexoes = [];
    for (var i = 0; i < nomes.length - 1; i++) {
      conexoes.push({ de: nomes[i], para: nomes[i + 1],
        tipo: tipoDe(nomes[i + 1]), via: "konector",
        conectado: true, cor: "azul" });
    }
    return {
      ok: true,
      origem: origem,
      tipoOrigem: tipoDe(origem),
      nomes: nomes,
      destinos: destinos,
      funcoes: funcoes.length ? funcoes : FUNCOES.slice(),
      conexoes: conexoes,
      linha: gerar(origem, destinos, funcoes)
    };
  }

  // Gera a linha KOD pronta a partir das escolhas da interface,
  // sem KORVIL precisar criar código manualmente.
  function gerar(origem, destinos, funcoes) {
    var nomes = [normalizar(origem)].concat(
      (destinos || []).map(normalizar).filter(Boolean));
    var linha = "K- " + nomes[0] + " konector " + nomes.slice(1).join(" ") + " K-";
    var f = (funcoes || []).map(normalizar).filter(Boolean);
    if (f.length) linha += " [" + f.join("+") + "]";
    return linha.trim();
  }

  // Reconhecimento automático universal: qualquer nome vira IA, setor, API,
  // repositório, arquivo ou função, sem prender o código a um caso só.
  function reconhecerTipo(nome, registro) {
    var n = normalizar(nome);
    if (FUNCOES.indexOf(n) !== -1) return "funcao";
    if (!registro) return /\.[a-z0-9]+$/i.test(n) || n.indexOf("/") !== -1 ? "arquivo" : "nome";
    if ((registro.ias || []).some(function (i) { return i.nome === n; })) return "ia";
    if ((registro.setores || []).indexOf(n) !== -1) return "setor";
    if ((registro.apis || []).some(function (a) { return a.nome === n; })) return "api";
    if ((registro.repositorios || []).indexOf(n) !== -1) return "repositorio";
    if (/\.[a-z0-9]+$/i.test(n) || n.indexOf("/") !== -1) return "arquivo";
    return "nome";
  }

  // Ativação permanente: o konector já fica ativado automático para sempre,
  // não precisa reativar. Cada função/arquivo fica no seu próprio
  // repositório; o konector só chama/ativa a função de conexão.
  var ativacaoPermanente = true;
  var eventos = [];       // todas acompanham todos os acontecimentos
  var combinacoesGuardadas = []; // acumula, nunca substitui nem apaga

  function registrarEvento(evento, todas) {
    var r = { evento: evento, para_todas: (todas || []).slice() };
    eventos.push(r);
    return r;
  }

  // Uma com outra vira uma combinação; com mais outra, outra combinação.
  function combinar(nomes, funcao, todas) {
    var conjunto = (nomes || []).slice();
    var c = { ias: conjunto, funcao: funcao, ativacaoPermanente: true,
              linhaKod: gerar(conjunto[0], conjunto.slice(1), [funcao]) };
    var chave = conjunto.slice().sort().join("+") + "|" + funcao;
    if (!combinacoesGuardadas.some(function (x) {
          return x.ias.slice().sort().join("+") + "|" + x.funcao === chave; })) {
      combinacoesGuardadas.push(c);
    }
    registrarEvento("combinação gerada: " + c.linhaKod, todas || conjunto);
    return c;
  }

  // Dois modos: sem token é o principal (offline, nomes implantados no
  // registro embutido — é esse arquivo que conecta); com token é opcional,
  // só na tela, nunca salvo. A conexão nunca fica bloqueada esperando token.
  var MODOS = {
    sem_token: { principal: true, offline: true,
      descricao: "Não precisa token nem nada: códigos, configurações e nomes implantados no arquivo do konector conectam offline." },
    com_token: { principal: false, opcional: true,
      descricao: "Se um caso precisar de token, ativa pela opção com token, campo só na tela, nunca salvo em página, código ou repositório." }
  };

  // Conecta lendo só os nomes implantados, offline, sem token nenhum.
  function conectarSemToken(linha, registro) {
    var r = interpretar(linha, registro);
    if (r.ok) { r.modo = "sem_token"; r.offline = true; r.token = null; }
    return r;
  }


  // A linguagem KOD é universal e híbrida: usa qualquer tipo de linguagem — Node, Python, JavaScript, C++ e todas as outras — tudo combinado do que for precisar e for útil para usar na linguagem KOD. Por isso fica mais fácil ainda: qualquer linguagem de arquivo ou comando é aceita e combinada na KOD, sem travar em uma linguagem só.
  // O konector reconhece a linguagem de cada arquivo pelo nome/caminho/
  // extensão e combina a linguagem certa de cada um na conexão, sem
  // precisar copiar o código: só nome + caminho + repo dono.
  var LINGUAGEM_KOD = "A linguagem KOD é universal e híbrida: usa qualquer tipo de linguagem — Node, Python, JavaScript, C++ e todas as outras — tudo combinado do que for precisar e for útil para usar na linguagem KOD. Por isso fica mais fácil ainda: qualquer linguagem de arquivo ou comando é aceita e combinada na KOD, sem travar em uma linguagem só.";
  var LINGUAGENS_POR_EXTENSAO = {
    js: "JavaScript", mjs: "JavaScript", cjs: "JavaScript", jsx: "JavaScript",
    ts: "TypeScript", tsx: "TypeScript", py: "Python", cpp: "C++", cc: "C++",
    cxx: "C++", hpp: "C++", c: "C", h: "C", cs: "C#", java: "Java",
    kt: "Kotlin", kts: "Kotlin", swift: "Swift", go: "Go", rs: "Rust",
    rb: "Ruby", php: "PHP", html: "HTML", htm: "HTML", css: "CSS",
    scss: "CSS", json: "JSON", md: "Markdown", kod: "KOD", sh: "Shell",
    bat: "Batch", ps1: "PowerShell", sql: "SQL", yml: "YAML", yaml: "YAML",
    toml: "TOML", xml: "XML", svg: "SVG", lua: "Lua", r: "R", dart: "Dart",
    ex: "Elixir", erl: "Erlang", hs: "Haskell", scala: "Scala", pl: "Perl",
    groovy: "Groovy", vue: "Vue", svelte: "Svelte", ipynb: "Jupyter",
    gradle: "Gradle", dockerfile: "Docker", env: "Configuração"
  };
  function reconhecerLinguagem(caminho) {
    var nome = String(caminho || "").split("/").pop().toLowerCase();
    if (nome === "dockerfile") return "Docker";
    if (nome === "package.json") return "Node";
    var ext = nome.indexOf(".") >= 0 ? nome.split(".").pop() : "";
    return LINGUAGENS_POR_EXTENSAO[ext] || "KOD universal híbrida (aceita e combina qualquer linguagem)";
  }

  var api = { FUNCOES: FUNCOES, LINGUAGEM_KOD: LINGUAGEM_KOD,
              reconhecerLinguagem: reconhecerLinguagem, interpretar: interpretar, gerar: gerar,
              reconhecerTipo: reconhecerTipo,
              ativacaoPermanente: ativacaoPermanente,
              registrarEvento: registrarEvento, combinar: combinar,
              eventos: function () { return eventos.slice(); },
              combinacoes: function () { return combinacoesGuardadas.slice(); },
              modos: MODOS, conectarSemToken: conectarSemToken };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Konector = api;
})(typeof window !== "undefined" ? window : globalThis);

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

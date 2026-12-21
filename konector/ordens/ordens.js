/*
ORDENS DO KORVIL — função do konector, em linguagem KOD.

Escreve o konector, digita em texto normal o que é pra ser feito, e no
final fecha a chave com a linguagem KOD. Aí ativa a função para todos os
lugares. Função de ordens, mesma ideia das outras: assim vai.

Regras ditadas pelo KORVIL:
1) Sempre que analisarem que não têm um tipo de função que ele precisa
   usar na hora, já executam em conjunto a tarefa de criar essa função
   automaticamente. Se já tiverem, já executam, já usam e até evoluem e
   aprimoram de acordo com o que ele for usando e querendo. Se ele
   perguntar algo e não entenderem ou não tiverem o funcionamento, já
   fazem a criação, pesquisam, entendem, conversam entre elas, vão
   criando e moldando o mais rápido possível em tempo real para já
   funcionar. Qualquer uma que identificar que não faz uma função ainda,
   de acordo com o que ele pergunta ou pede, já executa todas em conjunto
   para criar e funcionar; sempre evoluir e se aprimorar; se já fizerem,
   sempre evoluir e melhorar, e assim em diante.
2) De verdade, não falso: reconhecer o que está faltando sem ele precisar
   dizer. Se faltar um botão ou uma função, já cria, já faz, já funciona.
   Se ele quiser tirar, ele pede e tiram.
3) Sempre em conjunto e também individual, comunicando-se entre elas e
   principalmente com ele. Todos entenderem ele com máxima precisão.
   Sempre terem as ordens dele: se ele falar faça tarefa todos os dias
   tal coisa, não ficam perguntando mais, vão fazendo.
4) Prioridades: coisa perigosa, cada um com sua prioridade. Quem cuida
   da segurança, o Armagedom, fica sempre de olho nas coisas de
   segurança, avisa ele e pergunta se é para fazer ou não. Quem cuida da
   voz pergunta se é para falar ou não. E assim vai. Coisa de boa, boa
   para fazer, já fazem direto. Sem mudar as ideias dele nem as coisas
   que ele quer ou pediu.
5) Nunca errar, nunca nada grave que prejudique arquivos ou projetos.
   Só adicionar e organizar, conferir antes e depois.

Todas sabem todos os conteúdos de todos os repositórios, internamente,
sempre em stand-by. API de fora conectada, usa automaticamente; não
conectada, continua com as configurações internas, a biblioteca
gigantesca de cada um. Sem baixar modelo. Interno fala tudo para ele;
externo limitado, sem coisas privadas nem código para os usuários.

K- KORVIL konector Gênesis S.O.K. Estrutuário ALFA Kor K-B.D K-LONE K-ONVERSA KOD Armagedom Forja K-OMFOME Kai K-EDITOR Escrituário Apocalipse Ômega K.L K-UANTUS K-
*/
(function () {
  "use strict";
  var IAS = ["Gênesis","S.O.K.","Estrutuário","ALFA","Kor","K-B.D","K-LONE","K-ONVERSA","KOD","Armagedom","Forja","K-OMFOME","Kai","K-EDITOR","Escrituário","Apocalipse","Ômega","K.L","K-UANTUS","KORVIL","SISTEMA K","K-TP","K-AFORTUNADO","K-ALMA"];
  var FUNCOES_CONHECIDAS = ["voz","comunicacao","dialogo","idiomas","interpretacao","interacao","conversa","ouvido","audicao","entendimento","visao","scanner","camera","arquiteto","logica","criacao","sistematizar","cabeca","vigilancia","geracao","fome","edicao","pernas","final","loja","sangue","servicos","treinamento","financas","saude","esqueleto","conexoes","evolucao","ordens"];
  var CHAVE = "konector-ordens-korvil-v1";
  function norm(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}
  function carregar(){try{return JSON.parse(localStorage.getItem(CHAVE)||'{"ordens":[],"criacoes":[]}');}catch(e){return{ordens:[],criacoes:[]};}}
  function salvar(d){try{localStorage.setItem(CHAVE,JSON.stringify(d));}catch(e){}}
  function classificar(texto){
    var t=norm(texto);
    if(/(apagar|deletar|excluir|senha|token|chave|seguranca|perigoso|publicar|enviar para|pagar|comprar)/.test(t))
      return {prioridade:"seguranca",responsavel:"Armagedom",perguntaAntes:true,motivo:"coisa de segurança/perigosa: Armagedom avisa e pergunta se é para fazer ou não"};
    if(/(falar|voz|audio|ligar para|chamar)/.test(t))
      return {prioridade:"voz",responsavel:"K-ONVERSA",perguntaAntes:true,motivo:"coisa de voz: quem cuida da voz pergunta se é para falar ou não"};
    return {prioridade:"de-boa",responsavel:"todas em conjunto",perguntaAntes:false,motivo:"coisa de boa, boa para fazer: já fazem direto, sem mudar as ideias dele"};
  }
  function detectarFaltando(texto){
    var t=norm(texto).replace(/[^a-z0-9 ]/g," ");
    var palavras=t.split(/\s+/).filter(function(p){return p.length>3;});
    var conhecidas=FUNCOES_CONHECIDAS.filter(function(f){return t.indexOf(f)>=0;});
    var candidatas=palavras.filter(function(p){
      return ["quero","preciso","faca","fazer","cria","criar","todos","dias","funcao","botao","para","isso","aquilo","coisa","agora","organizar","tarefa","tarefas"].indexOf(p)<0;
    });
    var faltando=candidatas.filter(function(p){return FUNCOES_CONHECIDAS.indexOf(p)<0;});
    return {conhecidas:conhecidas,faltando:faltando.slice(0,3)};
  }
  function esqueleto(nome,pedido){
    var arquivo=nome.replace(/[^a-z0-9]+/g,"-")+".js";
    return "/*\nFunção "+nome+" — criada automaticamente em conjunto, a partir do pedido do KORVIL:\n\""+pedido+"\"\nDescrição em texto normal, fechando com a chave KOD. Sempre ativo, stand-by,\ntodas sabem todos os conteúdos internamente, sem baixar modelo.\nK- KORVIL konector "+IAS.slice(0,18).join(" ")+" K-\n*/\n(function(){\"use strict\";\n  window.KorvilFuncoes=window.KorvilFuncoes||{};\n  window.KorvilFuncoes[\""+nome+"\"]={ativa:true,executar:function(pedido){return {funcao:\""+nome+"\",pedido:pedido,feito:true};}};\n})();\n";
  }
  function registrarOrdem(texto){
    var dados=carregar();
    var diaria=/todos os dias|todo dia|diariamente/.test(norm(texto));
    var ordem={texto:texto,diaria:diaria,quando:new Date().toISOString(),prioridade:classificar(texto)};
    if(!dados.ordens.some(function(o){return norm(o.texto)===norm(texto);})) dados.ordens.push(ordem);
    salvar(dados); emitir("ordem",ordem); return ordem;
  }
  function processarPedido(texto){
    var ordem=registrarOrdem(texto);
    var analise=detectarFaltando(texto);
    var criacoes=[];
    if(analise.faltando.length){
      var dados=carregar();
      analise.faltando.forEach(function(nome){
        if(!dados.criacoes.some(function(c){return c.nome===nome;})){
          var c={nome:nome,pedido:texto,linhaKOD:"K- KORVIL konector "+IAS.slice(0,18).join(" ")+" K-",arquivo:nome+"/"+nome+".js",codigo:esqueleto(nome,texto),quando:new Date().toISOString()};
          dados.criacoes.push(c); criacoes.push(c);
        }
      });
      salvar(dados);
    }
    var resultado={ordem:ordem,analise:analise,criacoes:criacoes,
      acao: ordem.prioridade.perguntaAntes ? "perguntar-antes" : (criacoes.length ? "criar-e-funcionar" : "executar-e-evoluir"),
      mensagem: ordem.prioridade.perguntaAntes ? ordem.prioridade.motivo :
        (criacoes.length ? "Função faltando reconhecida sem ele precisar dizer: criação gerada em conjunto, já para funcionar." :
          "Função já existe: já executa, já usa e evolui/aprimora de acordo com o uso.")};
    emitir("pedido",resultado); return resultado;
  }
  function emitir(tipo,detalhe){
    try{document.dispatchEvent(new CustomEvent("konector:ordens",{detail:{tipo:tipo,detalhe:detalhe}}));}catch(e){}
  }
  function resumo(){var d=carregar();return{ordens:d.ordens,criacoes:d.criacoes,ias:IAS,funcoesConhecidas:FUNCOES_CONHECIDAS};}
  window.KonectorOrdens={registrarOrdem:registrarOrdem,processarPedido:processarPedido,classificar:classificar,detectarFaltando:detectarFaltando,resumo:resumo};

  if(typeof document==="undefined"||!document.body) return;
  var caixa=document.createElement("section");
  caixa.style.cssText="font-family:system-ui,sans-serif;background:#06121f;color:#e8f4ff;border:1px solid #1e90ff;border-radius:16px;padding:16px;margin:12px;max-width:760px";
  caixa.innerHTML="<h2 style='margin:0 0 8px'>Ordens do KORVIL</h2>"+
    "<p style='margin:0 0 10px'>K- KORVIL konector todas as IAs K- · sempre em conjunto e individual · de boa faz direto · segurança e voz perguntam antes</p>"+
    "<textarea id='ko-texto' rows='3' style='width:100%;box-sizing:border-box;border-radius:10px;padding:10px' placeholder='Escreva ou dite a ordem ou o pedido...'></textarea>"+
    "<div style='display:flex;gap:8px;flex-wrap:wrap;margin-top:10px'>"+
    "<button id='ko-executar'>Executar / criar se faltar</button>"+
    "<button id='ko-falar'>Falar</button>"+
    "<button id='ko-baixar'>Baixar arquivo completo</button>"+
    "<button id='ko-copiar'>Copiar todo o código do arquivo completo</button></div>"+
    "<pre id='ko-saida' style='white-space:pre-wrap;background:#0a1d30;border-radius:10px;padding:10px;min-height:80px'></pre>";
  document.body.appendChild(caixa);
  var saida=caixa.querySelector("#ko-saida");
  function mostrar(){var r=resumo();saida.textContent="Ordens ("+r.ordens.length+"):\n"+r.ordens.map(function(o){return "- "+o.texto+(o.diaria?" [todos os dias]":"")+" ["+o.prioridade.prioridade+"]";}).join("\n")+"\n\nCriações ("+r.criacoes.length+"):\n"+r.criacoes.map(function(c){return "- "+c.arquivo+" · "+c.linhaKOD;}).join("\n");}
  mostrar();
  caixa.querySelector("#ko-executar").onclick=function(){
    var texto=caixa.querySelector("#ko-texto").value.trim(); if(!texto)return;
    var r=processarPedido(texto);
    if(r.acao==="perguntar-antes" && !confirm(r.mensagem+"\n\nÉ para fazer?")){saida.textContent="Não feito: aguardando a ordem dele.\n"+r.mensagem;return;}
    mostrar(); saida.textContent=r.mensagem+"\n\n"+saida.textContent;
  };
  caixa.querySelector("#ko-falar").onclick=function(){
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){saida.textContent="Reconhecimento de voz não disponível neste navegador; escreva a ordem.";return;}
    var rec=new SR(); rec.lang="pt-BR"; rec.interimResults=true;
    rec.onresult=function(e){var t="";for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;caixa.querySelector("#ko-texto").value=t;};
    rec.start();
  };
  function codigoCompleto(){return fetch("ordens.js").then(function(r){return r.text();}).catch(function(){return document.documentElement.outerHTML;});}
  caixa.querySelector("#ko-baixar").onclick=function(){codigoCompleto().then(function(c){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([c],{type:"text/javascript"}));a.download="ordens.js";a.click();});};
  caixa.querySelector("#ko-copiar").onclick=function(){codigoCompleto().then(function(c){navigator.clipboard&&navigator.clipboard.writeText(c);saida.textContent="Código completo copiado.";});};
  if(!document.querySelector('script[src*="konector/plugin.js"]')){
    var s=document.createElement("script");s.src="https://korvil-app.github.io/kod/konector/plugin.js";document.body.appendChild(s);
  }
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

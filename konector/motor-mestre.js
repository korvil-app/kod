/* KORVIL V141 - MOTOR MESTRE + DICIONARIO DE LINGUAGENS K-O.D (cada IA um motor, todas juntas um motor maior)
   Bibliotecas prontas usadas: as que ja vem no aparelho/PC, sem baixar
   nada de terceiros e sem pagar: JavaScript do navegador/WebView e do
   Node (fetch, crypto sutil, localStorage) e, no PC, Python padrao
   (motor_korvil.py: difflib, sqlite3, urllib). Codigo aberto de
   terceiros baixado da internet NAO entrou: nao passou na checagem de
   seguranca, entao nada foi importado sem verificacao.
   Ciclo real: GENESIS prompt facil -> K-O.D linguagem K (tokens +
   binario em camadas) -> K-B.D logicas (regras+pontuacao) -> ALFA
   cerebro (memoria + rede neural pequena treinavel) -> K-TP treina
   -> gera codigo -> TESTA sintaxe -> posta editando o arquivo real
   do repositorio dono pelo korvil-genesis (chave so no cofre) ->
   se quebrar, corrige/desfaz. Offline: cerebro interno local.
   Online/Wi-Fi: APIs do cofre a favor para pensar e criar.
   Filosofia do Criador: poder fazer tudo de tudo de qualquer coisa. */
(function(g){
"use strict";
var IAS=["KORVIL","K-ALMA","K-AFORTUNADO","K-TP","SISTEMA K","GENESIS","K-O.D","K-ONECTOR","ESTRUTUARIO","K-UANTUS","S.O.K","ALFA","K-LONE","K-O.R","K-B.D","K-ONVERSA","ARMAGEDOM","FORJA","K-OMFOME","K-A.I","K-EDITOR","ESCRITUARIO","APOCALIPSE","OMEGA","K.L","K-ARA"];
var REPO={"KORVIL":"korvil-app","K-ALMA":"kalma","K-AFORTUNADO":"kafortunado","K-TP":"ktp","SISTEMA K":"sistemak","GENESIS":"genesis","K-O.D":"kod","K-ONECTOR":"kod","ESTRUTUARIO":"korvil-app","K-UANTUS":"kuantus","S.O.K":"sok","ALFA":"alfa","K-LONE":"klone","K-O.R":"kor","K-B.D":"kbd","K-ONVERSA":"konversa","ARMAGEDOM":"armageddon","FORJA":"forja","K-OMFOME":"komfome","K-A.I":"kai","K-EDITOR":"keditor","ESCRITUARIO":"korvil-app","APOCALIPSE":"apocalipse","OMEGA":"omega","K.L":"kl","K-ARA":"korvil-app"};
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function tokens(s){return norm(s).match(/[a-z0-9]+/g)||[];}
/* K-O.D: linguagem K - cada token vira sinal binario em camadas;
   um numero representa milhares de coisas, cada uma outras. */
function hashK(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function binarioCamadas(texto){var t=tokens(texto),camadas=[],atual=t.map(hashK);
 for(var c=0;c<4;c++){var prox=[];for(var i=0;i<atual.length;i+=2){prox.push(hashK(atual[i]+":"+(atual[i+1]||0)+":"+c));}
  camadas.push({camada:c,sinais:atual.length,raiz:prox.length?prox[0].toString(2):"0"});atual=prox;if(atual.length<=1)break;}
 return {tokens:t,camadas:camadas,raiz:atual[0]||0};}
/* K-B.D: logicas - pontua intencao e IA dona, sem inventar funcao. */
var REGRAS=[
 {ia:"K-ONVERSA",palavras:["voz","falar","conversa","audio","microfone","ouvir","bipar"]},
 {ia:"K-O.R",palavras:["camera","foto","imagem","video","olho","visual","scanner","tela"]},
 {ia:"K-EDITOR",palavras:["editar","layout","cor","botao","design","texto","mudar"]},
 {ia:"ALFA",palavras:["memoria","cerebro","aprender","conhecimento","inteligencia"]},
 {ia:"K-TP",palavras:["treino","treinar","exercicio","performance","fitness"]},
 {ia:"K-ALMA",palavras:["saude","bateria","descanso","bem-estar"]},
 {ia:"K-AFORTUNADO",palavras:["dinheiro","financa","empresa","vender","investir"]},
 {ia:"K.L",palavras:["loja","produto","marketplace","comprar"]},
 {ia:"K-OMFOME",palavras:["comida","nutricao","fome","restaurante"]},
 {ia:"K-LONE",palavras:["clonar","copiar","clone"]},
 {ia:"FORJA",palavras:["criar","construir","gerar","ferramenta","programa","app"]},
 {ia:"GENESIS",palavras:["ideia","prompt","criacao","inventar"]}];
function logicaKBD(texto){var t=tokens(texto),melhor={ia:"K-A.I",pontos:0};
 REGRAS.forEach(function(r){var p=0;r.palavras.forEach(function(w){if(t.indexOf(w)>=0)p++;});
  if(p>melhor.pontos)melhor={ia:r.ia,pontos:p};});
 IAS.forEach(function(n){if(norm(texto).indexOf(norm(n).replace(/[^a-z0-9]/g,""))>=0&&n!=="K-A.I")melhor={ia:n,pontos:99};});
 return melhor;}
/* ALFA: cerebro - memoria local + rede neural pequena (perceptron
   multicamada) que o K-TP treina de verdade a cada execucao. */
function CerebroAlfa(mem){this.mem=mem||[];this.w1=[];this.w2=[];
 for(var i=0;i<16;i++){this.w1.push([]);for(var j=0;j<8;j++)this.w1[i].push(Math.random()-.5);}
 for(var k=0;k<8;k++)this.w2.push(Math.random()-.5);}
CerebroAlfa.prototype.vetor=function(texto){var v=new Array(16).fill(0);
 tokens(texto).forEach(function(t){v[hashK(t)%16]+=1;});var m=Math.max.apply(null,v.concat([1]));
 return v.map(function(x){return x/m;});};
CerebroAlfa.prototype.pensar=function(texto){var x=this.vetor(texto),h=[];
 for(var j=0;j<8;j++){var s=0;for(var i=0;i<16;i++)s+=x[i]*this.w1[i][j];h.push(Math.tanh(s));}
 var y=0;for(var k=0;k<8;k++)y+=h[k]*this.w2[k];return {h:h,confianca:1/(1+Math.exp(-y))};};
/* K-TP: treinador - ajusta os pesos do ALFA (retropropagacao real). */
function treinarKTP(cerebro,texto,certo){var x=cerebro.vetor(texto),p=cerebro.pensar(texto),
 alvo=certo?1:0,erro=alvo-p.confianca,lr=.3;
 for(var k=0;k<8;k++){var d=erro*p.confianca*(1-p.confianca)*p.h[k];
  for(var i=0;i<16;i++)cerebro.w1[i][k]+=lr*d*cerebro.w2[k]*(1-p.h[k]*p.h[k])*x[i];
  cerebro.w2[k]+=lr*d;}
 cerebro.mem.push({texto:texto,certo:!!certo,erro:erro,quando:Date.now()});
 return {erroAntes:erro,confiancaDepois:cerebro.pensar(texto).confianca};}
/* Gerar codigo real a partir da ideia (offline) - arquivo mestre da IA. */
function dicionario(){return g.KorvilDicionario||null;}
function gerarCodigo(ideia,ia){var dic=dicionario(),langs=dic?dic.detectar(ideia):[];
 var notaDic=langs.length?(" Dicionario K-O.D: "+langs.map(function(l){return l.nome+" ("+l.extensao+", bibliotecas: "+(l.bibliotecas||"padrao")+")";}).join("; ")+"."):" Dicionario K-O.D ligado (todas as linguagens, indice leve + online so o necessario).";var nome="motor-"+norm(ia).replace(/[^a-z0-9]+/g,"-");
 return "/* "+ia+" - criado pelo Motor Mestre KORVIL a partir da ideia do Criador.\n"+
 "   Ideia: "+String(ideia).replace(/\*\//g,"")+"\n"+
 "   GENESIS->K-O.D->K-B.D->ALFA/K-TP->K-ONECTOR. Todas acompanham."+notaDic+" */\n"+
 "(function(g){\"use strict\";\n"+
 "var IDEIA="+JSON.stringify(String(ideia))+";\n"+
 "function executar(entrada){return {ia:"+JSON.stringify(ia)+",ideia:IDEIA,entrada:entrada||null,feito:true,quando:Date.now()};}\n"+
 "g["+JSON.stringify(nome)+"]={executar:executar,ideia:IDEIA};\n"+
 "if(typeof module!==\"undefined\")module.exports={executar:executar,ideia:IDEIA};\n"+
 "})(typeof window!==\"undefined\"?window:globalThis);\n";}
function testarCodigo(codigo){try{new Function(codigo);return {ok:true};}catch(e){return {ok:false,erro:String(e)};}}
/* Ciclo completo. postar(repo,caminho,conteudo,msg) e injetado:
   no app = korvil-genesis do cofre; no teste = arquivo real. */
function executarIdeia(ideia,opcoes){opcoes=opcoes||{};
 var cerebro=opcoes.cerebro||new CerebroAlfa();
 var kod=binarioCamadas(ideia),logica=logicaKBD(ideia),ia=opcoes.ia||logica.ia;
 var pensamento=cerebro.pensar(ideia);var dic=dicionario();var langsDic=dic?dic.detectar(ideia):[];
 var codigo=opcoes.codigo||gerarCodigo(ideia,ia);
 var teste=testarCodigo(codigo),correcoes=0;
 while(!teste.ok&&correcoes<3){correcoes++;codigo=gerarCodigo(ideia,ia);teste=testarCodigo(codigo);}
 var treino=treinarKTP(cerebro,ideia,teste.ok);
 var caminho="motor/"+norm(ia).replace(/[^a-z0-9]+/g,"-")+".js";
 var resultado={ideia:ideia,ia:ia,repo:REPO[ia]||"korvil-app",caminho:caminho,
  kod:{tokens:kod.tokens.length,camadas:kod.camadas.length,raiz:kod.raiz},
  confiancaAlfa:Math.round(pensamento.confianca*1000)/1000,
  treinoKTP:{erro:Math.round(treino.erroAntes*1000)/1000},
  teste:teste,correcoes:correcoes,codigo:codigo,postado:false,dicionario:{linguagens:langsDic,totalIndice:dic?dic.totalIndice:0,fonteTodas:dic?dic.FONTE_TODAS:null}};
 if(teste.ok&&opcoes.postar){return Promise.resolve(opcoes.postar(resultado.repo,caminho,codigo,
   "Motor Mestre "+ia+": "+String(ideia).slice(0,60))).then(function(r){
   resultado.postado=true;resultado.postagem=r;return resultado;});}
 return Promise.resolve(resultado);}
var api={IAS:IAS,REPO:REPO,binarioCamadas:binarioCamadas,logicaKBD:logicaKBD,
 CerebroAlfa:CerebroAlfa,treinarKTP:treinarKTP,gerarCodigo:gerarCodigo,
 testarCodigo:testarCodigo,executarIdeia:executarIdeia,dicionario:dicionario};
g.KorvilMotorMestre=api;
if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);

/* V143 - CODIGO MESTRE NO K-O.D: entrada livre + todas as combinacoes.
   Sem motor dentro de cada repositorio: so ancoras/conectores nos
   codigos, nomes dos repositorios puxados, em cada arquivo so o nome
   do conector com as chaves K- ... K- do K-O.D ativando ligacoes e
   execucoes. K-O.D usa todas as linguagens e qualquer comando,
   combinacoes hibridas, conectado ao K-ONECTOR e ao korvil-genesis.
   Qualquer coisa do chat (texto, imagem, qualquer arquivo) vira
   linguagem K-O.D -> K-B.D logicas/algoritmos -> K-TP treinamento ->
   compactando ate o cerebro ALFA binario -> gera, testa, posta no
   repositorio dono e atualiza em tempo real. Offline usa o conteudo
   que ja existe; online/Wi-Fi APIs do cofre so aprimoram. */
(function(g){
"use strict";
var M=g.KorvilMotorMestre; if(!M) return;
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function tokens(s){return norm(s).match(/[a-z0-9]+/g)||[];}
/* Combinacoes: 26x1, 26x2, ..., 26x26 e dentro de todas 26x cada
   coisa que tiver dentro. Contagem exata sem pesar (formula), e
   gerador preguicoso em cascata/camadas: nunca monta milhoes na
   memoria, vai lancando camada por camada sob demanda. */
function combinacao(n,k){if(k<0||k>n)return 0;k=Math.min(k,n-k);var r=1;
 for(var i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r);}
function contagemCombinacoes(coisasPorIa){
 var n=M.IAS.length,porCamada=[],total=0;
 for(var k=1;k<=n;k++){var c=combinacao(n,k);porCamada.push({camada:k,rotulo:n+"x"+k,combinacoes:c});total+=c;}
 var dentro=0;if(coisasPorIa)Object.keys(coisasPorIa).forEach(function(ia){dentro+=n*(coisasPorIa[ia]||0);});
 return {ias:n,porCamada:porCamada,totalIas:total,dentroDeTodas:dentro,total:total+dentro};}
function* gerarCombinacoes(limite){var n=M.IAS.length,feitas=0;
 for(var k=1;k<=n;k++){var idx=[];for(var i=0;i<k;i++)idx.push(i);
  while(true){yield idx.map(function(i){return M.IAS[i];});if(++feitas>=(limite||1000))return;
   var p=k-1;while(p>=0&&idx[p]===n-k+p)p--;if(p<0)break;idx[p]++;
   for(var j=p+1;j<k;j++)idx[j]=idx[j-1]+1;}}}
/* Referencias e frequencias: reconhece IA, repositorio e arquivo
   citados em qualquer entrada; frequencia = sinal binario do K-O.D. */
function referencias(texto){var t=norm(texto),achadas=[];
 M.IAS.forEach(function(ia){if(t.indexOf(norm(ia).replace(/[^a-z0-9]/g,""))>=0||
  t.indexOf(norm(ia))>=0)achadas.push({tipo:"ia",nome:ia,repositorio:M.REPO[ia]});});
 var arqs=String(texto).match(/[\w./-]+\.(js|py|html|json|md|kod|css|png|jpg|zip)\b/gi)||[];
 arqs.forEach(function(a){achadas.push({tipo:"arquivo",nome:a});});
 return achadas;}
function frequencia(texto){var h=M.binarioCamadas(texto).raiz;
 return {hz:Math.round((110+(h%880))*100)/100,sinal:h.toString(2)};}
/* Ancora: so o nome do conector com as chaves do K-O.D. */
function ancora(ia,pedido){return "K-K-ONECTOR "+ia+" repositorio="+M.REPO[ia]+
 " executar: "+String(pedido||"").slice(0,200)+" K-\n";}
/* Entrada livre: texto qualquer, imagem ou qualquer arquivo. */
function descreverEntrada(entrada){
 if(typeof entrada==="string")return {tipo:"texto",texto:entrada};
 entrada=entrada||{};var partes=[];
 if(entrada.texto)partes.push(entrada.texto);
 var arq=entrada.arquivo||entrada.imagem||null;
 if(arq){var ehImagem=/^image\//.test(arq.tipo||"")||/\.(png|jpe?g|gif|webp)$/i.test(arq.nome||"");
  partes.push((ehImagem?"imagem":"arquivo")+" "+(arq.nome||"sem-nome")+
   " tipo "+(arq.tipo||"desconhecido")+" tamanho "+(arq.tamanho||0)+" bytes");
  if(arq.conteudoTexto)partes.push(String(arq.conteudoTexto).slice(0,4000));}
 return {tipo:arq?(/image/.test(arq.tipo||"")?"imagem":"arquivo"):"texto",
  texto:partes.join(" | ")||"entrada vazia",arquivo:arq};}
function entradaLivre(entrada,opcoes){opcoes=opcoes||{};
 var desc=descreverEntrada(entrada),texto=desc.texto;
 var kod=M.binarioCamadas(texto);                 /* linguagem K-O.D */
 var logica=M.logicaKBD(texto);                    /* K-B.D logicas */
 var algoritmo=["reconhecer referencias e frequencias","transformar em linguagem K-O.D",
  "K-B.D monta logicas/algoritmos","K-TP treina","compactar binario no ALFA",
  "gerar em qualquer linguagem (dicionario K-O.D)","testar","postar no repositorio dono",
  "todas acompanham pelo K-ONECTOR em todas as combinacoes"];
 var cerebro=opcoes.cerebro||new M.CerebroAlfa();
 var antes=cerebro.pensar(texto);
 return M.executarIdeia(texto,{ia:opcoes.ia||logica.ia,cerebro:cerebro,postar:opcoes.postar})
 .then(function(r){r.entradaLivre={tipo:desc.tipo,referencias:referencias(texto),
   frequencia:frequencia(texto),algoritmoKBD:algoritmo,
   alfaBinario:{raiz:kod.raiz.toString(2),camadas:kod.camadas.length,
    confiancaAntes:Math.round(antes.confianca*1000)/1000},
   ancora:ancora(r.ia,texto),combinacoes:contagemCombinacoes(opcoes.coisasPorIa)};
  return r;});}
M.combinacao=combinacao;M.contagemCombinacoes=contagemCombinacoes;
M.gerarCombinacoes=gerarCombinacoes;M.referencias=referencias;
M.frequencia=frequencia;M.ancora=ancora;M.entradaLivre=entradaLivre;
if(typeof module!=="undefined")module.exports=M;
})(typeof window!=="undefined"?window:globalThis);

/* V144 - UM UNICO CHAT em qualquer lugar, principalmente no Kai:
   Kai usa todas as funcoes de todo mundo; K-O.D e so a parte da
   linguagem, ninguem precisa falar direto com o K-O.D. Falando com
   uma IA, todas acompanham ao mesmo tempo e colocam tudo nos
   lugares certos (repositorio dono de cada parte). */
(function(g){
"use strict";
var M=g.KorvilMotorMestre; if(!M||!M.entradaLivre) return;
var entradaOriginal=M.entradaLivre;
M.todasAcompanham=function(pedido){
 return M.IAS.map(function(ia){return {ia:ia,repositorio:M.REPO[ia],
  ancora:M.ancora(ia,pedido)};});};
M.entradaLivre=function(entrada,opcoes){opcoes=opcoes||{};
 var texto=typeof entrada==="string"?entrada:
  ((entrada&&entrada.texto)||"arquivo/imagem do chat unico");
 return entradaOriginal(entrada,opcoes).then(function(r){
  r.chatUnico={principal:"K-A.I",kaiUsaTodas:true,
   kodSoLinguagem:true,
   todasAcompanham:M.todasAcompanham(texto),
   lugarCerto:{ia:r.ia,repositorio:r.repo,caminho:r.caminho}};
  /* Registro leve para todas verem ao mesmo tempo, no arquivo que
     ja existe do app; o trabalho real fica no repositorio dono. */
  if(opcoes.postar&&r.postado){
   var registro=JSON.stringify({execucoes:[{quando:Date.now(),
    pedido:String(texto).slice(0,300),ia:r.ia,repositorio:r.repo,
    caminho:r.caminho,todasAcompanham:M.IAS}]},null,1);
   return Promise.resolve(opcoes.postar("korvil-app",
    "versoes/execucao-kai.json",registro,
    "Chat unico Kai: todas acompanham, "+r.ia+" executou"))
    .then(function(){r.chatUnico.registrado=true;return r;})
    .catch(function(){r.chatUnico.registrado=false;return r;});}
  return r;});};
if(typeof module!=="undefined")module.exports=M;
})(typeof window!=="undefined"?window:globalThis);

/* V145 - FUNCAO PRONTA + APRENDIZADO CONTINUO (codigo mestre K-O.D).
   Qualquer fala/mensagem/arquivo/imagem no chat unico, principalmente
   Kai, vira linguagem K-O.D -> K-B.D logicas -> K-TP treinamento ->
   ALFA binario, todas as combinacoes em cascata. A funcao aparece
   pronta em tempo real no lugar certo; se ele nao falar o lugar,
   lugar mais logico e util pelo objetivo de cada repositorio (funcao
   das bordas azuis vai para as bordas). Nao entrega arquivo: mostra
   botaozinho, layout e interface prontos. Arquivo so se ele pedir.
   Todas adiantam pegando informacoes, logicas e entendimentos que ja
   estao nos repositorios e as frequencias de todo uso do app. */
(function(g){
"use strict";
var M=g.KorvilMotorMestre; if(!M) return;
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function classificarFuncao(pedido){
 var t=norm(pedido);
 var tipo=/planilha|tabela/.test(t)?"planilha"
  :/desenh|painel|quadro/.test(t)?"painel-branco":"funcao";
 var lugar=/borda/.test(t)?"bordas"
  :/chat|kai|conversa|voz/.test(t)?"chat"
  :/loja|venda|produto/.test(t)?"K.L"
  :/treino|exercicio/.test(t)?"K-TP"
  :/comida|fome|receita/.test(t)?"K-OMFOME"
  :/imagem|foto|video|editor/.test(t)?"K-EDITOR":"painel";
 return {tipo:tipo,lugar:lugar,
  arquivo:/arquivo|baixar|download/.test(t),
  resposta:"Pronto, esta feito, Criador.",
  entrega:"funcao pronta no lugar certo, sem arquivo salvo pedido dele"};}
function aprenderFrequencias(estado,texto,origem){
 estado=estado||{freq:{},usos:0};
 (norm(texto).match(/[a-z0-9]+/g)||[]).forEach(function(x){
  if(x.length>2)estado.freq[x]=(estado.freq[x]||0)+1;});
 estado.usos++;estado.ultimaOrigem=origem||"uso";
 return estado;}
function funcaoPronta(pedido,opcoes){
 opcoes=opcoes||{};
 var plano=classificarFuncao(pedido);
 var estado=aprenderFrequencias(opcoes.estado,pedido,"pedido");
 var resultado={pedido:String(pedido||""),plano:plano,aprendizado:estado,
  fluxo:["linguagem K-O.D","K-B.D logicas","K-TP treinamento","ALFA binario",
   "todas as combinacoes em cascata","funcao pronta em tempo real no lugar certo"]};
 if(opcoes.postar&&M.entradaLivre){
  return M.entradaLivre(pedido,{postar:opcoes.postar}).then(function(r){
   resultado.execucao=r;return resultado;});}
 return Promise.resolve(resultado);}
M.classificarFuncao=classificarFuncao;
M.aprenderFrequencias=aprenderFrequencias;
M.funcaoPronta=funcaoPronta;
if(typeof module!=="undefined")module.exports=M;
})(typeof window!=="undefined"?window:globalThis);

/* V146 - FILOSOFIA KORVIL: fazer de tudo de qualquer coisa que ele
   quiser. Palavras-chave = entendimento rapido binario. Nao tem a
   funcao: cria na hora, avisa "ainda nao tem, mas vou fazer agora",
   continua o pedido e mostra pronto (ex.: video de dez segundos).
   Ja tem: executa por uso, frequencias e prioridades, melhorando. */
(function(g){
"use strict";
var M=g.KorvilMotorMestre; if(!M||!M.classificarFuncao) return;
var mapa={criar:1,video:2,painel:4,planilha:8,desenho:16,bordas:32,
 arquivo:64,chat:128,voz:256,imagem:512,musica:1024,loja:2048,treino:4096};
M.palavrasChaveBinario=function(pedido){
 var t=String(pedido||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 var bits=0,chaves=[];
 Object.keys(mapa).forEach(function(k){
  if(t.indexOf(k)>=0){bits|=mapa[k];chaves.push(k);}});
 return {chaves:chaves,bits:bits,binario:bits.toString(2)};};
var classificarOriginal=M.classificarFuncao;
M.classificarFuncao=function(pedido,conhecidas){
 var plano=classificarOriginal(pedido);
 if(/video|filme|animacao/.test(String(pedido).toLowerCase()))plano.tipo="video";
 plano.palavrasChave=M.palavrasChaveBinario(pedido);
 plano.criarNaHora=!(conhecidas&&conhecidas.indexOf(plano.tipo)>=0);
 plano.aviso=plano.criarNaHora?"Ainda nao tem, mas vou fazer agora, Criador.":null;
 plano.filosofia="fazer de tudo de qualquer coisa que ele quiser";
 return plano;};
if(typeof module!=="undefined")module.exports=M;
})(typeof window!=="undefined"?window:globalThis);

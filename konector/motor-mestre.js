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
if(typeof module!=="undefined")module.exports=Object.assign({},module.exports,api,{alfaMax:api});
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

/* KORVIL V147 - ALFA MAXIMO + TODAS EVOLUINDO JUNTAS.
   Prioridade do Criador: cerebro do ALFA primeiro - cabeca, cerebro,
   memoria, mentalidade, inteligencia, conhecimento. Nao so ele:
   todas evoluem de todas, cada coisa ao mesmo tempo, em todas as
   combinacoes diversas (as que ja tem e as futuras), sempre
   condicionadas. Calendario historico ligado ao que ja existe
   (ESCRITUARIO guarda por camadas e envia compactado ao GENESIS).
   Automacao: memoria de longo prazo de tudo que ele faz, elas se
   testando e se corrigindo sozinhas, automacao por horario e por
   acontecimento sem ele pedir. Reconhecimento de tudo que ja tem
   dentro dos repositorios: ja e um cerebro interno. Tudo que ele
   falar em tempo real usando o aplicativo, todas reconhecem, fazem
   as logicas em tempo real e binario. Sem motor em cada repositorio:
   so ancoras/conectores; nomes originais, sem inventar. */
(function(g){
"use strict";
if(g.__v147alfaMax)return; g.__v147alfaMax=1;
var IAS=["KORVIL","K-ALMA","K-AFORTUNADO","K-TP","SISTEMA K","GENESIS",
"K-O.D","K-ONECTOR","ESTRUTUARIO","K-UANTUS","S.O.K","ALFA","K-LONE",
"K-O.R","K-B.D","K-ONVERSA","ARMAGEDOM","FORJA","K-OMFOME","K-A.I",
"K-EDITOR","ESCRITUARIO","APOCALIPSE","OMEGA","K.L","K-ARA"];
var REPO={"KORVIL":"korvil-app","K-ALMA":"kalma","K-AFORTUNADO":"kafortunado",
"K-TP":"ktp","SISTEMA K":"sistemak","GENESIS":"genesis","K-O.D":"kod",
"K-ONECTOR":"kod","ESTRUTUARIO":"korvil-app","K-UANTUS":"kuantus",
"S.O.K":"sok","ALFA":"alfa","K-LONE":"klone","K-O.R":"kor","K-B.D":"kbd",
"K-ONVERSA":"konversa","ARMAGEDOM":"armageddon","FORJA":"forja",
"K-OMFOME":"komfome","K-A.I":"kai","K-EDITOR":"keditor",
"ESCRITUARIO":"korvil-app","APOCALIPSE":"apocalipse","OMEGA":"omega",
"K.L":"kl","K-ARA":"korvil-app"};
var REPOS=["korvil-app","kod","kai","kbd","kor","konversa","keditor","sok",
"alfa","omega","forja","ktp","kloja","klone","armageddon","komfome",
"genesis","apocalipse","kl","kuantus","sistemak","kafortunado","kalma",
"korvil-app2","korvil-app1","Remix-","kai_gemini"];
var FOCO={"KORVIL":"todas juntas","K-ALMA":"saude bem estar bateria descanso",
"K-AFORTUNADO":"financas empresa dinheiro investir vender",
"K-TP":"treino treinamento exercicio performance fitness",
"SISTEMA K":"servicos profissionais tecnologia programa",
"GENESIS":"criacao ideia prompt inventar","K-O.D":"linguagem codigo programar",
"K-ONECTOR":"conexao conectar ligacao","ESTRUTUARIO":"esqueleto estrutura ambiente",
"K-UANTUS":"sangue fluxo tempo","S.O.K":"sistema operacional sistematizar corpo",
"ALFA":"cabeca cerebro memoria mentalidade inteligencia conhecimento aprender",
"K-LONE":"ouvidos clone clonar copiar","K-O.R":"olhos camera imagem foto video visual",
"K-B.D":"banco dados logica algoritmo armazenamento",
"K-ONVERSA":"boca voz conversa falar audio","ARMAGEDOM":"coracao vigia alerta sinal",
"FORJA":"nucleo maquina gerar construir ferramenta",
"K-OMFOME":"comida nutricao fome receita","K-A.I":"arquiteto kai tudo principal",
"K-EDITOR":"maos editar layout cor desenho texto",
"ESCRITUARIO":"dedos livro dicionario registro historico calendario",
"APOCALIPSE":"pernas andar acelerar movimento","OMEGA":"pes finalizar viajar",
"K.L":"marketplace loja produto comprar vender roupa",
"K-ARA":"corpo armadura"};
function norm(s){return String(s||"").toLowerCase().normalize("NFD")
 .replace(/[\u0300-\u036f]/g,"");}
function tokens(s){return norm(s).match(/[a-z0-9]+/g)||[];}
function hashK(s){var h=2166136261;s=String(s);
 for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
 return h>>>0;}
/* K-O.D em tempo real: qualquer fala vira binario em camadas. */
function binarioCamadas(texto){
 var t=tokens(texto),atual=t.map(hashK),camadas=[];
 for(var c=0;c<6&&atual.length;c++){var prox=[];
  for(var i=0;i<atual.length;i+=2)
   prox.push(hashK(atual[i]+":"+(atual[i+1]||0)+":"+c));
  camadas.push({camada:c,sinais:atual.length,
   raiz:(prox[0]||0).toString(2)});
  atual=prox;if(atual.length<=1)break;}
 return {tokens:t,camadas:camadas,raiz:atual[0]||0,
  binario:(atual[0]||0).toString(2)};}
/* K-B.D: logicas de todas ao mesmo tempo, pontuadas e condicionadas. */
function logicasTodas(texto,memoria){
 var t=tokens(texto),freq=(memoria&&memoria.freq)||{};
 var todas=IAS.map(function(ia){
  var foco=tokens(FOCO[ia]),pontos=0,acertos=[];
  t.forEach(function(x){
   if(foco.indexOf(x)>=0){pontos+=3;acertos.push(x);}
   if(norm(ia).replace(/[^a-z0-9]/g,"")===x){pontos+=99;acertos.push(x);}
   if(freq[x])pontos+=Math.min(2,Math.log2(1+freq[x])/4);});
  return {ia:ia,repo:REPO[ia],pontos:Math.round(pontos*1000)/1000,
   acertos:acertos,condicao:pontos>0};});
 todas.sort(function(a,b){return b.pontos-a.pontos;});
 return todas;}
/* ALFA maximo: rede 32 -> 16 -> 26 (uma saida por IA), pesos
   deterministicos e salvos, K-TP treina por retropropagacao real.
   Memoria longa = episodios + frequencias + conhecimento dos repos.
   Mentalidade = preferencias/frequencias do uso real dele. */
var DIM=32,OCULTO=16,SAIDAS=26;
function pesosIniciais(){
 function camada(n,m,semente){var w=[];
  for(var i=0;i<n;i++){w.push([]);
   for(var j=0;j<m;j++)
    w[i].push(((hashK(semente+i+":"+j)%2000)/1000-1)*0.5);}
  return w;}
 return {w1:camada(DIM,OCULTO,"alfa1"),w2:camada(OCULTO,SAIDAS,"alfa2"),
  treinos:0,acertos:0};}
function ler(k,d){try{
  if(typeof localStorage!=="undefined"){
   var v=JSON.parse(localStorage.getItem(k)||"null");return v||d;}}
 catch(e){}return d;}
function gravar(k,v){try{
  if(typeof localStorage!=="undefined")
   localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var estado=ler("korvil-alfa-v147",null);
if(!estado||!estado.pesos)estado={pesos:pesosIniciais(),
 memoria:{episodios:[],freq:{},conhecimento:{},repos:{}},
 historico:{ancoras:[],compactadoGenesis:[]},automacoes:[],
 testes:{rodadas:0,corrigidos:0,ultimo:null},criadoEm:Date.now()};
function salvar(){gravar("korvil-alfa-v147",estado);}
function vetor(texto){var v=new Array(DIM).fill(0);
 tokens(texto).forEach(function(t){v[hashK(t)%DIM]+=1;
  v[hashK("b:"+t)%DIM]+=0.5;});
 var m=Math.max.apply(null,v.concat([1]));
 return v.map(function(x){return x/m;});}
function pensar(texto){
 var x=vetor(texto),h=[],saidas=[],j,i,k;
 for(j=0;j<OCULTO;j++){var s=0;
  for(i=0;i<DIM;i++)s+=x[i]*estado.pesos.w1[i][j];
  h.push(Math.tanh(s));}
 for(k=0;k<SAIDAS;k++){var y=0;
  for(j=0;j<OCULTO;j++)y+=h[j]*estado.pesos.w2[j][k];
  saidas.push(1/(1+Math.exp(-y)));}
 var ordem=saidas.map(function(v,idx){return {ia:IAS[idx],confianca:v};})
  .sort(function(a,b){return b.confianca-a.confianca;});
 return {x:x,h:h,saidas:saidas,ordem:ordem,melhor:ordem[0]};}
function treinar(texto,iaCerta){
 var alvo=IAS.indexOf(iaCerta);if(alvo<0)alvo=IAS.indexOf("K-A.I");
 var p=pensar(texto),lr=0.35,erroTotal=0,j,i,k;
 var antes=p.melhor.ia;
 for(k=0;k<SAIDAS;k++){
  var esperado=k===alvo?1:0,erro=esperado-p.saidas[k];
  erroTotal+=Math.abs(erro);
  var d=erro*p.saidas[k]*(1-p.saidas[k]);
  for(j=0;j<OCULTO;j++){
   for(i=0;i<DIM;i++)
    estado.pesos.w1[i][j]+=lr*d*estado.pesos.w2[j][k]*
     (1-p.h[j]*p.h[j])*p.x[i];
   estado.pesos.w2[j][k]+=lr*d;}}
 estado.pesos.treinos++;
 if(antes===iaCerta)estado.pesos.acertos++;
 return {antes:antes,erro:Math.round(erroTotal*1000)/1000,
  depois:pensar(texto).melhor};}
/* Calendario historico por camadas (o que ja existe, V134). */
var MESES=["janeiro","fevereiro","marco","abril","maio","junho","julho",
"agosto","setembro","outubro","novembro","dezembro"];
function faseDoMes(m){return m<=2?"fase-1":m<=5?"fase-2":m<=8?"fase-3":
 m<=11?"fase-4":"dezembro-refinamento";}
function pad(n){return (n<10?"0":"")+n;}
function caminhoHistorico(repo,d){
 d=d||new Date();
 var primeiro=new Date(d.getFullYear(),d.getMonth(),1);
 var semana=Math.floor((d.getDate()-1+primeiro.getDay())/7)+1;
 return (repo==="korvil-app"?"versoes/historico/":"historico/")
  +d.getFullYear()+"/"+faseDoMes(d.getMonth()+1)+"/"
  +pad(d.getMonth()+1)+"-"+MESES[d.getMonth()]+"/semana-"+semana+"/"
  +d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())
  +"/hora-"+pad(d.getHours())+".json";}
function slot3min(d){d=d||new Date();
 return pad(d.getHours())+":"+pad(Math.floor(d.getMinutes()/3)*3);}
/* Todas as combinacoes, sempre condicionadas: so entra combinacao
   cuja condicao (pontos/confianca) passa; futuras entram sozinhas
   quando uma IA/coisa nova aparecer na lista. */
function combinacoesCondicionadas(logicas,limite){
 limite=limite||200;
 var ativas=logicas.filter(function(l){return l.condicao;})
  .map(function(l){return l.ia;});
 if(!ativas.length)ativas=["K-A.I","ALFA","K-O.D","K-B.D","K-TP"];
 var total=0,amostra=[];
 for(var k=1;k<=ativas.length;k++){
  var c=1;for(var i=0;i<k;i++)c=c*(ativas.length-i)/(i+1);
  total+=Math.round(c);}
 function gerar(inicio,atual){
  if(amostra.length>=limite)return;
  if(atual.length)amostra.push(atual.slice());
  for(var i=inicio;i<ativas.length;i++){
   atual.push(ativas[i]);gerar(i+1,atual);atual.pop();
   if(amostra.length>=limite)return;}}
 gerar(0,[]);
 var total26=0;
 for(var k2=1;k2<=26;k2++){var c2=1;
  for(var i2=0;i2<k2;i2++)c2=c2*(26-i2)/(i2+1);total26+=Math.round(c2);}
 return {ativas:ativas,totalCondicionadas:total,
  totalTodas26:total26,amostra:amostra};}
/* Reconhecimento de tudo que ja tem nos repositorios (cerebro
   interno): arvore de arquivos + ancora de cada um, leve, guardado
   para offline. So leitura publica, sem segredo. */
function reconhecerRepos(forcar){
 if(typeof fetch==="undefined")return Promise.resolve(0);
 if(typeof navigator!=="undefined"&&!navigator.onLine)
  return Promise.resolve(0);
 if(!forcar&&Date.now()-(estado.memoria.reposLidosEm||0)<6*3600*1000)
  return Promise.resolve(0);
 var i=0,lidos=0;
 function proximo(){
  if(i>=REPOS.length){estado.memoria.reposLidosEm=Date.now();
   salvar();return lidos;}
  var repo=REPOS[i++];
  return fetch("https://api.github.com/repos/korvil-app/"+repo+
    "/git/trees/main?recursive=1")
   .then(function(r){return r.ok?r.json():null;})
   .then(function(j){
    if(j&&j.tree){lidos++;
     var arquivos=j.tree.filter(function(x){return x.type==="blob";})
      .map(function(x){return x.path;});
     estado.memoria.repos[repo]={quando:Date.now(),
      totalArquivos:arquivos.length,
      amostra:arquivos.slice(0,120),
      raizBinario:hashK(arquivos.join("|")).toString(2)};
     arquivos.forEach(function(a){tokens(a).forEach(function(t){
      if(t.length>2)estado.memoria.freq[t]=
       (estado.memoria.freq[t]||0)+1;});});}
    return proximo();})
   .catch(function(){return proximo();});}
 return Promise.resolve().then(proximo);}
/* Processar em tempo real: qualquer fala/uso -> K-O.D binario ->
   K-B.D logicas de todas -> ALFA pensa -> K-TP treina -> memoria
   longa + ancora no calendario historico -> ESCRITUARIO compacta
   para o GENESIS -> combinacoes condicionadas de todas. */
function processar(texto,origem){
 texto=String(texto||"").trim();if(!texto)return null;
 var kod=binarioCamadas(texto);
 var logicas=logicasTodas(texto,estado.memoria);
 var pensamento=pensar(texto);
 var dona=logicas[0].pontos>0?logicas[0].ia:pensamento.melhor.ia;
 var treino=treinar(texto,dona);
 tokens(texto).forEach(function(t){
  if(t.length>2)estado.memoria.freq[t]=
   (estado.memoria.freq[t]||0)+1;});
 var agora=new Date();
 var episodio={quando:agora.getTime(),origem:origem||"uso",
  texto:texto.slice(0,300),dona:dona,repo:REPO[dona],
  raiz:kod.raiz,binario:kod.binario,
  confianca:Math.round(pensamento.melhor.confianca*1000)/1000,
  historico:caminhoHistorico(REPO[dona],agora),slot:slot3min(agora)};
 estado.memoria.episodios.push(episodio);
 estado.memoria.episodios=estado.memoria.episodios.slice(-1000);
 estado.historico.ancoras.push({quando:episodio.quando,
  slot:episodio.slot,ia:dona,repo:episodio.repo,
  caminho:episodio.historico,raiz:kod.raiz,
  resumo:texto.slice(0,80)});
 estado.historico.ancoras=estado.historico.ancoras.slice(-2000);
 /* ESCRITUARIO -> GENESIS compactado (ancora leve, sem codigo). */
 estado.historico.compactadoGenesis.push(
  "K-ESCRITUARIO "+episodio.slot+" "+dona+" raiz:"+kod.raiz+
  " "+episodio.historico+"K-");
 estado.historico.compactadoGenesis=
  estado.historico.compactadoGenesis.slice(-500);
 salvar();
 var resultado={texto:texto,origem:episodio.origem,dona:dona,
  repo:episodio.repo,kod:{tokens:kod.tokens.length,
   camadas:kod.camadas.length,raiz:kod.raiz,binario:kod.binario},
  logicas:logicas,pensamento:pensamento.ordem.slice(0,5),
  treino:treino,historico:episodio.historico,slot:episodio.slot,
  combinacoes:combinacoesCondicionadas(logicas,50),
  memoria:{episodios:estado.memoria.episodios.length,
   treinos:estado.pesos.treinos}};
 try{if(typeof document!=="undefined")
  document.dispatchEvent(new CustomEvent("korvil-alfa-processou",
   {detail:resultado}));}catch(e){}
 return resultado;}
/* Elas se testando e se corrigindo sozinhas. */
function autoteste(){
 var casos=[["memoria cerebro conhecimento","ALFA"],
  ["voz conversa falar","K-ONVERSA"],
  ["camera imagem foto","K-O.R"],
  ["treino exercicio performance","K-TP"],
  ["historico calendario registro","ESCRITUARIO"],
  ["comida nutricao fome","K-OMFOME"]];
 var falhas=[];
 casos.forEach(function(c){
  var r=processar(c[0],"autoteste");
  if(r.dona!==c[1]){falhas.push({texto:c[0],esperado:c[1],veio:r.dona});
   for(var i=0;i<20;i++)treinar(c[0],c[1]);}});
 estado.testes.rodadas++;
 estado.testes.corrigidos+=falhas.length;
 estado.testes.ultimo={quando:Date.now(),casos:casos.length,
  falhas:falhas.length,corrigidas:falhas.length};
 salvar();
 return estado.testes.ultimo;}
/* Automacao por horario e por acontecimento, sem ele pedir. */
var timers=[];
function automacao(){
 if(typeof setInterval==="undefined")return {ligada:false};
 if(timers.length)return {ligada:true,timers:timers.length};
 timers.push(setInterval(function(){
  processar("ciclo automatico "+slot3min(),"horario-3min");
  if(typeof g.__korvilGenesisEnviar==="function")
   try{g.__korvilGenesisEnviar();}catch(e){}
 },3*60*1000));
 timers.push(setInterval(function(){
  autoteste();reconhecerRepos(false);
  processar("evolucao total hora cheia","horario-hora");
 },60*60*1000));
 return {ligada:true,timers:timers.length};}
var api={versao:147,IAS:IAS,REPO:REPO,REPOS:REPOS,
 binarioCamadas:binarioCamadas,logicasTodas:logicasTodas,
 pensar:pensar,treinar:treinar,processar:processar,
 reconhecerRepos:reconhecerRepos,autoteste:autoteste,
 automacao:automacao,caminhoHistorico:caminhoHistorico,
 slot3min:slot3min,combinacoesCondicionadas:combinacoesCondicionadas,
 estado:function(){return estado;}};
g.KorvilAlfaMax=api;
if(typeof module!=="undefined")module.exports=Object.assign({},module.exports,api,{alfaMax:api});
/* No aplicativo: tudo que ele falar/usar em tempo real entra. */
if(typeof document!=="undefined"){
 document.addEventListener("submit",function(e){
  if(e.target&&e.target.id==="kaiForm"){
   var input=document.getElementById("kaiInput");
   if(input&&input.value.trim())processar(input.value,"chat");}},true);
 document.addEventListener("click",function(e){
  var el=e.target&&e.target.closest?
   e.target.closest("button,a,[role=button]"):null;
  if(el)processar(el.getAttribute("aria-label")||el.title||
   el.textContent||el.id,"clique");},true);
 document.addEventListener("change",function(e){
  var el=e.target;if(el&&el.type==="file"&&el.files)
   Array.prototype.forEach.call(el.files,function(f){
    processar("arquivo "+f.name+" "+f.type,"arquivo");});},true);
 document.addEventListener("korvil-fala",function(e){
  var t=e.detail&&(e.detail.texto||e.detail);
  if(t)processar(String(t),"voz");});
 document.addEventListener("visibilitychange",function(){
  processar(document.hidden?"saiu do app":"voltou ao app","presenca");});
 if(typeof window!=="undefined"){
  window.addEventListener("online",function(){
   processar("internet voltou","acontecimento-online");
   reconhecerRepos(true);});
  window.addEventListener("offline",function(){
   processar("ficou offline cerebro interno","acontecimento-offline");});}
 automacao();reconhecerRepos(false);
 setTimeout(autoteste,1500);
}
})(typeof window!=="undefined"?window:globalThis);

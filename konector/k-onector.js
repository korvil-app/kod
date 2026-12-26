// V132: envio por repositorio proprio + acompanhamento de todas pelo K-ONECTOR, loop comeco->final->comeco, sem duplicar.
// K-ONECTOR — sistema mestre, pasta konector do repositorio kod.
// K- e a celula/chave do KOD (linguagem universal do CoreView): abre e
// fecha, mostra a logo do KOD. Dentro da chave pode ir qualquer coisa:
// texto, foto, video, arquivo, musica, numeros, chaves, descricao, prompt.
// Exemplo do dono:
//   K-K-ONECTOR quero q vc conect com todos os repositorios, reconheca
//   automaticamente todas as coisas q forem adicionando o tempo todo K-
// Camadas multiplas, jogando uma coisa para outra, sem criar muitos
// arquivos: conectores mestres > conexoes > pontes mestres > pontes >
// ancoras mestres > ancoras. Combinacao e gerada na hora pela formula,
// nunca um arquivo por combinacao. Cada repositorio so tem a ancora na
// raiz (connector.kod) ou so o nome na lista deste mestre.
// Ciclo: conteudo da chave vira algoritmo -> K-B.D monta as logicas ->
// K-TP treina -> ALFA (cerebro) aprende/evolui compactando em numero/
// binario -> volta para todos ao mesmo tempo. Repositorio novo entra
// sozinho na lista viva, sem ele fazer manualmente.
// Reaproveita o que ja existe separado: konector.js, camadas.js,
// registro.json, ancora/, ponte/, conexao/, combinacoes/, ordens/,
// linguagem/mestres.js, genes/ e prompt-mestre.md (repo principal).
// SEM TOKEN COLADO (ordem do dono): conexao do GitHub App
// korvil-genesis puxada para dentro do codigo (korvil-genesis.js),
// token de instalacao nasce sozinho por dentro, chave so no cofre. Leitura
// publica + fila pronta somada no aparelho. Honesto: escrever
// direto no GitHub sem nenhuma credencial nao existe; a fila
// sai sozinha quando houver caminho autorizado de escrita.
// Separado sem misturar: voz/comunicacao/interacao = konversa;
// video/imagem/foto/monitores = kor; cabeca/cerebro/memoria/
// mentalidade/inteligencia/conhecimento = alfa; e assim por
// diante, cada um com as proprias coisas, so linkados.
// Executou/funcionou -> volta para o Genesis, loop infinito
// automatico voluntario, camadas, sem sequencia de ordem,
// tudo ao mesmo tempo com logicas. Prompt mestre em texto:
// perdeu algo, manda o texto de novo que se recria.
// fluxo.js: reconhece automaticamente tudo que for adicionado de
// novo (configuracao, codigo, qualquer coisa), ja conectado com
// todas, todas acompanhando; loop comeco->final->comeco sem pular,
// todos ao mesmo tempo em diversas combinacoes; coisa nova criada
// e jogada no repositorio entra no fluxo e segue evoluindo.
// Internamente tudo funciona em todos os repositorios;
// externamente no CoreView o dono escolhe o que mostra.
// korvil-genesis = chave/ancora/conector universal combinado dentro
// das configuracoes deste mestre: usado para todas as coisas
// possiveis nas configuracoes de todos os repositorios (conteudo,
// git, branches, issues, pulls, actions, pages, hooks, regras,
// ambientes, seguranca, busca), logica KOD + metodo do conector,
// ativado com o token/chave dele nascido por dentro, sem varios
// arquivos em varios lugares e sem pedir permissao toda hora:
// precisou de conexao, posta direto com essa permissao ja dada.
"use strict";
const CAMADAS = ["conectores-mestres","conexoes","pontes-mestres","pontes","ancoras-mestres","ancoras"];
const REPOSITORIOS = ["korvil-app","korvil-app1","korvil-app2","genesis","alfa","armageddon","sok","kor","klone","konversa","kod","kbd","komfome","kai","kai_gemini","keditor","apocalipse","omega","forja","ktp","kloja","kl","kafortunado","kalma","kuantus","sistemak","Remix-"]; // todos os 27 da conta; novo entra sozinho pela listaViva/instalacao
// Ordem do menu lateral do index, do Genesis para baixo
// (KORVIL no topo com os 4 setores nao conta nesta parte).
const ORDEM_GENESIS = ["GENESIS","K-O.D","K-ONECTOR","ESTRUTUARIO","K-UANTUS","S.O.K","ALFA","K-LONE","K-O.R","K-B.D","K-ONVERSA","ARMAGEDOM","FORJA","K-OMFOME","K-A.I","K-EDITOR","ESCRITUARIO","APOCALIPSE","OMEGA","K.L","K-ARA"];
const FUNCOES = {konversa:"voz comunicacao interacao",kor:"video imagem foto monitores cameras",alfa:"cabeca cerebro memoria mentalidade inteligencia conhecimento",kbd:"logicas algoritmos dados codigo",kod:"linguagem universal CoreView",kai:"pensamento prompts delega",keditor:"edita imagem video",sok:"sistema operacional orquestra",omega:"executa conclui",forja:"gera constroi",ktp:"treino",kloja:"so vende",klone:"ouvidos recria publico"};
function promptMestre(volta,motivo){ return "K-K-ONECTOR volta "+(volta||1)+" ("+(motivo||"ciclo")+"): ideias/prompts do Genesis passam na ordem "+ORDEM_GENESIS.join(" > ")+"; cada um separado com as proprias coisas, so linkados; offline roda em todo lugar instalado criando a logica das tarefas pedidas; online soma tudo com o que ja esta nos repositorios, maximo coerente com os pedidos, sem token; executou, volta para o Genesis, loop infinito. K-"; }
function somarFilas(local,remoto){ const soma=[...new Set([...(local||[]),...(remoto||[])].map(String))]; return soma.slice(-200); }
function quantidades(n){ n=Math.max(0,Math.floor(Number(n)||0)); const q={}; let a=n;
  for(const c of CAMADAS){ q[c]=a; a=a*n; } return q; }
function abrirChave(texto){ const t=String(texto||"").trim();
  const m=t.match(/^K-\s*(?:K-ONECTOR|KONECTOR)?\s*([\s\S]*?)\s*K-$/i);
  return m ? {ok:true, conteudo:m[1].trim()} : {ok:false, conteudo:t}; }
function compactar(conteudo){ // ALFA: conteudo -> numero/binario estavel
  let h=0; const s=typeof conteudo==="string"?conteudo:JSON.stringify(conteudo);
  for(let i=0;i<s.length;i++) h=((h<<5)-h+s.charCodeAt(i))>>>0;
  return {numero:h, binario:h.toString(2)}; }
function ciclo(conteudo, nomes){ const lista=[...new Set(nomes||REPOSITORIOS)].sort();
  const c=compactar(conteudo);
  return { nome:"K-ONECTOR", semToken:true, korvilGenesis:KORVIL_GENESIS, configuracoesGenesis:configuracoesGenesis(), ordemGenesis:ORDEM_GENESIS, funcoes:FUNCOES, promptMestre:promptMestre(1,"ciclo"), camadas:CAMADAS, quantidades:quantidades(lista.length),
    repositorios:lista,
    fluxo:["K-B.D monta as logicas","K-TP treina","ALFA aprende/evolui compactando","volta para todos ao mesmo tempo"],
    compactado:c, ancora:function(repo){ return "K-K-ONECTOR "+repo+" K-"; } }; }
function reconhecerNovos(antes,depois){ const a=new Set(antes||[]),d=new Set(depois||[]);
  return {novos:[...d].filter(x=>!a.has(x)).sort(), total:d.size,
    quantidades:quantidades(d.size)}; } // sumido e marcado, nunca apagado
async function listaViva(fetchFn, contas){ const nomes=[];
  for(const conta of contas||["korvil-app"]){
    const r=await fetchFn("https://api.github.com/users/"+conta+"/repos?per_page=100&type=owner",
      {headers:{"User-Agent":"K-ONECTOR",Accept:"application/vnd.github+json"}});
    if(!r.ok) throw new Error(conta+" -> HTTP "+r.status);
    for(const repo of await r.json()) nomes.push(repo.name); }
  return [...new Set(nomes)].sort(); } // repo novo entra sozinho
const KORVIL_GENESIS={nome:"korvil-genesis",slug:"korvil-genesis",
  url:"https://github.com/settings/apps/korvil-genesis",dono:"korvil-app",
  intervaloMs:3*60*1000,imediatoAoConectar:true,paralelo:true,
  envioSoGithub:true,apisSoParaEvoluir:true,agruparPorRepositorio:true,
  avisoKaiHoraInteira:true,arquivos:["prompt-mestre-cascata.js","nomes.js","reconhecimento.js","agendamento.js","bola-de-neve.js","fluxo.js","korvil-genesis.js","k-onector.kod"],
  papel:"chave ancora conector universal",cliente:"korvil-genesis.js:criarClienteGenesis",
  descobertaAutomatica:"korvil-genesis.js:descobrirRepositorios",
  configuracoesDeTodos:"korvil-genesis.js:configuracoesDeTodos",
  postarDiretoSemPedirPermissaoDeNovo:true,
  areas:["repositorio","conteudo","git","branches-tags","issues","pull-requests","actions","pages","hooks","acesso","ambientes-deploy","regras","seguranca","busca"]};
function configuracoesGenesis(repo){ const lista=repo?[repo]:REPOSITORIOS;
  return lista.map(r=>({repositorio:r,ancora:ancoraGenesis(r),
    areas:KORVIL_GENESIS.areas,cliente:KORVIL_GENESIS.cliente})); }
function ancoraGenesis(repo){ return "K-K-ONECTOR korvil-genesis korvil-app/"+repo+" K-"; }
// V142: ligar sem arquivo novo. A chave K- ... K- (linguagem K do
// K-O.D, do comeco ao final) ativa os conectores do K-ONECTOR em
// todos os repositorios de cada um, em cascata: codigo mestre ->
// codigos -> subcodigos. So a ancora que ja existe (connector.kod)
// em cada repositorio; postar e injetado (korvil-genesis do cofre
// no aparelho). Sem postar, devolve o plano de ativacao completo.
async function ativarConectores(chaveTexto, opcoes){
  opcoes=opcoes||{};
  const chave=abrirChave(chaveTexto||"K-K-ONECTOR conectores ativos em todos os repositorios K-");
  const repos=[...new Set(opcoes.repositorios||REPOSITORIOS)];
  const conteudo="K-K-ONECTOR "+chave.conteudo+" K-\n";
  const ativacao=repos.map(repo=>({repositorio:repo,ancora:ancoraGenesis(repo),
    arquivo:"connector.kod",camadas:CAMADAS,ativo:true}));
  if(!opcoes.postar) return {chave:chave.conteudo,repositorios:repos.length,
    ativacao:ativacao,arquivosNovos:0};
  const resultados=await Promise.allSettled(repos.map(repo=>
    opcoes.postar(repo,"connector.kod",conteudo,
      "K-ONECTOR: conectores ativos (chave K- K-)")));
  return {chave:chave.conteudo,repositorios:repos.length,
    ativos:resultados.filter(r=>r.status==="fulfilled").length,
    ativacao:ativacao,arquivosNovos:0};
}
if(typeof module!=="undefined") module.exports=
  {CAMADAS,REPOSITORIOS,ORDEM_GENESIS,FUNCOES,KORVIL_GENESIS,ancoraGenesis,configuracoesGenesis,promptMestre,somarFilas,quantidades,abrirChave,compactar,ciclo,reconhecerNovos,listaViva,ativarConectores};

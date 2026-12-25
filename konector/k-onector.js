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
// Nenhuma chave/token/senha aqui: so nomes. Segredos so no cofre.
"use strict";
const CAMADAS = ["conectores-mestres","conexoes","pontes-mestres","pontes","ancoras-mestres","ancoras"];
const REPOSITORIOS = ["korvil-app","kai","kbd","kor","konversa","keditor","sok","alfa","omega","forja","ktp","kloja","klone","kod"];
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
  return { nome:"K-ONECTOR", camadas:CAMADAS, quantidades:quantidades(lista.length),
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
if(typeof module!=="undefined") module.exports=
  {CAMADAS,REPOSITORIOS,quantidades,abrirChave,compactar,ciclo,reconhecerNovos,listaViva};

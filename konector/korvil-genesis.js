// K-ONECTOR + korvil-genesis — a conexao do GitHub App do dono
// (https://github.com/settings/apps/korvil-genesis) puxada para dentro
// do codigo do K-ONECTOR, com o nome de cada repositorio, linguagem KOD.
// Ele nao cola token e nao instala nada no aparelho: o token de
// instalacao nasce sozinho por dentro quando a chave privada do app
// esta no cofre do aparelho (nunca neste arquivo, nunca no repo).
// Honesto: sem a chave no cofre, ou sem o app autorizado nos
// repositorios no GitHub, o GitHub recusa a escrita; ai a fila fica
// guardada no aparelho e sai sozinha quando o caminho abrir.
// Offline: evolucoes do widget do Kai ficam na fila local.
// Online (qualquer rede): de 3 em 3 minutos manda para o repositorio
// de cada IA. Fila so apaga depois do envio confirmado.
"use strict";
const APP={nome:"korvil-genesis",slug:"korvil-genesis",
  url:"https://github.com/settings/apps/korvil-genesis",dono:"korvil-app"};
const INTERVALO_MS=3*60*1000;
function ancoraKOD(repositorio){
  return "K-K-ONECTOR "+APP.slug+" "+APP.dono+"/"+repositorio+
    " conect com todos os repositorios, reconheca automaticamente "+
    "todas as coisas q forem adicionando o tempo todo K-"; }
function b64url(bytes){ let s=""; for(const b of bytes) s+=String.fromCharCode(b);
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
// JWT RS256 do app, assinado no aparelho com a chave do cofre (WebCrypto).
async function jwtDoApp(appId,chavePrivadaPem,agoraSeg){
  const pem=String(chavePrivadaPem||"").replace(/-----[^-]+-----/g,"").replace(/\s/g,"");
  if(!appId||!pem) throw new Error("sem appId/chave do korvil-genesis no cofre");
  const der=Uint8Array.from(atob(pem),c=>c.charCodeAt(0));
  const chave=await crypto.subtle.importKey("pkcs8",der.buffer,
    {name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["sign"]);
  const agora=agoraSeg||Math.floor(Date.now()/1000);
  const cab=b64url(new TextEncoder().encode(JSON.stringify({alg:"RS256",typ:"JWT"})));
  const corpo=b64url(new TextEncoder().encode(JSON.stringify(
    {iat:agora-60,exp:agora+540,iss:String(appId)})));
  const assinatura=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",chave,
    new TextEncoder().encode(cab+"."+corpo));
  return cab+"."+corpo+"."+b64url(new Uint8Array(assinatura)); }
async function tokenDeInstalacao(fetchFn,jwt,instalacaoId){
  const r=await fetchFn("https://api.github.com/app/installations/"+
    instalacaoId+"/access_tokens",{method:"POST",
    headers:{Authorization:"Bearer "+jwt,Accept:"application/vnd.github+json"}});
  if(!r.ok) throw new Error("korvil-genesis token -> HTTP "+r.status);
  return (await r.json()).token; }
async function enviarArquivo(fetchFn,token,repositorio,caminho,conteudo,mensagem,shaAtual){
  const corpo={message:mensagem||("K-ONECTOR evolucao "+repositorio),
    content:btoa(unescape(encodeURIComponent(conteudo)))};
  if(shaAtual) corpo.sha=shaAtual;
  const r=await fetchFn("https://api.github.com/repos/"+APP.dono+"/"+
    repositorio+"/contents/"+caminho,{method:"PUT",
    headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"},
    body:JSON.stringify(corpo)});
  if(!r.ok) throw new Error(repositorio+" -> HTTP "+r.status);
  return r.json(); }
// Fila offline -> online de 3 em 3 minutos. armazenamento: {ler,salvar}
function criarFila(armazenamento,enviar){
  let fila=[]; try{ fila=JSON.parse(armazenamento.ler()||"[]"); }catch(e){ fila=[]; }
  const guardar=()=>armazenamento.salvar(JSON.stringify(fila));
  return {
    pendentes:()=>fila.length,
    enfileirar(item){ fila.push(Object.assign({quando:Date.now()},item)); guardar(); },
    async descarregar(){ const restantes=[];
      for(const item of fila){ try{ await enviar(item); }
        catch(e){ restantes.push(item); } } // sem confirmar, nao apaga
      fila=restantes; guardar(); return {restantes:fila.length}; },
    ligar(){ const t=setInterval(()=>{ if(typeof navigator==="undefined"||navigator.onLine)
        this.descarregar(); },INTERVALO_MS);
      if(typeof addEventListener!=="undefined")
        addEventListener("online",()=>this.descarregar());
      return t; } }; }
if(typeof module!=="undefined") module.exports=
  {APP,INTERVALO_MS,ancoraKOD,jwtDoApp,tokenDeInstalacao,enviarArquivo,criarFila};

// K-ONECTOR + korvil-genesis — a conexao do GitHub App do dono
// (https://github.com/settings/apps/korvil-genesis) puxada para dentro
// do codigo do K-ONECTOR, com o nome de cada repositorio, linguagem KOD.
// Ele nao cola token e nao instala nada no aparelho: o token de
// instalacao nasce sozinho por dentro quando a chave privada do app
// esta no cofre do aparelho (nunca neste arquivo, nunca no repo).
// Honesto: sem a chave no cofre, ou sem o app autorizado nos
// repositorios no GitHub, o GitHub recusa a escrita; ai a fila fica
// guardada no aparelho e sai sozinha quando o caminho abrir.
// Offline: evolucoes do widget do Kai ficam na fila local, executando
// internamente. Ao ativar QUALQUER sinal de internet (online, troca de
// rede, voltar para a tela), manda na hora, rapidinho, para o
// repositorio de cada IA, todos ao mesmo tempo (em paralelo), e segue
// de 3 em 3 minutos direto para nao perder tempo.
// GASTO MINIMO: enviar usa SO a API do GitHub (korvil-genesis), sem
// gastar as outras APIs. As APIs ativas ficam para evoluir, criar
// logicas e entendimentos — so entram quando o item ainda precisa
// criar/evoluir conteudo, nunca para so enviar o que ja esta pronto.
// Economia extra: itens do mesmo repositorio vao num envio so
// (agrupados, sem duplicar) e o token e reaproveitado ate perto de
// vencer. Fila so apaga depois do envio confirmado.
"use strict";
const APP={nome:"korvil-genesis",slug:"korvil-genesis",appId:"6335737",
  url:"https://github.com/settings/apps/korvil-genesis",dono:"korvil-app",
  linkAutorizar:"https://github.com/apps/korvil-genesis/installations/new"};
const INTERVALO_MS=3*60*1000;
const ECONOMIA={envioSoGithub:true,apisSoParaEvoluir:true,
  agruparPorRepositorio:true,paralelo:true,imediatoAoConectar:true,
  reaproveitarToken:true};
function ancoraKOD(repositorio){
  return "K-K-ONECTOR "+APP.slug+" "+APP.dono+"/"+repositorio+
    " conect com todos os repositorios, reconheca automaticamente "+
    "todas as coisas q forem adicionando o tempo todo K-"; }
// Rota economica: pronto/envio = so GitHub, gasto de APIs zero.
// So gasta API quem precisa criar logica/entendimento/evolucao nova.
function rotaEconomica(item){
  const tipo=String((item&&item.tipo)||"envio").toLowerCase();
  const precisaCriar=!!(item&&(item.precisaApis||item.precisaCriar))||
    ["evoluir","criar","logica","entendimento"].includes(tipo);
  if(precisaCriar&&!(item&&item.pronto))
    return {via:["apis","github"],gastarApis:true,motivo:"evoluir/criar"};
  return {via:["github"],gastarApis:false,motivo:"so enviar, sem gastar API"}; }
function b64url(bytes){ let s=""; for(const b of bytes) s+=String.fromCharCode(b);
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
function b64texto(texto){ return btoa(unescape(encodeURIComponent(texto))); }
function textoB64(b64){ return decodeURIComponent(escape(atob(String(b64||"").replace(/\s/g,"")))); }
// JWT RS256 do app, assinado no aparelho com a chave do cofre (WebCrypto).
async function jwtDoApp(appId,chavePrivadaPem,agoraSeg){
  appId=appId||APP.appId;
  const pemBruto=String(chavePrivadaPem||"");
  const pem=pemBruto.replace(/-----[^-]+-----/g,"").replace(/\s/g,"");
  if(!appId||!pem) throw new Error("sem chave .pem do korvil-genesis no cofre");
  let der=Uint8Array.from(atob(pem),c=>c.charCodeAt(0));
  if(/BEGIN RSA PRIVATE KEY/.test(pemBruto)){ // PKCS1 -> PKCS8
    const pre=[0x30,0x82,0,0,0x02,0x01,0x00,0x30,0x0d,0x06,0x09,0x2a,0x86,0x48,0x86,0xf7,0x0d,0x01,0x01,0x01,0x05,0x00,0x04,0x82,0,0];
    const total=pre.length-4+der.length; pre[2]=(total>>8)&255; pre[3]=total&255;
    pre[24]=(der.length>>8)&255; pre[25]=der.length&255;
    const junto=new Uint8Array(pre.length+der.length);
    junto.set(pre); junto.set(der,pre.length); der=junto; }
  const chave=await crypto.subtle.importKey("pkcs8",der.buffer,
    {name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["sign"]);
  const agora=agoraSeg||Math.floor(Date.now()/1000);
  const cab=b64url(new TextEncoder().encode(JSON.stringify({alg:"RS256",typ:"JWT"})));
  const corpo=b64url(new TextEncoder().encode(JSON.stringify(
    {iat:agora-60,exp:agora+540,iss:String(appId)})));
  const assinatura=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",chave,
    new TextEncoder().encode(cab+"."+corpo));
  return cab+"."+corpo+"."+b64url(new Uint8Array(assinatura)); }
async function tokenDeInstalacaoCompleto(fetchFn,jwt,instalacaoId){
  const r=await fetchFn("https://api.github.com/app/installations/"+
    instalacaoId+"/access_tokens",{method:"POST",
    headers:{Authorization:"Bearer "+jwt,Accept:"application/vnd.github+json"}});
  if(!r.ok) throw new Error("korvil-genesis token -> HTTP "+r.status);
  return r.json(); } // {token, expires_at}
async function tokenDeInstalacao(fetchFn,jwt,instalacaoId){
  return (await tokenDeInstalacaoCompleto(fetchFn,jwt,instalacaoId)).token; }
// Token reaproveitado ate 2 min antes de vencer: menos chamadas, menos gasto.
// obterCredencial(): {appId, chavePrivadaPem, instalacaoId} vindos do cofre.
function criarFonteToken(fetchFn,obterCredencial){
  let guardado=null,gerando=null;
  return async function obterToken(){
    if(guardado&&guardado.venceEm>Date.now()+120000) return guardado.token;
    if(!gerando) gerando=(async()=>{
      const c=await obterCredencial();
      const jwt=await jwtDoApp(c.appId,c.chavePrivadaPem);
      const instalacaoId=c.instalacaoId||await descobrirInstalacao(fetchFn,jwt);
      const t=await tokenDeInstalacaoCompleto(fetchFn,jwt,instalacaoId);
      guardado={token:t.token,
        venceEm:t.expires_at?Date.parse(t.expires_at):Date.now()+50*60*1000};
      return guardado.token; })().finally(()=>{ gerando=null; });
    return gerando; }; }
async function enviarArquivo(fetchFn,token,repositorio,caminho,conteudo,mensagem,shaAtual){
  const corpo={message:mensagem||("K-ONECTOR evolucao "+repositorio),
    content:b64texto(conteudo)};
  if(shaAtual) corpo.sha=shaAtual;
  const r=await fetchFn("https://api.github.com/repos/"+APP.dono+"/"+
    repositorio+"/contents/"+caminho,{method:"PUT",
    headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"},
    body:JSON.stringify(corpo)});
  if(!r.ok) throw new Error(repositorio+" -> HTTP "+r.status);
  return r.json(); }
function idDoItem(item){
  if(item&&item.id) return String(item.id);
  const s=JSON.stringify(item||{}); let h=0;
  for(let i=0;i<s.length;i++) h=((h<<5)-h+s.charCodeAt(i))>>>0;
  return "h"+h.toString(36); }
function agrupar(itens){ // mesmo repositorio+destino = um envio so, sem duplicar
  const grupos=new Map();
  for(const item of itens||[]){
    const repo=item.repositorio||item.repo||"kod";
    const caminho=item.caminho||"evolucao/fila.jsonl";
    const chave=repo+"|"+caminho;
    if(!grupos.has(chave)) grupos.set(chave,{repositorio:repo,caminho,itens:[],ids:new Set()});
    const g=grupos.get(chave),id=idDoItem(item);
    if(!g.ids.has(id)){ g.ids.add(id); g.itens.push(item); } }
  return [...grupos.values()]; }
// Enviador economico: 1 leitura + 1 escrita por repositorio/destino,
// juntando todos os itens pendentes dele. Nada de outras APIs aqui.
function criarEnviadorGithub({fetchFn,obterToken}){
  const buscar=fetchFn||((...a)=>fetch(...a));
  return async function enviarLote(grupo){
    const token=await obterToken();
    const cab={Authorization:"Bearer "+token,Accept:"application/vnd.github+json"};
    const url="https://api.github.com/repos/"+APP.dono+"/"+grupo.repositorio+
      "/contents/"+grupo.caminho;
    let atual="",sha;
    const leitura=await buscar(url,{headers:cab});
    if(leitura.ok){ const dados=await leitura.json();
      sha=dados.sha; try{ atual=textoB64(dados.content); }catch(e){ atual=""; } }
    else if(leitura.status!==404)
      throw new Error(grupo.repositorio+" leitura -> HTTP "+leitura.status);
    const jaTem=new Set();
    for(const linha of atual.split("\n")){ try{
      const o=JSON.parse(linha); if(o&&o.id) jaTem.add(String(o.id)); }catch(e){} }
    const novos=grupo.itens.filter(i=>!jaTem.has(idDoItem(i)));
    if(!novos.length) return {repositorio:grupo.repositorio,enviados:0,jaEstava:true};
    const linhas=novos.map(i=>JSON.stringify(Object.assign({},i,{id:idDoItem(i)})));
    const conteudo=(atual&&!atual.endsWith("\n")?atual+"\n":atual)+linhas.join("\n")+"\n";
    await enviarArquivo(buscar,token,grupo.repositorio,grupo.caminho,conteudo,
      "K-ONECTOR evolucao "+grupo.repositorio+" ("+novos.length+")",sha);
    return {repositorio:grupo.repositorio,enviados:novos.length}; }; }
// Fila offline -> online. armazenamento: {ler,salvar}
// enviar(item) antigo continua valendo; opcoes.enviarLote(grupo) e o
// caminho economico (um envio por repositorio). opcoes.evoluirComApis
// so e chamado para item que precisa criar/evoluir, nunca para enviar.
function criarFila(armazenamento,enviar,opcoes){
  const op=opcoes||{};
  let fila=[]; try{ fila=JSON.parse(armazenamento.ler()||"[]"); }catch(e){ fila=[]; }
  const guardar=()=>armazenamento.salvar(JSON.stringify(fila));
  let descarregando=null,agendado=null;
  const filaObj={
    pendentes:()=>fila.length,
    enfileirar(item){ fila.push(Object.assign({quando:Date.now()},item)); guardar();
      if(typeof navigator!=="undefined"&&navigator.onLine) filaObj.descarregarLogo(); },
    descarregar(){
      if(descarregando) return descarregando; // sinais repetidos nao duplicam envio
      const lote=fila; fila=[]; // o que entrar durante o envio fica para a proxima
      descarregando=(async()=>{
        const prontos=[],restantes=[];
        for(const item of lote){
          if(rotaEconomica(item).gastarApis&&op.evoluirComApis){
            try{ prontos.push(Object.assign({},item,await op.evoluirComApis(item),
              {pronto:true})); }
            catch(e){ restantes.push(item); } }
          else prontos.push(item); } // pronto: zero gasto de API
        const grupos=agrupar(prontos);
        const resultados=await Promise.allSettled(grupos.map(async g=>{
          if(op.enviarLote) return op.enviarLote(g);
          for(const item of g.itens) await enviar(item); }));
        resultados.forEach((r,i)=>{ if(r.status==="rejected")
          restantes.push(...grupos[i].itens); }); // sem confirmar, nao apaga
        fila=[...restantes,...fila]; guardar();
        return {restantes:fila.length,grupos:grupos.length}; })()
        .finally(()=>{ descarregando=null; });
      return descarregando; },
    // Qualquer sinalzinho de internet: junta sinais colados (250ms) e manda.
    descarregarLogo(){
      if(agendado||!fila.length) return;
      agendado=setTimeout(()=>{ agendado=null;
        if(typeof navigator==="undefined"||navigator.onLine) filaObj.descarregar(); },250); },
    ligar(){
      const t=setInterval(()=>{ if(typeof navigator==="undefined"||navigator.onLine)
        filaObj.descarregar(); },INTERVALO_MS); // de 3 em 3 minutos direto
      if(typeof addEventListener!=="undefined"){
        addEventListener("online",()=>filaObj.descarregarLogo());
        addEventListener("pageshow",()=>filaObj.descarregarLogo());
        addEventListener("focus",()=>filaObj.descarregarLogo());
        if(typeof document!=="undefined")
          document.addEventListener("visibilitychange",()=>{
            if(!document.hidden) filaObj.descarregarLogo(); });
        const conexao=typeof navigator!=="undefined"&&navigator.connection;
        if(conexao&&conexao.addEventListener)
          conexao.addEventListener("change",()=>filaObj.descarregarLogo()); }
      filaObj.descarregarLogo(); // ja abriu online: manda na hora
      return t; } };
  return filaObj; }

// --- Caminho da chave, uma vez so, sem ele colar token ---
// Ele autoriza o app nos repositorios num clique (linkAutorizar) e,
// uma unica vez, cola no campo seguro do aparelho o App ID + a chave
// privada (.pem) gerada na pagina do app. Vai direto ao cofre do
// aparelho pelo callback guardar(); nunca fica neste codigo, no repo,
// no chat nem em log. Depois disso o token nasce sozinho por dentro.
function reconhecerChaveGenesis(texto){
  const t=String(texto||"");
  const pem=(t.match(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?-----END [^-]*PRIVATE KEY-----/)||[])[0]||null;
  const rotulo=(nomes)=>{ const m=t.match(new RegExp("(?:"+nomes+")\\D{0,20}(\\d{3,})","i")); return m?m[1]:null; };
  const appId=rotulo("app\\s*id|appid|id do app")||APP.appId;
  const instalacaoId=rotulo("instala[cç][aã]o\\s*id|installation\\s*id|instalacao");
  return {ok:!!(pem&&appId),appId,chavePrivadaPem:pem,instalacaoId,
    falta:[!pem&&"chave privada .pem"].filter(Boolean)}; }
// Sem instalacaoId no cofre: descobre sozinho pela API do app.
async function descobrirInstalacao(fetchFn,jwt){
  const r=await fetchFn("https://api.github.com/app/installations",
    {headers:{Authorization:"Bearer "+jwt,Accept:"application/vnd.github+json"}});
  if(!r.ok) throw new Error("korvil-genesis instalacoes -> HTTP "+r.status);
  const lista=await r.json();
  const minha=(lista||[]).find(i=>i&&i.account&&
    String(i.account.login).toLowerCase()===APP.dono)||(lista||[])[0];
  if(!minha) throw new Error("korvil-genesis ainda nao autorizado nos repositorios: "+APP.linkAutorizar);
  return minha.id; }
// guardar(credencial) e o cofre do aparelho. Retorno nunca traz a chave.
async function guardarChaveNoCofre(texto,guardar){
  const c=reconhecerChaveGenesis(texto);
  if(!c.ok) return {ok:false,falta:c.falta,linkAutorizar:APP.linkAutorizar};
  await guardar({appId:c.appId,chavePrivadaPem:c.chavePrivadaPem,
    instalacaoId:c.instalacaoId||null});
  return {ok:true,guardadoNoCofre:true,linkAutorizar:APP.linkAutorizar}; }
// Campo seguro para o app embutir: senha, sem autocompletar, limpa ao
// salvar. So aparece enquanto o cofre estiver vazio (decisao do app).
function criarCampoCofreGenesis(doc,guardar,aoSalvar){
  const caixa=doc.createElement("div");
  const titulo=doc.createElement("p");
  titulo.textContent="korvil-genesis: uma vez so. Autorize nos repositorios e cole App ID + chave .pem. Vai direto ao cofre, nunca sai do aparelho.";
  const link=doc.createElement("a");
  link.href=APP.linkAutorizar; link.target="_blank"; link.rel="noopener";
  link.textContent="Autorizar korvil-genesis nos repositorios";
  const campo=doc.createElement("textarea");
  campo.type="password"; campo.autocomplete="off"; campo.spellcheck=false;
  campo.placeholder="App ID e chave privada .pem (uma vez so)";
  campo.setAttribute("aria-label","Chave do korvil-genesis, direto ao cofre");
  const botao=doc.createElement("button");
  botao.type="button"; botao.textContent="Guardar no cofre";
  const aviso=doc.createElement("p");
  botao.addEventListener("click",async()=>{
    const r=await guardarChaveNoCofre(campo.value,guardar);
    campo.value=""; // limpa na hora, com sucesso ou nao
    aviso.textContent=r.ok?"Guardado no cofre. Token nasce sozinho por dentro.":
      "Faltou: "+r.falta.join(", ");
    if(r.ok&&aoSalvar) aoSalvar(); });
  caixa.append(titulo,link,campo,botao,aviso);
  return caixa; }

// V132: cada IA envia para o repositorio DELA, todos ao mesmo
// tempo em paralelo, com o conector ligado em todas: cada arquivo
// carrega o acompanhamento de todas (loop comeco->final->comeco),
// sem duplicar arquivo. Causa do erro anterior: o app/index tinha
// destino fixo so em korvil-app/korvil-app.
const REPOS_TODOS=["korvil-app", "kod", "kai", "kbd", "kor", "konversa", "keditor", "sok", "alfa", "omega", "forja", "ktp", "kloja", "klone", "armageddon", "komfome", "genesis", "apocalipse", "kl", "kuantus", "sistemak", "kafortunado", "kalma", "korvil-app2", "korvil-app1", "Remix-", "kai_gemini"];
function caminhoEvolucao(repo){ return repo==="korvil-app"
  ? "versoes/evolucao-fila.json" : "evolucao-fila.json"; }
function itensPorRepositorio(lote,fila){
  const itens=[];
  for(const repo of REPOS_TODOS){
    itens.push({repositorio:repo,caminho:caminhoEvolucao(repo),
      id:"ia:"+repo+":"+lote,texto:"ia:"+repo+":"+lote});
    itens.push({repositorio:repo,caminho:caminhoEvolucao(repo),
      id:"konector:uso-imediato:"+lote,
      texto:"konector:uso-imediato:"+lote+":todas-usam-todas-combinacoes"});
    itens.push({repositorio:repo,caminho:caminhoEvolucao(repo),
      id:"konector:acompanhamento:"+lote,
      texto:"konector:acompanhamento:"+lote+":todas:"+REPOS_TODOS.join(",")});
    for(const item of fila||[]) itens.push({repositorio:repo,
      caminho:caminhoEvolucao(repo),id:String(item),texto:String(item)});
  }
  return itens; }
if(typeof module!=="undefined") module.exports=
  {APP,INTERVALO_MS,ECONOMIA,ancoraKOD,rotaEconomica,jwtDoApp,
   reconhecerChaveGenesis,descobrirInstalacao,guardarChaveNoCofre,
   criarCampoCofreGenesis,
   tokenDeInstalacao,tokenDeInstalacaoCompleto,criarFonteToken,
   enviarArquivo,agrupar,criarEnviadorGithub,criarFila,
   REPOS_TODOS,caminhoEvolucao,itensPorRepositorio};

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
// CHAVE/ANCORA/CONECTOR UNIVERSAL (ordem do dono 2026-12-25): o
// korvil-genesis e usado para TODAS as coisas possiveis dentro das
// configuracoes de TODOS os repositorios, principalmente no sistema
// mestre do K-ONECTOR: logica da linguagem KOD ligada com o metodo
// do conector, ativado com o token/chave dele (nascido por dentro),
// sem criar varios arquivos em varios lugares. Sempre que precisar
// de conexao, usa esta permissao ja dada para ler/postar direto nos
// repositorios, sem ficar pedindo permissao toda hora.
// Honesto: cada area so funciona se a permissao dela estiver ligada
// nas configuracoes do app (settings/apps/korvil-genesis) e o repo
// estiver autorizado na instalacao; sem isso o GitHub responde
// 401/403/404 e o erro fica registrado por area, sem travar as outras.
"use strict";
const APP={nome:"korvil-genesis",slug:"korvil-genesis",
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
  const appId=rotulo("app\\s*id|appid|id do app");
  const instalacaoId=rotulo("instala[cç][aã]o\\s*id|installation\\s*id|instalacao");
  return {ok:!!(pem&&appId),appId,chavePrivadaPem:pem,instalacaoId,
    falta:[!appId&&"App ID",!pem&&"chave privada .pem"].filter(Boolean)}; }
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

// --- Cliente universal: todas as configuracoes de todos os repos ---
// Areas cobertas pela API do GitHub com o token do korvil-genesis.
// permissao = permissao do GitHub App que precisa estar ligada.
const AREAS_GENESIS=[
 {area:"repositorio",permissao:"metadata/administration",rotas:["GET /repos/{dono}/{repo}","PATCH /repos/{dono}/{repo}","GET|PUT /repos/{dono}/{repo}/topics","GET /repos/{dono}/{repo}/languages","GET /repos/{dono}/{repo}/community/profile"]},
 {area:"conteudo",permissao:"contents",rotas:["GET|PUT|DELETE /repos/{dono}/{repo}/contents/{caminho}","GET /repos/{dono}/{repo}/readme"]},
 {area:"git",permissao:"contents",rotas:["POST /repos/{dono}/{repo}/git/blobs","POST /repos/{dono}/{repo}/git/trees","POST /repos/{dono}/{repo}/git/commits","GET|POST|PATCH|DELETE /repos/{dono}/{repo}/git/refs","GET /repos/{dono}/{repo}/commits","GET /repos/{dono}/{repo}/compare/{base}...{head}"]},
 {area:"branches-tags",permissao:"contents/administration",rotas:["GET /repos/{dono}/{repo}/branches","GET|PUT|DELETE /repos/{dono}/{repo}/branches/{branch}/protection","GET|POST /repos/{dono}/{repo}/tags","GET|POST|PATCH|DELETE /repos/{dono}/{repo}/releases"]},
 {area:"issues",permissao:"issues",rotas:["GET|POST|PATCH /repos/{dono}/{repo}/issues","GET|POST /repos/{dono}/{repo}/issues/{n}/comments","GET|POST|PATCH|DELETE /repos/{dono}/{repo}/labels","GET|POST|PATCH|DELETE /repos/{dono}/{repo}/milestones"]},
 {area:"pull-requests",permissao:"pull_requests",rotas:["GET|POST|PATCH /repos/{dono}/{repo}/pulls","POST /repos/{dono}/{repo}/pulls/{n}/reviews","GET|POST /repos/{dono}/{repo}/pulls/{n}/comments","PUT /repos/{dono}/{repo}/pulls/{n}/merge"]},
 {area:"actions",permissao:"actions/workflows",rotas:["GET /repos/{dono}/{repo}/actions/workflows","POST /repos/{dono}/{repo}/actions/workflows/{id}/dispatches","GET /repos/{dono}/{repo}/actions/runs","GET|POST|PATCH|DELETE /repos/{dono}/{repo}/actions/variables","GET /repos/{dono}/{repo}/actions/artifacts","GET|DELETE /repos/{dono}/{repo}/actions/caches"]},
 {area:"pages",permissao:"pages",rotas:["GET|POST|PUT|DELETE /repos/{dono}/{repo}/pages","POST /repos/{dono}/{repo}/pages/builds","GET /repos/{dono}/{repo}/pages/builds"]},
 {area:"hooks",permissao:"repository_hooks",rotas:["GET|POST|PATCH|DELETE /repos/{dono}/{repo}/hooks"]},
 {area:"acesso",permissao:"administration/members",rotas:["GET /repos/{dono}/{repo}/collaborators","GET /repos/{dono}/{repo}/teams","GET|DELETE /repos/{dono}/{repo}/invitations"]},
 {area:"ambientes-deploy",permissao:"deployments/environments",rotas:["GET|PUT|DELETE /repos/{dono}/{repo}/environments","GET|POST /repos/{dono}/{repo}/deployments","GET|POST /repos/{dono}/{repo}/deployments/{id}/statuses","GET|POST /repos/{dono}/{repo}/statuses/{sha}","GET|POST|PATCH /repos/{dono}/{repo}/check-runs"]},
 {area:"regras",permissao:"administration",rotas:["GET|POST|PUT|DELETE /repos/{dono}/{repo}/rulesets","GET|POST|DELETE /repos/{dono}/{repo}/autolinks"]},
 {area:"seguranca",permissao:"dependabot_alerts/code_scanning_alerts/secret_scanning_alerts",rotas:["GET /repos/{dono}/{repo}/dependabot/alerts","GET /repos/{dono}/{repo}/code-scanning/alerts","GET /repos/{dono}/{repo}/secret-scanning/alerts","GET /repos/{dono}/{repo}/vulnerability-alerts"]},
 {area:"busca",permissao:"contents/issues/pull_requests",rotas:["GET /search/code","GET /search/issues","GET /search/repositories"]}];
// Descobre sozinho todos os repositorios autorizados na instalacao
// (repo novo autorizado entra sozinho, sem lista manual).
async function descobrirRepositorios(fetchFn,token){
  const buscar=fetchFn||((...a)=>fetch(...a)); const nomes=[];
  for(let pagina=1;;pagina++){
    const r=await buscar("https://api.github.com/installation/repositories?per_page=100&page="+pagina,
      {headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"}});
    if(!r.ok) throw new Error("korvil-genesis repositorios -> HTTP "+r.status);
    const d=await r.json(); const lista=(d&&d.repositories)||[];
    for(const repo of lista) if(repo&&repo.name) nomes.push(repo.name);
    if(lista.length<100) break; }
  return [...new Set(nomes)].sort(); }
// Cliente unico: qualquer rota da API com o token do korvil-genesis,
// sem pedir permissao de novo. chamar("GET","/repos/kod/pages") etc.
function criarClienteGenesis({fetchFn,obterToken,dono}){
  const buscar=fetchFn||((...a)=>fetch(...a)); const donoRepo=dono||APP.dono;
  async function chamar(metodo,rota,corpo){
    const token=await obterToken();
    const url=rota.startsWith("http")?rota:"https://api.github.com"+(rota.startsWith("/")?rota:"/"+rota);
    const op={method:String(metodo||"GET").toUpperCase(),
      headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json",
        "X-GitHub-Api-Version":"2022-11-28"}};
    if(corpo!==undefined){ op.headers["Content-Type"]="application/json";
      op.body=typeof corpo==="string"?corpo:JSON.stringify(corpo); }
    const r=await buscar(url,op);
    if(r.status===204) return {ok:true,status:204};
    let dados=null; try{ dados=await r.json(); }catch(e){}
    if(!r.ok){ const erro=new Error("korvil-genesis "+op.method+" "+rota+" -> HTTP "+r.status);
      erro.status=r.status; erro.dados=dados; throw erro; }
    return dados; }
  const R=(repo,extra)=>"/repos/"+donoRepo+"/"+repo+(extra||"");
  const cliente={chamar,areas:AREAS_GENESIS,
    repositorios:async()=>descobrirRepositorios(buscar,await obterToken()),
    configuracao:(repo)=>chamar("GET",R(repo)),
    atualizarConfiguracao:(repo,config)=>chamar("PATCH",R(repo),config),
    topicos:(repo,nomes)=>nomes?chamar("PUT",R(repo,"/topics"),{names:nomes}):chamar("GET",R(repo,"/topics")),
    conteudo:(repo,caminho)=>chamar("GET",R(repo,"/contents/"+caminho)),
    apagarArquivo:(repo,caminho,sha,mensagem)=>chamar("DELETE",R(repo,"/contents/"+caminho),{message:mensagem||"K-ONECTOR apagar "+caminho,sha}),
    branches:(repo)=>chamar("GET",R(repo,"/branches?per_page=100")),
    protecaoBranch:(repo,branch,config)=>config?chamar("PUT",R(repo,"/branches/"+branch+"/protection"),config):chamar("GET",R(repo,"/branches/"+branch+"/protection")),
    commits:(repo)=>chamar("GET",R(repo,"/commits?per_page=30")),
    issues:(repo)=>chamar("GET",R(repo,"/issues?state=all&per_page=50")),
    criarIssue:(repo,titulo,corpo)=>chamar("POST",R(repo,"/issues"),{title:titulo,body:corpo||""}),
    comentar:(repo,numero,texto)=>chamar("POST",R(repo,"/issues/"+numero+"/comments"),{body:texto}),
    pulls:(repo)=>chamar("GET",R(repo,"/pulls?state=all&per_page=50")),
    workflows:(repo)=>chamar("GET",R(repo,"/actions/workflows?per_page=100")),
    dispararWorkflow:(repo,id,ref,entradas)=>chamar("POST",R(repo,"/actions/workflows/"+id+"/dispatches"),{ref:ref||"main",inputs:entradas||{}}),
    variaveis:(repo)=>chamar("GET",R(repo,"/actions/variables?per_page=100")),
    pages:(repo,config)=>config?chamar("PUT",R(repo,"/pages"),config):chamar("GET",R(repo,"/pages")),
    hooks:(repo)=>chamar("GET",R(repo,"/hooks?per_page=100")),
    releases:(repo)=>chamar("GET",R(repo,"/releases?per_page=30")),
    regras:(repo)=>chamar("GET",R(repo,"/rulesets?per_page=100")),
    ambientes:(repo)=>chamar("GET",R(repo,"/environments?per_page=100")),
    alertas:(repo)=>Promise.allSettled(["dependabot","code-scanning","secret-scanning"].map(
      tipo=>chamar("GET",R(repo,"/"+tipo+"/alerts?per_page=50")))),
    // Mesma operacao em todos os repositorios, todos ao mesmo tempo;
    // falha num nao trava os outros, fica registrada por repositorio.
    async aplicarEmTodos(repositorios,operacao){
      const lista=repositorios&&repositorios.length?repositorios:await cliente.repositorios();
      const resultados=await Promise.allSettled(lista.map(repo=>operacao(cliente,repo)));
      return lista.map((repo,i)=>resultados[i].status==="fulfilled"
        ?{repositorio:repo,ok:true,resultado:resultados[i].value}
        :{repositorio:repo,ok:false,erro:String(resultados[i].reason&&resultados[i].reason.message||resultados[i].reason)}); },
    // Le as configuracoes de um repositorio em todas as areas de
    // leitura; area sem permissao vira registro, nao erro fatal.
    async configuracoesDoRepositorio(repo){
      const leituras={configuracao:()=>cliente.configuracao(repo),
        topicos:()=>cliente.topicos(repo),branches:()=>cliente.branches(repo),
        pages:()=>cliente.pages(repo),hooks:()=>cliente.hooks(repo),
        regras:()=>cliente.regras(repo),workflows:()=>cliente.workflows(repo),
        variaveis:()=>cliente.variaveis(repo),ambientes:()=>cliente.ambientes(repo)};
      const nomes=Object.keys(leituras);
      const resultados=await Promise.allSettled(nomes.map(n=>leituras[n]()));
      const saida={repositorio:repo,ancora:ancoraKOD(repo)};
      nomes.forEach((n,i)=>{ saida[n]=resultados[i].status==="fulfilled"
        ?{ok:true,dados:resultados[i].value}
        :{ok:false,erro:String(resultados[i].reason&&resultados[i].reason.message||resultados[i].reason)}; });
      return saida; },
    configuracoesDeTodos:(repositorios)=>cliente.aplicarEmTodos(repositorios,
      (c,repo)=>c.configuracoesDoRepositorio(repo))};
  return cliente; }
if(typeof module!=="undefined") module.exports=
  {APP,INTERVALO_MS,ECONOMIA,ancoraKOD,rotaEconomica,jwtDoApp,
   reconhecerChaveGenesis,descobrirInstalacao,guardarChaveNoCofre,
   criarCampoCofreGenesis,
   tokenDeInstalacao,tokenDeInstalacaoCompleto,criarFonteToken,
   enviarArquivo,agrupar,criarEnviadorGithub,criarFila,
   AREAS_GENESIS,descobrirRepositorios,criarClienteGenesis};

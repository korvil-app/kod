// K-ONECTOR fluxo — todas as conexoes, reconhecimento automatico de
// tudo que for adicionado de novo e o loop de evolucao.
// Qualquer coisa nova (repositorio, arquivo, configuracao, codigo,
// prompt, imagem, funcao, o que for) ja nasce conectada com todas as
// outras e entra no fluxo sozinha, sem ninguem ligar na mao. Todas
// acompanham tudo que acontece: cada novidade vira evento para todas.
// Loop: do comeco ao final e do final para o comeco, sem pular — um
// passo entre o outro, outro passo entre o outro. Nao e escadinha:
// todos fazem ao mesmo tempo, em diversas combinacoes, e cada volta
// soma com a anterior (bola de neve). Coisa nova que elas criarem e
// jogarem no repositorio ja entra no fluxo e segue evoluindo, cada
// vez mais evoluida, volta apos volta.
// Sem duplicar: o mesmo item (mesmo id/conteudo) entra uma vez so.
// Sumido e marcado, nunca apagado.
"use strict";
function numero(conteudo){ let h=0;
  const s=typeof conteudo==="string"?conteudo:JSON.stringify(conteudo);
  for(let i=0;i<s.length;i++) h=((h<<5)-h+s.charCodeAt(i))>>>0;
  return h; }
function idDe(item){
  if(item&&typeof item==="object"){
    if(item.id) return String(item.id);
    const repo=item.repositorio||item.repo||"";
    const caminho=item.caminho||item.path||item.nome||item.name||"";
    if(repo||caminho) return repo+"|"+caminho+(item.sha?"|"+item.sha:"");
  }
  return "h"+numero(item).toString(36); }
function tipoDe(item){
  const t=String((item&&item.tipo)||"").toLowerCase();
  if(t) return t;
  const c=String((item&&(item.caminho||item.path||item.nome))||"").toLowerCase();
  if(item&&(item.repositorio||item.repo)&&!c) return "repositorio";
  if(/\.(json|ya?ml|toml|ini|env|config)$/.test(c)||/config/.test(c)) return "configuracao";
  if(/\.(js|ts|py|html|css|java|kt|kod|md|txt|sh)$/.test(c)) return "codigo";
  if(/\.(png|jpe?g|gif|webp|svg)$/.test(c)) return "imagem";
  if(/\.(mp4|mov|webm)$/.test(c)) return "video";
  if(/\.(mp3|wav|ogg)$/.test(c)) return "musica";
  return c?"arquivo":"coisa-nova"; }
// Registro vivo: guarda tudo que ja foi reconhecido. observar() recebe
// a lista atual (de um repositorio, de todos, do aparelho) e devolve
// so o que e novo, ja conectado com todos e com evento para todas.
function criarRegistro(guardados){
  const itens=new Map(); const eventos=[];
  for(const item of guardados||[]) itens.set(idDe(item),
    Object.assign({},item,{id:idDe(item),tipo:tipoDe(item)}));
  function observar(atuais,origem){
    const novos=[],vistos=new Set();
    for(const item of atuais||[]){
      const id=idDe(item); vistos.add(id);
      if(itens.has(id)) continue; // ja conhecido: nao duplica
      const registro=Object.assign({},item,{id,tipo:tipoDe(item),
        origem:origem||(item&&item.repositorio)||null,
        numero:numero(item),volta:1,quando:Date.now(),
        conectadoCom:[...itens.keys()]}); // nasce ligado com todos
      itens.set(id,registro); novos.push(registro);
      eventos.push({tipo:"novo",id,itemTipo:registro.tipo,
        para:"todas",quando:registro.quando}); }
    const sumidos=[...itens.keys()].filter(id=>!vistos.has(id));
    return {novos,sumidosMarcados:sumidos,total:itens.size,
      eventos:eventos.slice(-novos.length)}; }
  return {observar,
    todos:()=>[...itens.values()],
    eventos:()=>eventos.slice(),
    // Conexao de qualquer um com qualquer um, gerada na hora pela
    // formula (1 com 1, 1 com 3, 1 com 7...), sem arquivo por ligacao.
    conexoes:(id)=>[...itens.keys()].filter(x=>x!==id)
      .map(outro=>({de:id,para:outro,numero:numero(id+"+"+outro)}))}; }
// Diferenca simples entre antes/depois (listas de nomes ou itens).
function reconhecerNovos(antes,depois){
  const a=new Set((antes||[]).map(idDe));
  const novos=(depois||[]).filter(x=>!a.has(idDe(x)));
  return {novos:novos.map(x=>Object.assign(
    typeof x==="object"?x:{nome:x},{id:idDe(x),tipo:tipoDe(x)})),
    total:new Set((depois||[]).map(idDe)).size}; }
// Um passo do loop: TODOS ao mesmo tempo (em paralelo), cada um na sua
// funcao, em diversas combinacoes; dentro de cada caminho, um passo
// depois do outro, sem pular. executar(item, combinacao, volta) pode
// devolver coisa nova: ela entra no registro e ja segue no fluxo na
// proxima volta, mais evoluida.
async function voltaDoLoop(registro,executar,volta){
  const atuais=registro.todos();
  const resultados=await Promise.allSettled(atuais.map(async(item,i)=>{
    const combinacao=atuais.filter((_,j)=>j!==i)
      .slice(0,1+(i%Math.max(1,atuais.length-1||1)))
      .map(x=>x.id); // combinacoes diversas, todos com todos
    return executar(item,combinacao,volta||1); }));
  const criados=[];
  resultados.forEach(r=>{ if(r.status==="fulfilled"&&r.value)
    criados.push(...[].concat(r.value)); });
  const entrada=criados.length?registro.observar(criados,"fluxo")
    :{novos:[],total:registro.todos().length};
  return {volta:volta||1,executados:atuais.length,
    novosNoFluxo:entrada.novos,total:entrada.total,
    regra:"comeco ao final, final ao comeco, sem pular; todos ao "+
      "mesmo tempo em diversas combinacoes; novo entra e evolui"}; }
// Loop continuo: volta apos volta, do final de volta ao comeco, ate
// parar() ser chamado. Cada volta soma com a anterior (bola de neve).
function ligarLoop(registro,executar,opcoes){
  const op=opcoes||{}; let volta=0,ligado=true,timer=null;
  async function girar(){
    if(!ligado) return;
    volta++;
    try{ const r=await voltaDoLoop(registro,executar,volta);
      if(op.aoGirar) op.aoGirar(r); }catch(e){ if(op.aoErrar) op.aoErrar(e); }
    if(ligado) timer=setTimeout(girar,op.esperaMs==null?0:op.esperaMs); }
  girar();
  return {parar(){ ligado=false; if(timer) clearTimeout(timer); },
    volta:()=>volta}; }
if(typeof module!=="undefined") module.exports=
  {numero,idDe,tipoDe,criarRegistro,reconhecerNovos,voltaDoLoop,ligarLoop};

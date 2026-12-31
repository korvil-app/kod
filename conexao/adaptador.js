// Adaptador original KORVIL — kod/conexao (v2 frente1, offline principal)
// Base: WebSocket/WebRTC nativos + K-ONECTOR do KORVIL. Sem biblioteca, sem segredo.
export function status(){ return {ia:'kod',funcao:'conexao',offlinePrincipal:true,
  exigeDownload:'nada. Outro aparelho: rede + servidor de sinalizacao/relay (WebRTC) ou servidor WebSocket.',
  nativo:{webSocket:typeof globalThis.WebSocket==='function',
    webRTC:typeof globalThis.RTCPeerConnection==='function',
    broadcastChannel:typeof globalThis.BroadcastChannel==='function'}}; }
export async function carregar(){ const s=status();
  return {ok:true,fonte:'nativo-sem-download',detalhe:s}; }
const barramentos=new Map();
export function criarCanalLocal(nome='korvil'){ const ouvintes=new Set();
  let bc=null; try{ bc=globalThis.BroadcastChannel?new BroadcastChannel(nome):null; }catch(e){}
  if(!barramentos.has(nome)) barramentos.set(nome,new Set());
  const pares=barramentos.get(nome); const meu={ouvintes}; pares.add(meu);
  if(bc) bc.onmessage=e=>ouvintes.forEach(f=>f(e.data));
  return {nome,
    enviar(mensagem){ const pacote={de:nome,quando:new Date().toISOString(),mensagem};
      pares.forEach(p=>{ if(p!==meu) p.ouvintes.forEach(f=>f(pacote)); });
      if(bc) bc.postMessage(pacote); return {ok:true,pacote}; },
    aoReceber(fn){ ouvintes.add(fn); return ()=>ouvintes.delete(fn); },
    fechar(){ pares.delete(meu); if(bc) bc.close(); }}; }
export function criarFilaOffline(chave='korvil-fila'){ let itens=[];
  try{ itens=JSON.parse(globalThis.localStorage?.getItem(chave)||'[]'); }catch(e){}
  const salvar=()=>{ try{ globalThis.localStorage?.setItem(chave,JSON.stringify(itens)); }catch(e){} };
  return {adicionar(m){ itens.push({quando:new Date().toISOString(),mensagem:m}); salvar(); return itens.length; },
    listar:()=>[...itens], limpar(){ itens=[]; salvar(); }, tamanho:()=>itens.length}; }
export function conectarWebSocket(url){ if(typeof globalThis.WebSocket!=='function')
    return {ok:false,motivo:'WebSocket indisponivel neste ambiente'};
  try{ return {ok:true,socket:new WebSocket(url)}; }catch(e){ return {ok:false,motivo:String(e)}; } }
export function testeOffline(){ const a=criarCanalLocal('teste-korvil'), b=criarCanalLocal('teste-korvil');
  let recebido=null; b.aoReceber(p=>recebido=p); a.enviar('ola offline');
  const fila=criarFilaOffline('teste-korvil-fila'); fila.limpar(); fila.adicionar('guardado');
  const ok=recebido?.mensagem==='ola offline' && fila.tamanho()===1; fila.limpar();
  a.fechar(); b.fechar(); return {ok,detalhe:{recebido,filaAposLimpar:fila.tamanho(),status:status()}}; }

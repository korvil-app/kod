// K-ONECTOR reconhecimento — geografia, nome, imagem e tudo mais.
// Offline reconhece localmente; online soma com o que ja esta nos
// repositorios. Sem inventar: o que nao conhece, marca como novo.
"use strict";
let NOMES={},reconhecerNome=null;
try{ const n=require("./nomes.js"); NOMES=n.NOMES; reconhecerNome=n.reconhecer; }catch(e){}
const LUGARES={bertioga:{nome:"Bertioga",uf:"SP",pais:"Brasil"},
  "sao paulo":{nome:"Sao Paulo",uf:"SP",pais:"Brasil"},
  brasil:{nome:"Brasil",uf:null,pais:"Brasil"}};
function semAcento(s){ return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,""); }
function geografia(entrada){
  if(entrada&&typeof entrada==="object"&&isFinite(entrada.lat)&&isFinite(entrada.lon))
    return {tipo:"geografia",ok:true,lat:Number(entrada.lat),lon:Number(entrada.lon),
      hemisferio:(entrada.lat<0?"sul":"norte")+"/"+(entrada.lon<0?"oeste":"leste")};
  const chave=semAcento(entrada).toLowerCase().trim();
  const m=chave.match(/^(-?\d+(?:\.\d+)?)[, ]+(-?\d+(?:\.\d+)?)$/);
  if(m) return geografia({lat:Number(m[1]),lon:Number(m[2])});
  if(LUGARES[chave]) return Object.assign({tipo:"geografia",ok:true},LUGARES[chave]);
  const uf=chave.match(/\b(ac|al|ap|am|ba|ce|df|es|go|ma|mt|ms|mg|pa|pb|pr|pe|pi|rj|rn|rs|ro|rr|sc|sp|se|to)\b/);
  return {tipo:"geografia",ok:!!uf,uf:uf?uf[1].toUpperCase():null,
    nome:String(entrada||""),nota:uf?"reconhecido pela UF":"lugar novo, entra como esta, sem inventar"}; }
function imagem(bytes){
  const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes||[]);
  const hex=[...b.slice(0,12)].map(x=>x.toString(16).padStart(2,"0")).join("");
  let formato=null,largura=null,altura=null;
  if(hex.startsWith("89504e47")){ formato="png";
    if(b.length>=24){ const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
      largura=v.getUint32(16); altura=v.getUint32(20); } }
  else if(hex.startsWith("ffd8ff")) formato="jpeg";
  else if(hex.startsWith("47494638")) formato="gif";
  else if(hex.startsWith("52494646")&&hex.slice(16,24)==="57454250") formato="webp";
  else if(hex.startsWith("25504446")) formato="pdf";
  let h=0; for(const x of b) h=((h<<5)-h+x)>>>0;
  return {tipo:"imagem",ok:!!formato,formato,largura,altura,bytes:b.length,
    numero:h,binario:h.toString(2)}; }
function reconhecerTudo(entrada){
  if(entrada instanceof Uint8Array||Array.isArray(entrada)) return imagem(entrada);
  if(entrada&&typeof entrada==="object"&&(isFinite(entrada.lat)||isFinite(entrada.lon)))
    return geografia(entrada);
  const texto=String(entrada||"").trim();
  if(/^-?\d+(?:\.\d+)?[, ]+-?\d+(?:\.\d+)?$/.test(texto)) return geografia(texto);
  if(reconhecerNome){ const n=reconhecerNome(texto);
    if(n.ok) return Object.assign({tipo:"nome"},n); }
  const g=geografia(texto); if(g.ok) return g;
  const tipo=/^https?:\/\//.test(texto)?"link":/\.(mp4|mov|webm)$/i.test(texto)?"video"
    :/\.(mp3|wav|ogg)$/i.test(texto)?"musica":/\.(png|jpe?g|gif|webp)$/i.test(texto)?"imagem"
    :/^-?\d+(?:\.\d+)?$/.test(texto)?"numero":"texto";
  return {tipo,ok:true,conteudo:texto,
    nota:"reconhecido localmente; online soma com os repositorios"}; }
if(typeof module!=="undefined") module.exports={LUGARES,geografia,imagem,reconhecerTudo};

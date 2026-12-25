// K-ONECTOR bola de neve — linkagens mestres em camadas, fala binaria
// compactada. Combinacao nasce da formula na hora (preguicosa), nunca um
// arquivo por combinacao: 1 com 1, 1 com 3, 1 com 7, qualquer combinacao.
"use strict";
const CAMADAS=["conectores-mestres","conexoes","pontes-mestres","pontes","ancoras-mestres","ancoras"];
function binario(texto){ let h=0; const s=String(texto);
  for(let i=0;i<s.length;i++) h=((h<<5)-h+s.charCodeAt(i))>>>0;
  return {numero:h,binario:h.toString(2),fala:h.toString(2).replace(/0/g,"nao ").replace(/1/g,"sim ").trim()}; }
function* combinacoes(nomes,tamanho){ const lista=[...new Set(nomes||[])].sort();
  const k=Math.max(1,Math.min(tamanho||2,lista.length)); const idx=Array.from({length:k},(_,i)=>i);
  while(true){ yield idx.map(i=>lista[i]);
    let p=k-1; while(p>=0&&idx[p]===lista.length-k+p) p--;
    if(p<0) return; idx[p]++; for(let j=p+1;j<k;j++) idx[j]=idx[j-1]+1; } }
function bolaDeNeve(nomes,voltas){ const lista=[...new Set(nomes||[])].sort();
  let total=lista.length; const camadas={};
  for(const c of CAMADAS){ camadas[c]=total; total=total*Math.max(1,lista.length); }
  return {camadas,voltas:voltas||1,repositorios:lista,
    compactado:binario(lista.join("+")+"|"+(voltas||1)),
    regra:"cada volta soma com a anterior, compactado em numero/binario, sem duplicar arquivo"}; }
if(typeof module!=="undefined") module.exports={CAMADAS,binario,combinacoes,bolaDeNeve};

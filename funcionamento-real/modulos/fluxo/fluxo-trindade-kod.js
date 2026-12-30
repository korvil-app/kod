import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="fluxo-trindade-kod",categoria="fluxo",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:fluxo:fluxo-trindade-kod",[]);h.push(registro);salvar("kod:fluxo:fluxo-trindade-kod",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"fluxo trindade kod: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:fluxo:fluxo-trindade-kod",[])}

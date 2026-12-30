import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="chamar-ia-kod",categoria="fluxo",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:fluxo:chamar-ia-kod",[]);h.push(registro);salvar("kod:fluxo:chamar-ia-kod",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"chamar ia kod: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:fluxo:chamar-ia-kod",[])}

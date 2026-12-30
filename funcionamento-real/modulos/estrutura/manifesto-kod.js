import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="manifesto-kod",categoria="estrutura",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:estrutura:manifesto-kod",[]);h.push(registro);salvar("kod:estrutura:manifesto-kod",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"manifesto kod: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:estrutura:manifesto-kod",[])}

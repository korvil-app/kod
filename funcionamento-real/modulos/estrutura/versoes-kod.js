import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="versoes-kod",categoria="estrutura",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:estrutura:versoes-kod",[]);h.push(registro);salvar("kod:estrutura:versoes-kod",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"versoes kod: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:estrutura:versoes-kod",[])}

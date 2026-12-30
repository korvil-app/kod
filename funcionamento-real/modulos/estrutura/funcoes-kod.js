import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="funcoes-kod",categoria="estrutura",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:estrutura:funcoes-kod",[]);h.push(registro);salvar("kod:estrutura:funcoes-kod",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"funcoes kod: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:estrutura:funcoes-kod",[])}

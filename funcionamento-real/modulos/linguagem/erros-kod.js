import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="erros-kod",categoria="linguagem",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:linguagem:erros-kod",[]);h.push(registro);salvar("kod:linguagem:erros-kod",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"erros kod: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:linguagem:erros-kod",[])}

import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="compilar-kod",categoria="linguagem",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:linguagem:compilar-kod",[]);h.push(registro);salvar("kod:linguagem:compilar-kod",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"compilar kod: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:linguagem:compilar-kod",[])}

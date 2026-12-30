import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="selo-korvil",categoria="linguagem",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:linguagem:selo-korvil",[]);h.push(registro);salvar("kod:linguagem:selo-korvil",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"selo korvil: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:linguagem:selo-korvil",[])}

import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="kod-para-js",categoria="traducao",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:traducao:kod-para-js",[]);h.push(registro);salvar("kod:traducao:kod-para-js",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"kod para js: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:traducao:kod-para-js",[])}

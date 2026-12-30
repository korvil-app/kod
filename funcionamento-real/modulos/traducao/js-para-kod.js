import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="js-para-kod",categoria="traducao",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:traducao:js-para-kod",[]);h.push(registro);salvar("kod:traducao:js-para-kod",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"js para kod: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:traducao:js-para-kod",[])}

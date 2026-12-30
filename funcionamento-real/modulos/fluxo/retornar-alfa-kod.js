import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="retornar-alfa-kod",categoria="fluxo",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:fluxo:retornar-alfa-kod",[]);h.push(registro);salvar("kod:fluxo:retornar-alfa-kod",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"retornar alfa kod: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:fluxo:retornar-alfa-kod",[])}

import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="todas-linguagens",categoria="traducao",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:traducao:todas-linguagens",[]);h.push(registro);salvar("kod:traducao:todas-linguagens",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"todas linguagens: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:traducao:todas-linguagens",[])}

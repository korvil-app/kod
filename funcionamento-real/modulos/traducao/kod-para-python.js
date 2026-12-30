import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="kod-para-python",categoria="traducao",dona="K-O.D";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("kod:traducao:kod-para-python",[]);h.push(registro);salvar("kod:traducao:kod-para-python",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"kod para python: "+(texto||"pronto"),registro}}
export function historico(){return ler("kod:traducao:kod-para-python",[])}

/* K-O.D V139 - cerebro binario em camadas (estrutura padrao de
   treinador de IA reescrita propria, gratis, sem modelo alheio).
   Um sinal representa milhares de coisas; cada coisa representa
   outras: combinacoes infinitas, leve, comprimido pelo
   K-ONVERTOR, p/ ALFA (cerebro) treinado pelo K-TP, logicas do
   K-B.D, linguagem do K-O.D, voz do K-ONVERSA, todas juntas. */
(function(g){
"use strict";
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){
 h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function camada(itens){ // muitos -> 1 sinal binario compacto
 var bits=0;itens.forEach(function(x){bits=(bits^hash(String(x)))>>>0;});
 return {sinal:bits.toString(2),itens:itens.length,
  ancora:"kod:"+bits.toString(36)};}
function empilhar(camadas){ // camadas de camadas, sem pesar
 return camada(camadas.map(function(c){return c.ancora||c;}));}
function treinar(registro){ // treinador: frequencia vira peso leve
 var peso=Math.min(9999,(registro.frequencia||0)+1);
 return {ia:registro.ia,assunto:registro.assunto,peso:peso,
  ancora:camada([registro.ia,registro.assunto,peso]).ancora};}
g.KodCerebroBinario={camada:camada,empilhar:empilhar,treinar:treinar};
})(typeof window!=="undefined"?window:globalThis);

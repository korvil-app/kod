// K-ONECTOR nomes — reconhecimento de conhecimento de nome, sem erro.
// Nome certo e o do dono; apelido/erro de voz volta para o nome certo.
// Nao inventar nome: repo novo entra com o nome que esta no GitHub.
"use strict";
const NOMES = {
  "korvil-app":{nome:"KORVIL",funcao:"aplicativo principal"},
  "genesis":{nome:"GENESIS",funcao:"criacao ideias prompts"},
  "alfa":{nome:"ALFA",funcao:"cabeca cerebro memoria mentalidade inteligencia conhecimento"},
  "armageddon":{nome:"ARMAGEDOM",funcao:"armagedom"},
  "sok":{nome:"S.O.K",funcao:"sistema operacional"},
  "kor":{nome:"K-O.R",funcao:"video imagem foto monitores cameras"},
  "klone":{nome:"K-LONE",funcao:"ouvidos recria publico sem plagio"},
  "konversa":{nome:"K-ONVERSA",funcao:"voz comunicacao interacao"},
  "kod":{nome:"K-O.D",funcao:"linguagem universal CoreView"},
  "kbd":{nome:"K-B.D",funcao:"logicas algoritmos dados codigo"},
  "komfome":{nome:"K-OMFOME",funcao:"so comida"},
  "kai":{nome:"K-A.I",funcao:"pensamento prompts delega"},
  "keditor":{nome:"K-EDITOR",funcao:"edita imagem video"},
  "apocalipse":{nome:"APOCALIPSE",funcao:"apocalipse"},
  "omega":{nome:"OMEGA",funcao:"executa conclui"},
  "forja":{nome:"FORJA",funcao:"gera constroi"},
  "ktp":{nome:"K-TP",funcao:"treino setor fora do corpo"},
  "kloja":{nome:"K.L",funcao:"so vende"},
  "kl":{nome:"K.L",funcao:"so vende"},
  "kafortunado":{nome:"K-AFORTUNADO",funcao:"financas"},
  "kalma":{nome:"K-ALMA",funcao:"saude beleza"},
  "kuantus":{nome:"K-UANTUS",funcao:"kuantus"},
  "sistemak":{nome:"SISTEMA K",funcao:"docs servicos"}
};
const APELIDOS = {"connector":"K-ONECTOR","conector":"K-ONECTOR","konector":"K-ONECTOR",
  "k-conector":"K-ONECTOR","k-connector":"K-ONECTOR","code":"K-O.D","coreview":"K-O.D",
  "conversa":"K-ONVERSA","editor":"K-EDITOR","clone":"K-LONE","lone":"K-LONE",
  "omfome":"K-OMFOME","genesis":"GENESIS","gênesis":"GENESIS","alfa":"ALFA","alpha":"ALFA"};
function reconhecer(entrada){
  const bruto=String(entrada||"").trim();
  const chave=bruto.toLowerCase().replace(/^korvil-app\//,"");
  if(NOMES[chave]) return {ok:true,repositorio:chave,nome:NOMES[chave].nome,funcao:NOMES[chave].funcao};
  if(APELIDOS[chave]) return {ok:true,repositorio:null,nome:APELIDOS[chave],funcao:"reconhecido pelo apelido"};
  for(const repo of Object.keys(NOMES))
    if(NOMES[repo].nome.toLowerCase()===chave)
      return {ok:true,repositorio:repo,nome:NOMES[repo].nome,funcao:NOMES[repo].funcao};
  return {ok:false,repositorio:chave||null,nome:bruto,funcao:"nome novo, entra como esta no GitHub, sem inventar"};
}
if(typeof module!=="undefined") module.exports={NOMES,APELIDOS,reconhecer};

// ESCRITUARIO (dono do histórico e do calendário, livro/dicionário
// A–Z, todos os registros) via K-ONECTOR — CALENDÁRIO DA LINHA DO
// TEMPO DAS EVOLUÇÕES (V134). Ele salva e organiza cada um dentro
// dos dados e informações do ESCRITUARIO; a cada coisa de cada
// calendário e histórico, envia compactado para os prompts normais
// e para os mestres dentro do GENESIS, que atualiza mantendo as
// atualizações totais e repassa nos fluxos, juntando com a próxima
// linha do tempo.
// Regra do Criador (25/12/2026), arquivo próprio, sem duplicar:
// histórico total por camadas DENTRO DE CADA repositório (o trabalho
// real fica na IA dona; âncoras leves linkam tudo pelo K-ONECTOR,
// sem pesar um repositório só nem mostrar código inteiro no histórico).
//
// Camadas, de frente para trás, organizado automático e comprimido:
//   ano > fase > mês > semana (domingo 1h a sábado 00h) > dia
//       > hora (1h da madrugada até 00h) > âncora de cada 3 em 3 min
// Fases: jan+fev = fase 1; mar–mai = fase 2; jun–ago = fase 3;
// set–nov = fase 4; dezembro = refinamento total de jan–nov +
// evolução universal para o próximo ano começar novo ciclo em
// janeiro com novos objetivos/metas usando essa evolução universal.
// Aos poucos cada coisa feita é compactada/convertida leve, resumida
// pelos conectores do K-ONECTOR, sem quebrar nem travar: no histórico
// só a âncora resumida (hash + resumo + link do arquivo real), nunca
// o código inteiro. O que cada IA evolui entra em uso pelas outras
// no ciclo seguinte (campo "usa" com as âncoras anteriores de todas).
"use strict";
const MESES = ["janeiro","fevereiro","marco","abril","maio","junho",
  "julho","agosto","setembro","outubro","novembro","dezembro"];
function faseDoMes(mes) { // mes 1..12
  if (mes <= 2) return "fase-1";
  if (mes <= 5) return "fase-2";
  if (mes <= 8) return "fase-3";
  if (mes <= 11) return "fase-4";
  return "dezembro-refinamento";
}
function semanaDoMes(d) { // domingo a sábado, dentro do mês
  const primeiro = new Date(d.getFullYear(), d.getMonth(), 1);
  return Math.floor((d.getDate() - 1 + primeiro.getDay()) / 7) + 1;
}
function pad(n) { return (n < 10 ? "0" : "") + n; }
// Caminho do arquivo da hora dentro do repositório de cada IA.
// Principal (korvil-app) fica em versoes/historico/...; os outros
// em historico/... na raiz do repositório deles.
function caminhoHora(repo, d) {
  const base = (repo === "korvil-app" ? "versoes/historico/" : "historico/")
    + d.getFullYear() + "/" + faseDoMes(d.getMonth() + 1) + "/"
    + pad(d.getMonth() + 1) + "-" + MESES[d.getMonth()]
    + "/semana-" + semanaDoMes(d) + "/"
    + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
    + "/hora-" + pad(d.getHours()) + ".json";
  return base;
}
function slot3min(d) { // alinhado: :00 :03 :06 ... :57
  return pad(d.getHours()) + ":" + pad(Math.floor(d.getMinutes() / 3) * 3);
}
const REGRA = {
  historico: "dentro de cada repositorio, por camadas, ancoras leves",
  dono: "ESCRITUARIO (livro/dicionario A-Z, todos os registros): salva e organiza cada um nos dados dele",
  genesis: "ESCRITUARIO envia compactado p/ prompts normais e mestres do GENESIS; GENESIS atualiza mantendo atualizacoes totais e repassa nos fluxos juntando com a proxima linha do tempo",
  camadas: ["ano","fase","mes","semana-domingo-a-sabado","dia",
    "hora-1h-ate-00h","ancora-3-em-3-min"],
  fases: {"fase-1":"janeiro+fevereiro","fase-2":"marco a maio",
    "fase-3":"junho a agosto","fase-4":"setembro a novembro",
    "dezembro-refinamento":"refinamento total jan-nov + evolucao " +
      "universal p/ proximo ano comecar novo ciclo em janeiro"},
  compactacao: "aos poucos, leve, resumido pelo K-ONECTOR, sem " +
    "quebrar nem travar; historico so ancora, codigo real no arquivo dela",
  uso: "o que cada uma evolui entra em uso pelas outras no ciclo seguinte"
};
if (typeof module !== "undefined")
  module.exports = {MESES, faseDoMes, semanaDoMes, caminhoHora, slot3min, REGRA};

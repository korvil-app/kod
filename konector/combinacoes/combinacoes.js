// Combinações — função universal do konector (linguagem KOD).
// Combina funções, IAs, APIs, repositórios e arquivos em qualquer mistura
// universal: qualquer nome com qualquer nome, qualquer função com qualquer
// função, tudo ao mesmo tempo, cada um na sua função.
// REGRA: TODAS acompanham todos os acontecimentos e todas podem usar a
// função de cada uma. Se uma usar uma função com outra, vira uma combinação;
// com outra e mais outra, vira outra combinação — sem excluir as outras, só
// adicionando mais combinações diferentes: combinações ACUMULAM, nunca
// substituem nem apagam. Cada função e cada arquivo fica dentro do seu
// próprio repositório; o konector só chama/ativa essa função de conexão, já
// automático para sempre: ativação permanente, não precisa reativar.
// UNIVERSAL: serve para qualquer IA, API, repositório, arquivo e função,
// com reconhecimento automático. Nenhuma chave aqui: só nomes.
(function (global) {
  "use strict";

  var lista = [];   // combinações guardadas: só cresce, nunca apaga
  var eventos = []; // acontecimentos registrados para todas

  function chaveDe(nomes, funcao) {
    return (nomes || []).slice().sort().join("+") + "|" + funcao;
  }

  // Gera a combinação do conjunto de IAs+função e guarda na lista sem
  // apagar as anteriores. Repetir o mesmo conjunto não duplica nem apaga.
  function combinar(nomes, funcao, todas) {
    var conjunto = (nomes || []).slice();
    var combinacao = { ias: conjunto, funcao: funcao,
      linhaKod: conjunto[0] + " K-konector " + conjunto.slice(1).join(" ") + " [" + funcao + "]",
      ativacaoPermanente: true };
    if (!lista.some(function (c) { return chaveDe(c.ias, c.funcao) === chaveDe(conjunto, funcao); })) {
      lista.push(combinacao);
    }
    registrarEvento("combinação gerada: " + combinacao.linhaKod, todas || conjunto);
    return combinacao;
  }

  // Todo acontecimento é registrado para TODAS acompanharem.
  function registrarEvento(evento, todas) {
    var registro = { evento: evento, para_todas: (todas || []).slice() };
    eventos.push(registro);
    return registro;
  }

  function combinacoes(nomes, funcoes) {
    var saida = [];
    (nomes || []).forEach(function (n) {
      (funcoes || []).forEach(function (f) {
        saida.push({ funcao: "combinacoes", nome: n, usa: f, conectado: true,
                     ativacaoPermanente: true });
      });
    });
    return saida;
  }

  var api = { nome: "combinacoes", titulo: "Combinações", executar: combinacoes,
              combinar: combinar, registrarEvento: registrarEvento,
              lista: function () { return lista.slice(); },
              eventos: function () { return eventos.slice(); },
              ativacaoPermanente: true };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Konector_combinacoes = api;
})(typeof window !== "undefined" ? window : globalThis);

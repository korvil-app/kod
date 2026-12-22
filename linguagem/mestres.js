// KOD linguagem — mestres compactados. Uma letra/palavra/sinal = simbolo mestre
// de milhares: cada mestre tem outros mestres, funcoes e execucoes.
// Padrao de todo mestre: preferencias, objetivos, verbos, palavras-chave.
// Cada evolucao resume/compacta a logica ao maximo. Sem numero fixo.
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  raiz.KorvilMestresKod = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  var VAZIAS = { de:1,a:1,o:1,e:1,que:1,para:1,pra:1,com:1,um:1,uma:1,os:1,as:1,do:1,da:1,no:1,na:1,em:1,se:1,ao:1 };
  function limpo(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
  function palavras(t){return limpo(t).split(/[^a-z0-9]+/).filter(function(p){return p&&!VAZIAS[p];});}
  function unico(a){var v={},r=[];a.forEach(function(x){if(x&&!v[x]){v[x]=1;r.push(x);}});return r;}
  // Mestre: simbolo curto guarda o amplo. Filhos sao mestres tambem.
  function mestre(simbolo, dados) {
    dados = dados || {};
    return { s: simbolo, p: unico(dados.preferencias||[]), o: unico(dados.objetivos||[]),
      v: unico(dados.verbos||[]), c: unico(dados.chaves||[]),
      f: dados.filhos || {}, x: dados.execucao || null, n: dados.nivel || 0 };
  }
  var MESTRES = {
    "K": mestre("K", { objetivos:["korvil tudo junto"], verbos:["executar","evoluir"],
      chaves:["korvil","sistema","corpo"], filhos:{
        "A": mestre("A",{objetivos:["alfa cerebro"],verbos:["pensar","lembrar","aprender"],chaves:["alfa","cerebro","memoria","inteligencia","conhecimento"]}),
        "C": mestre("C",{objetivos:["konversa conversa"],verbos:["ouvir","interpretar","entender","falar"],chaves:["konversa","voz","boca","audicao","conversa"]}),
        "L": mestre("L",{objetivos:["logica kbd"],verbos:["logicar","interpretar"],chaves:["kbd","logica","dados"]}),
        "T": mestre("T",{objetivos:["treinamento ktp professor"],verbos:["treinar","ensinar","avaliar"],chaves:["ktp","treino","aula","professor"]}),
        "!": mestre("!",{objetivos:["executar agora"],verbos:["criar","fazer","mostrar","organizar"],chaves:["agora","faz","cria","executa"]}),
        "?": mestre("?",{objetivos:["perguntar entender"],verbos:["perguntar","explicar"],chaves:["como","qual","onde","quando","porque"]})
      }})
  };
  // Registrar mestre novo: entra sozinho, combinacoes crescem sem reescrever.
  function registrar(simbolo, dados, pai) {
    var m = mestre(simbolo, dados); (pai ? pai.f : MESTRES)[simbolo] = m; return m;
  }
  // Expandir: simbolo vira milhares por combinacao preguiçosa, sem guardar tudo.
  function* expandir(m, prefixo) {
    prefixo = prefixo || m.s;
    yield { caminho: prefixo, verbos: m.v, chaves: m.c, objetivos: m.o };
    for (var k in m.f) {
      var filho = m.f[k];
      for (var v of m.v.length ? m.v : [""]) {
        yield { caminho: prefixo + k, verbo: v, chaves: unico(m.c.concat(filho.c)) };
      }
      yield* expandir(filho, prefixo + k);
    }
  }
  function contarCombinacoes(m) {
    var total = 1 + m.v.length * Math.max(1, m.c.length);
    for (var k in m.f) total += contarCombinacoes(m.f[k]) * Math.max(1, m.v.length);
    return total; // logica, nao teto: cresce a cada mestre novo
  }
  // Compactar: frase repetida vira simbolo; logica menor a cada evolucao.
  function compactar(texto, dicionario) {
    dicionario = dicionario || {};
    var ps = palavras(texto), freq = {};
    ps.forEach(function(p){ freq[p] = (freq[p]||0)+1; });
    var chaves = unico(ps).sort(function(a,b){return (freq[b]-freq[a])||a.localeCompare(b);});
    chaves.forEach(function(p){ if (!dicionario[p]) dicionario[p] = p[0].toUpperCase() + Object.keys(dicionario).length; });
    return { simbolos: chaves.map(function(p){return dicionario[p];}), chaves: chaves,
      dicionario: dicionario, tamanhoAntes: String(texto||"").length,
      tamanhoDepois: chaves.map(function(p){return dicionario[p];}).join(" ").length };
  }
  // Ler fala/texto e achar os mestres acionados.
  function ler(texto) {
    var ps = palavras(texto), achados = [];
    function varrer(m, caminho) {
      var bate = m.c.filter(function(c){ return ps.indexOf(c) >= 0; });
      var verbos = m.v.filter(function(v){ return ps.indexOf(v) >= 0; });
      if (bate.length || verbos.length) achados.push({ caminho: caminho, simbolo: m.s,
        chaves: bate, verbos: verbos, objetivos: m.o, preferencias: m.p });
      for (var k in m.f) varrer(m.f[k], caminho + k);
    }
    for (var k in MESTRES) varrer(MESTRES[k], k);
    return { texto: texto, palavras: ps, mestres: achados,
      comando: (String(texto||"").match(/K-\s*([\s\S]*?)\s*K-/i)||[])[1] || null };
  }
  return { mestres: MESTRES, mestre: mestre, registrar: registrar, expandir: expandir,
    contarCombinacoes: contarCombinacoes, compactar: compactar, ler: ler, palavras: palavras };
});

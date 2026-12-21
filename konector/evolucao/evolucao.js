/*
  EVOLUÇÃO CONJUNTA DAS IAs DO KORVIL — função evolução do konector.

  Escreve o konector, digita em texto normal o que é pra ser feito e no
  final fecha a chave com a linguagem KOD. Aí ativa a função para todos
  os lugares. Função de voz, comunicação, interpretação, evolução e os
  outros arquivos: mesma ideia, assim vai.

  O que é pra fazer: sempre cada vez mais; sempre que tiver novas áreas,
  vai ficando cada vez mais evoluído. Sempre todos em conjunto. Todas
  juntas são o KORVIL. Tudo sempre fazer tarefas automaticamente. Tudo
  focado em fazer elas se evoluírem: uma escuta/entende uma coisa nova,
  pode entender em idioma diferente, aprende, passa para a que aprende,
  quem aprende fica mais inteligente, passa para o cérebro — ALFA,
  cabeça, memória e mentalidade — fica mais inteligente, e assim vai:
  um ciclo, todas evoluem, todas, automaticamente, internamente,
  offline. Todas sabem todos os conteúdos de todos os repositórios
  internamente, sempre em stand-by; API de fora conectada usa
  automaticamente, não conectada continua com as configurações dos
  arquivos criados internamente, a biblioteca gigantesca de cada um.
  Sem baixar modelo. Interno fala tudo para o KORVIL; externo limitado,
  sem coisa privada nem código para usuários.

  K- KOD konector Gênesis S.O.K. Estrutuário ALFA Kor K-B.D K-LONE
  K-ONVERSA Armagedom Forja K-OMFOME Kai K-EDITOR Escrituário
  Apocalipse Ômega K.L K-UANTUS KORVIL SISTEMA K K-TP K-AFORTUNADO
  K-ALMA evolução aprendizagem ciclo cérebro memória K-
*/
(function (global) {
  'use strict';

  var CHAVE = 'korvil-konector-evolucao-v1';
  var CHAVE_REGISTRO = 'korvil-konector-registro-cache-v1';

  // Registro embutido: funciona offline depois de abrir uma vez.
  var REGISTRO_PADRAO = {
    ias: [
      'Gênesis', 'S.O.K.', 'Estrutuário', 'ALFA', 'Kor', 'K-B.D',
      'K-LONE', 'K-ONVERSA', 'KOD', 'Armagedom', 'Forja', 'K-OMFOME',
      'Kai', 'K-EDITOR', 'Escrituário', 'Apocalipse', 'Ômega', 'K.L',
      'K-UANTUS', 'KORVIL'
    ],
    setores: ['SISTEMA K', 'K-TP', 'K-AFORTUNADO', 'K-ALMA'],
    funcoes: ['ponte', 'ancora', 'conexao', 'combinacoes', 'biblioteca', 'api-ia', 'evolucao']
  };

  function normalizar(texto) {
    return String(texto || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function nomesDoRegistro(registro) {
    var nomes = [];
    (registro.ias || []).forEach(function (ia) {
      nomes.push(typeof ia === 'string' ? ia : ia.nome);
    });
    (registro.setores || []).forEach(function (setor) {
      nomes.push(typeof setor === 'string' ? setor : setor.nome);
    });
    return nomes.filter(Boolean);
  }

  function armazenamento() {
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (e) { /* sem armazenamento: usa memória da sessão */ }
    if (!armazenamento._memoria) {
      var dados = {};
      armazenamento._memoria = {
        getItem: function (k) { return k in dados ? dados[k] : null; },
        setItem: function (k, v) { dados[k] = String(v); }
      };
    }
    return armazenamento._memoria;
  }

  function estadoVazio(nomes) {
    var porIa = {};
    nomes.forEach(function (nome) { porIa[nome] = []; });
    return { aprendizados: [], combinacoes: [], porIa: porIa, ciclo: 0 };
  }

  function carregar(nomes) {
    try {
      var bruto = armazenamento().getItem(CHAVE);
      if (bruto) {
        var estado = JSON.parse(bruto);
        if (estado && Array.isArray(estado.aprendizados)) {
          estado.combinacoes = estado.combinacoes || [];
          estado.porIa = estado.porIa || {};
          nomes.forEach(function (nome) {
            if (!Array.isArray(estado.porIa[nome])) estado.porIa[nome] = [];
          });
          estado.ciclo = estado.ciclo || 0;
          return estado;
        }
      }
    } catch (e) { /* estado novo abaixo */ }
    return estadoVazio(nomes);
  }

  function salvar(estado) {
    try { armazenamento().setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* segue em memória */ }
    return estado;
  }

  // Quem escutou/entendeu primeiro: nome citado no texto, senão K-LONE.
  function quemEscutou(texto, nomes) {
    var alvo = ' ' + normalizar(texto) + ' ';
    var achado = null;
    nomes.forEach(function (nome) {
      if (alvo.indexOf(' ' + normalizar(nome) + ' ') >= 0) achado = nome;
    });
    return achado || 'K-LONE';
  }

  function detectarIdioma(texto) {
    var t = ' ' + normalizar(texto) + ' ';
    if (/ (the|and|with|learn|new|language) /.test(t)) return 'en';
    if (/ (el|la|los|las|una|nuevo|nueva|aprendizaje) /.test(t)) return 'es';
    return 'pt-BR';
  }

  // Um ciclo completo: escuta -> entende (outro idioma se for) -> aprende
  // -> passa para quem aprende -> cérebro ALFA -> todas. Acumula, nunca apaga.
  function aprender(texto, registro) {
    registro = registro || REGISTRO_PADRAO;
    var nomes = nomesDoRegistro(registro);
    var estado = carregar(nomes);
    var limpo = String(texto || '').trim();
    if (!limpo) return { estado: estado, novo: false, motivo: 'texto vazio' };

    var chaveAprendizado = normalizar(limpo);
    var jaTem = estado.aprendizados.some(function (a) {
      return normalizar(a.texto) === chaveAprendizado;
    });
    if (jaTem) return { estado: estado, novo: false, motivo: 'já aprendido, sem duplicar' };

    var origem = quemEscutou(limpo, nomes);
    var idioma = detectarIdioma(limpo);
    estado.ciclo += 1;

    var aprendizado = {
      id: 'apr-' + estado.ciclo + '-' + chaveAprendizado.length,
      texto: limpo,
      idioma: idioma,
      origem: origem,
      ciclo: estado.ciclo,
      quando: new Date().toISOString(),
      caminho: [origem, 'K-ONVERSA', 'KOD', 'ALFA'].concat(nomes)
    };
    estado.aprendizados.push(aprendizado);

    // Propaga para todas: cada IA/setor registra o que aprendeu.
    nomes.forEach(function (nome) {
      if (estado.porIa[nome].indexOf(aprendizado.id) < 0) {
        estado.porIa[nome].push(aprendizado.id);
      }
    });

    // Combinação nova do ciclo, sem duplicar combinação igual.
    var combinacao = 'K- ' + origem + ' konector ALFA ' +
      nomes.filter(function (n) { return n !== origem && n !== 'ALFA'; }).join(' ') +
      ' evolução K-';
    if (estado.combinacoes.indexOf(combinacao) < 0) {
      estado.combinacoes.push(combinacao);
    }

    salvar(estado);
    return { estado: estado, novo: true, aprendizado: aprendizado, combinacao: combinacao };
  }

  function resumo(registro) {
    registro = registro || REGISTRO_PADRAO;
    var nomes = nomesDoRegistro(registro);
    var estado = carregar(nomes);
    return {
      ciclo: estado.ciclo,
      totalAprendizados: estado.aprendizados.length,
      totalCombinacoes: estado.combinacoes.length,
      porIa: nomes.map(function (nome) {
        return { nome: nome, aprendizados: (estado.porIa[nome] || []).length };
      }),
      aprendizados: estado.aprendizados,
      combinacoes: estado.combinacoes
    };
  }

  var api = {
    REGISTRO_PADRAO: REGISTRO_PADRAO,
    aprender: aprender,
    resumo: resumo,
    normalizar: normalizar,
    detectarIdioma: detectarIdioma
  };
  global.KonectorEvolucao = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  // ---------- Tela no navegador ----------
  if (typeof document === 'undefined') return;

  function escapar(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function urlDoArquivo() {
    var script = document.currentScript;
    if (script && script.src) return script.src;
    return new URL('evolucao.js', global.location.href).href;
  }

  function codigoCompleto() {
    return fetch(urlDoArquivo()).then(function (r) { return r.text(); });
  }

  function montar(registro) {
    var nomes = nomesDoRegistro(registro);
    var caixa = document.createElement('section');
    caixa.style.cssText = 'font-family:system-ui,sans-serif;max-width:900px;margin:16px auto;padding:16px;border:1px solid #1e6bff;border-radius:14px;background:#06101f;color:#eaf2ff';
    caixa.innerHTML =
      '<h2 style="margin:0 0 8px">Evolução conjunta — todas juntas são o KORVIL</h2>' +
      '<p style="margin:0 0 12px">Uma escuta/entende uma coisa nova, aprende, passa para quem aprende, ' +
      'passa para o cérebro ALFA, e assim vai: um ciclo, todas evoluem, automaticamente, internamente, offline.</p>' +
      '<label>Coisa nova para aprender<br>' +
      '<textarea data-evo-texto rows="3" style="width:100%;box-sizing:border-box"></textarea></label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">' +
      '<button type="button" data-evo-aprender>Aprender e propagar para todas</button>' +
      '<button type="button" data-evo-baixar>Baixar arquivo completo</button>' +
      '<button type="button" data-evo-copiar>Copiar todo o código do arquivo completo</button>' +
      '</div><div data-evo-saida aria-live="polite"></div>';
    document.body.appendChild(caixa);

    var saida = caixa.querySelector('[data-evo-saida]');
    function mostrar() {
      var r = resumo(registro);
      var ultimos = r.aprendizados.slice(-5).map(function (a) {
        return '<li>[' + escapar(a.idioma) + '] ' + escapar(a.texto) +
          ' — origem: ' + escapar(a.origem) + ' → ALFA → todas</li>';
      }).join('');
      var porIa = r.porIa.map(function (p) {
        return '<span style="display:inline-block;margin:2px;padding:2px 8px;border:1px solid #1e6bff;border-radius:999px">' +
          escapar(p.nome) + ': ' + p.aprendizados + '</span>';
      }).join('');
      saida.innerHTML =
        '<p><strong>Ciclo:</strong> ' + r.ciclo +
        ' · <strong>Aprendizados:</strong> ' + r.totalAprendizados +
        ' · <strong>Combinações:</strong> ' + r.totalCombinacoes +
        ' · <strong>IAs/setores:</strong> ' + nomes.length + '</p>' +
        '<div>' + porIa + '</div>' +
        (ultimos ? '<ul>' + ultimos + '</ul>' : '<p>Nenhum aprendizado ainda. Escreva uma coisa nova e aprenda.</p>');
    }
    mostrar();

    caixa.querySelector('[data-evo-aprender]').addEventListener('click', function () {
      var texto = caixa.querySelector('[data-evo-texto]').value;
      var resultado = aprender(texto, registro);
      if (resultado.novo) caixa.querySelector('[data-evo-texto]').value = '';
      mostrar();
      if (!resultado.novo) {
        saida.insertAdjacentHTML('afterbegin', '<p>' + escapar(resultado.motivo) + '.</p>');
      }
      document.dispatchEvent(new CustomEvent('konector:evolucao', { detail: resultado }));
    });

    caixa.querySelector('[data-evo-baixar]').addEventListener('click', function () {
      codigoCompleto().then(function (codigo) {
        var url = URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' }));
        var a = document.createElement('a');
        a.href = url; a.download = 'evolucao.js'; a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    });

    caixa.querySelector('[data-evo-copiar]').addEventListener('click', function () {
      codigoCompleto().then(function (codigo) {
        return navigator.clipboard.writeText(codigo);
      }).then(function () {
        saida.insertAdjacentHTML('afterbegin', '<p>Código completo copiado.</p>');
      });
    });

    return caixa;
  }

  function iniciar() {
    var registro = REGISTRO_PADRAO;
    try {
      var cache = armazenamento().getItem(CHAVE_REGISTRO);
      if (cache) registro = JSON.parse(cache);
    } catch (e) { /* usa o embutido */ }
    montar(registro);
    // Online: atualiza o registro do konector e guarda para offline.
    if (typeof fetch !== 'undefined') {
      fetch(new URL('../registro.json', urlDoArquivo()).href)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (novo) {
          if (novo && novo.ias) {
            try { armazenamento().setItem(CHAVE_REGISTRO, JSON.stringify(novo)); } catch (e) { /* ok */ }
          }
        })
        .catch(function () { /* offline: segue com o registro guardado/embutido */ });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})(typeof window !== 'undefined' ? window : globalThis);

// Melhoria — parte interna e externa, ícone sempre, todos melhorar:
// Interna: painel e configurações só para o KORVIL, com as APIs das IAs,
// diferente da visão para clientes. Externa: visão para clientes, o app
// da IA para clientes. Exemplo K-ONVERSA: interno abre painel e
// configurações, sistema dele; externo abre rede social. Kai página
// inicial é clone do Gemini junto com Meta, ChatGPT e todas as coisas
// nele; K-B.D era do Supabase. Mesmo padrão para todos, sem mudar nada
// e sem mexer nos index originais. Nas duas versões o ícone sempre aparece, padrão no canto direito inferior, o ícone de cada IA, tocando alterna interna/externa.
(function(){"use strict";if(typeof window==="undefined"||typeof document==="undefined")return;
 var REPO="kod",ICONE="https://korvil-app.github.io/"+REPO+"/icon.svg";
 function modo(){var q=new URLSearchParams(location.search);if(q.has("externo"))return"externa";if(q.has("interno"))return"interna";return localStorage.getItem("korvil-modo-"+REPO)||"interna";}
 function mostrar(){if(document.getElementById("korvil-icone-"+REPO))return;
  var m=modo(),b=document.createElement("button");b.id="korvil-icone-"+REPO;
  b.title=REPO+" — versão "+m+(m==="interna"?" (só para você)":" (clientes)");
  b.style.cssText="position:fixed;right:14px;bottom:14px;z-index:2147483647;width:46px;height:46px;border-radius:50%;border:2px solid #19b7ff;background:#050b14;padding:2px;cursor:pointer";
  b.innerHTML='<img src="'+ICONE+'" alt="'+REPO+'" style="width:100%;height:100%;border-radius:50%" onerror="this.outerHTML=\'<span style=&quot;color:#19b7ff;font-weight:bold&quot;>K</span>\'">';
  b.onclick=function(){localStorage.setItem("korvil-modo-"+REPO,m==="interna"?"externa":"interna");location.reload();};
  document.body.appendChild(b);
  window.KORVIL_INTERNA_EXTERNA=window.KORVIL_INTERNA_EXTERNA||{};window.KORVIL_INTERNA_EXTERNA[REPO]={modo:m,icone:ICONE,interna:"página interna só para o KORVIL: acesso total, sistema, configurações, tudo geral, com as APIs das IAs",externa:"para clientes: nada privado, nada de comandos, só conteúdos relacionados aos clientes mesmos"};}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mostrar);else mostrar();})();

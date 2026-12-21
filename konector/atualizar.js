// atualizar.js — atualização automática permanente do konector.
// KOD K-konector atualizar
// Relista os repositórios públicos das contas korvil-app e sistemak e os
// nomes/caminhos dos arquivos de cada um (só nomes, nenhum conteúdo,
// nenhuma chave), regenera registro-arquivos.json e registro.json só
// ADICIONANDO o que é novo: nunca apaga nomes, combinações nem eventos
// existentes; se algo sumir de um repositório, fica marcado em "sumidos",
// não excluído do registro. Sem token do usuário: roda com a API pública;
// no GitHub Actions usa o token automático do próprio Actions, se houver.
"use strict";
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
const CONTAS = ["korvil-app", "sistemak"];

async function api(url) {
  const headers = { "User-Agent": "konector-kod", Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(url + " -> HTTP " + r.status);
  return r.json();
}

function lerJson(nome, padrao) {
  try { return JSON.parse(fs.readFileSync(path.join(DIR, nome), "utf8")); }
  catch (e) { return padrao; }
}

async function listarRepositorios() {
  const repos = [];
  for (const conta of CONTAS) {
    const lista = await api("https://api.github.com/users/" + conta + "/repos?per_page=100&type=owner");
    for (const r of lista) repos.push({ completo: r.full_name, branch: r.default_branch || "main" });
  }
  return repos.sort((a, b) => a.completo.localeCompare(b.completo));
}

async function listarArquivos(repo) {
  const arvore = await api("https://api.github.com/repos/" + repo.completo +
    "/git/trees/" + encodeURIComponent(repo.branch) + "?recursive=1");
  return {
    commit: arvore.sha || "",
    arquivos: (arvore.tree || []).filter(n => n.type === "blob").map(n => n.path).sort(),
    truncado: !!arvore.truncated
  };
}

async function atualizar() {
  const antigo = lerJson("registro-arquivos.json", { repositorios: {} });
  const repos = await listarRepositorios();
  const repositorios = {};
  const novos = [];
  let total = 0;

  for (const repo of repos) {
    const atual = await listarArquivos(repo);
    const antes = (antigo.repositorios && antigo.repositorios[repo.completo]) || { arquivos: [] };
    const conjunto = new Set(antes.arquivos || []);
    for (const arq of atual.arquivos) {
      if (!conjunto.has(arq)) { conjunto.add(arq); novos.push(repo.completo + "/" + arq); }
    }
    const sumidos = (antes.arquivos || []).filter(a => !atual.arquivos.includes(a));
    const arquivos = Array.from(conjunto).sort();
    repositorios[repo.completo] = {
      branch: repo.branch,
      commit: atual.commit,
      total: arquivos.length,
      arquivos,
      sumidos
    };
    total += arquivos.length;
    console.log(repo.completo, arquivos.length, "arquivos");
  }
  // Repositório que existia no registro e não veio na lista: mantém, marcado.
  for (const nome of Object.keys(antigo.repositorios || {})) {
    if (!repositorios[nome]) {
      repositorios[nome] = Object.assign({}, antigo.repositorios[nome], { sumidos: antigo.repositorios[nome].arquivos || [] });
      total += repositorios[nome].total || 0;
    }
  }

  const agora = new Date().toISOString();
  const registroArquivos = {
    nome: "registro-arquivos",
    descricao: "Nomes/caminhos de todos os arquivos de cada repositório, implantados dentro do konector: só nomes, nenhum conteúdo, nenhuma chave, nenhum token. Não precisa colocar o nome do konector em cada arquivo de cada repositório: os nomes dos repositórios e dos arquivos ficam aqui dentro, e é este arquivo que conecta. Atualização automática permanente: tudo que for adicionado nos repositórios entra sozinho, sempre atualizando, sem apagar nada. Busca offline depois de abrir uma vez (cache do sw.js).",
    gerado_em: agora,
    total_repositorios: Object.keys(repositorios).length,
    total_arquivos: total,
    ultimos_novos: novos,
    repositorios
  };
  fs.writeFileSync(path.join(DIR, "registro-arquivos.json"), JSON.stringify(registroArquivos));

  // registro.json: só adiciona repositório novo e evento; nunca apaga.
  const registro = lerJson("registro.json", {});
  registro.repositorios = registro.repositorios || [];
  const reposNovos = Object.keys(repositorios).filter(r => !registro.repositorios.includes(r));
  registro.repositorios = registro.repositorios.concat(reposNovos).sort();
  registro.atualizacao_automatica = {
    permanente: true,
    intervalo: "de hora em hora pelo GitHub Actions e ao abrir a página online",
    contas: CONTAS,
    regra: "sempre ativa e adiciona automaticamente todas as coisas novas que forem adicionadas nos repositórios, sempre atualizando; nunca apaga nomes, combinações nem eventos; o que sumir fica marcado em sumidos",
    linha: "KOD K-konector atualizar",
    ultima_atualizacao: agora,
    ultimos_novos: novos.length
  };
  if (novos.length || reposNovos.length) {
    registro.eventos = registro.eventos || [];
    const todas = (registro.ias || []).map(i => i.nome).concat(registro.setores || []);
    registro.eventos.push({
      evento: "atualização automática do konector: " + novos.length + " arquivo(s) novo(s)" +
        (reposNovos.length ? ", repositório(s) novo(s): " + reposNovos.join(", ") : ""),
      para_todas: todas,
      em: agora
    });
  }
  fs.writeFileSync(path.join(DIR, "registro.json"), JSON.stringify(registro, null, 1));

  console.log("TOTAL", registroArquivos.total_repositorios, "repositórios,",
    total, "nomes de arquivos,", novos.length, "novos");
  return registroArquivos;
}

if (require.main === module) {
  atualizar().catch(e => { console.error(e); process.exit(1); });
}
module.exports = { atualizar, listarRepositorios, listarArquivos };

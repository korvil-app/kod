// camadas.js — konector universal em camadas (kod/konector)
// universal > repositorios > conectores mestres > conexoes > pontes > ancoras
// Numeros sao so exemplo, nunca numero travado: tudo e calculado da lista
// viva de repositorios/arquivos/IAs. Nenhum arquivo por combinacao: a
// combinacao e gerada na hora pela formula das camadas, a partir dos nomes
// exatos; cada ancora e uma palavra/comando so.
// Comando kod de reconhecimento/atualizacao automatica:
//   K- kod konector atualizar K-
// (relista repositorios/arquivos/IAs, reconhece o que entrou de novo,
//  interliga dentro de todos e devolve as quantidades atuais calculadas)
// Uso: quantidadesCamadas(n) | resolverAncora(nomes, "kai/konversa/falar")
//      reconhecerNovos(antes, depois) | listaViva(fetchFn, contas)
"use strict";
const CAMADAS = ["universal","repositorios","conectores-mestres","conexoes","pontes","ancoras"];
const _cache = new Map();
function quantidadesCamadas(n) {
  n = Math.max(0, Math.floor(Number(n) || 0));
  const q = { universal: 1, repositorios: n };
  let atual = n;
  for (const camada of CAMADAS.slice(2)) { atual = atual * n; q[camada] = atual; }
  return q; // ex. n=27: 1, 27, 729, 19683, 531441, 14348907 (so exemplo)
}
function resolverAncora(nomes, comando) {
  const lista = [...new Set((nomes || []).map(String).filter(Boolean))].sort();
  const partes = String(comando || "").replace(/^K-\s*/,"").replace(/\s*K-$/,"")
    .split(/[\s/+]+/).filter(p => p && p !== "konector");
  const chave = lista.join(",") + "|" + partes.join("/");
  if (_cache.has(chave)) return { ..._cache.get(chave), cache: true };
  const erros = partes.filter(p => !lista.includes(p) &&
    !["ouvir","falar","conversar","comando","memoria","traducao","seguranca"].includes(p));
  const r = { ok: !erros.length, ancora: partes.join("/"),
    comando: "K- " + partes.join(" konector ") + " K-",
    camadas: CAMADAS, quantidades: quantidadesCamadas(lista.length),
    erros, sugestao: erros.length ? lista : undefined };
  if (_cache.size > 500) _cache.clear();
  _cache.set(chave, r);
  return r;
}
function reconhecerNovos(antes, depois) {
  const a = new Set(antes || []), d = new Set(depois || []);
  return { novos: [...d].filter(x => !a.has(x)).sort(),
           sumidos: [...a].filter(x => !d.has(x)).sort(), // marcados, nunca apagados
           total: d.size, quantidades: quantidadesCamadas(d.size) };
}
async function listaViva(fetchFn, contas) {
  const nomes = [];
  for (const conta of contas || ["korvil-app"]) {
    const r = await fetchFn("https://api.github.com/users/" + conta + "/repos?per_page=100&type=owner",
      { headers: { "User-Agent": "konector-kod", Accept: "application/vnd.github+json" } });
    if (!r.ok) throw new Error(conta + " -> HTTP " + r.status);
    for (const repo of await r.json()) nomes.push(repo.name);
  }
  return [...new Set(nomes)].sort();
}
if (typeof module !== "undefined") module.exports =
  { CAMADAS, quantidadesCamadas, resolverAncora, reconhecerNovos, listaViva };

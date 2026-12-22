// conexoes.js — konector universal, biblioteca num lugar só (kod).
// Estrutura ditada, uma dentro da outra, nesta ordem:
// konector > conectores mestres > conexões > pontes mestres >
// pontes > âncoras mestres > âncoras.
// Uma coisa só, com vários múltiplos das combinações de cada um.
// Caminhos em minúsculo, sem sinal e sem espaço; nome exibido original.
// Original fica no repo dono; aqui só ponte/cálculo, nada duplicado.

export const CAMADAS = [
  "conectores-mestres", "conexoes", "pontes-mestres",
  "pontes", "ancoras-mestres", "ancoras",
];
export const CAMADAS_EXIBIDAS = [
  "conectores mestres", "conexões", "pontes mestres",
  "pontes", "âncoras mestres", "âncoras",
];

// repo (caminho) -> nome original exibido, papel curto
export const IAS = {
  genesis:["GENESIS","criacao"], sok:["S.O.K","corpo"], estrutuario:["ESTRUTUARIO","esqueleto"],
  alfa:["ALFA","cabeca"], kor:["K-O.R","olhos"], kbd:["K-B.D","nariz"], klone:["K-LONE","ouvidos"],
  konversa:["K-ONVERSA","boca"], kod:["K-O.D","lingua"], armageddon:["ARMAGEDOM","coracao"],
  forja:["FORJA","nucleo"], komfome:["K-OMFOME","estomago"], kai:["K-A.I","bracos"],
  keditor:["K-EDITOR","maos"], escrituario:["ESCRITUARIO","dedos"], apocalipse:["APOCALIPSE","pernas"],
  omega:["OMEGA","pes"], "korvil-app":["KORVIL","completo"], kl:["K.L","armadura"],
  kuantus:["K-UANTUS","sangue"], sistemak:["SISTEMA K","setor"], ktp:["K-TP","setor"],
  kafortunado:["K-AFORTUNADO","setor"], kalma:["K-ALMA","setor"],
};

const norm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

// Uma âncora: ponta final exata (api/modelo/repo/função) com seus cálculos.
export function ancora(nome, op={}) {
  return { nome, verde: op.verde !== false, prioridade: op.prioridade ?? 5,
    custo: op.custo ?? 1, cota: op.cota ?? 100, cotaUsada: op.cotaUsada ?? 0,
    latenciaMs: op.latenciaMs ?? 800, offline: !!op.offline, tipo: op.tipo || "api" };
}
// Cálculo de cada conexão/âncora: verde manda, depois prioridade,
// cota restante, custo e latência. Vermelha ou sem cota = fora da rota.
export function pontuar(a) {
  if (!a.verde) return -Infinity;
  const restante = Math.max(0, a.cota - a.cotaUsada);
  if (restante <= 0 && !a.offline) return -Infinity;
  return (10 - a.prioridade) * 100 + restante - a.custo * 10 - a.latenciaMs / 100;
}
export function ordenar(ancoras) {
  return [...ancoras].map(a => ({...a, pontos: pontuar(a)}))
    .filter(a => a.pontos > -Infinity).sort((x,y) => y.pontos - x.pontos);
}

// Monta a árvore aninhada de um conector mestre (uma IA).
export function conectorMestre(repo, apis=[]) {
  const [exibido, papel] = IAS[repo] || [repo.toUpperCase(), "novo"];
  const ancoras = apis.length ? apis : [ancora("interno:"+repo, {offline:true, tipo:"interno", prioridade:9, custo:0})];
  return { repo, exibido, papel, conexoes: {
    [papel]: { "pontes-mestres": { [repo]: {
      pontes: { [repo]: { "ancoras-mestres": {
        [repo]: { ancoras } } } } } } } } };
}

export class Konector {
  constructor(estado={}) { // estado: {repo: [ancora...]} vindo do cofre /estado
    this.mestres = {};
    for (const repo of Object.keys(IAS)) this.registrar(repo, estado[repo]);
    for (const [repo, apis] of Object.entries(estado)) if (!this.mestres[repo]) this.registrar(repo, apis);
    this.filaOffline = [];
  }
  // Reconhece IA/repo/API atual ou futura sem criar arquivo novo.
  registrar(repo, apis) { repo = norm(repo); this.mestres[repo] = conectorMestre(repo, apis); return this.mestres[repo]; }
  ancorasDe(repo) {
    const m = this.mestres[norm(repo)]; if (!m) return [];
    const papel = Object.keys(m.conexoes)[0];
    return m.conexoes[papel]["pontes-mestres"][m.repo]
      .pontes[m.repo]["ancoras-mestres"][m.repo].ancoras;
  }
  todasAncoras() { return Object.keys(this.mestres).flatMap(r => this.ancorasDe(r).map(a => ({...a, de:r}))); }
  // Qualquer IA usa qualquer API verde: uma só (fallback) ou todas-verdes.
  rota(repo, modo="uma") {
    const proprias = ordenar(this.ancorasDe(repo));
    const outras = ordenar(this.todasAncoras().filter(a => a.de !== norm(repo) && a.tipo !== "interno"));
    const fila = [...proprias, ...outras.filter(o => !proprias.some(p => p.nome === o.nome))];
    return modo === "todas-verdes" ? fila : fila.slice(0, 1);
  }
  // Sem número exato/fixo, só a lógica: n = quantidade atual registrada.
  // Adicionou/criou mais coisa, n cresce e as combinações aumentam sozinhas.
  combinacoes() {
    return { logica:{ ias:"n", pares:"n*(n-1)/2", trios:"n*(n-1)*(n-2)/6",
        todas:"2**n-1", ancoras:"soma das âncoras de cada um",
        verdes:"âncoras verdes de cada um" },
      regra:"registrar() aumenta n e recalcula tudo automaticamente" }; }
  // Comando K- genesis konector kai ... texto K-  (fecha sem Enter)
  comando(texto) {
    const m = String(texto||"").match(/K-\s*([\s\S]*?)\s*K-/i); if (!m) return null;
    const partes = m[1].trim().split(/\s+/).filter(Boolean);
    const ias = partes.filter(p => this.mestres[norm(p)] || p==="konector");
    return { ias, resto: partes.filter(p => !ias.includes(p)).join(" ") };
  }
  // Executa: online combina interno+verde; offline interno e enfileira.
  async executar(repo, texto, {online=true, modo="uma", chamar, githubApp=false}={}) {
    if (!online) { this.filaOffline.push({repo, texto, quando:Date.now()});
      return { ok:true, offline:true, fila:this.filaOffline.length, resposta:"interno:"+repo }; }
    const rota = this.rota(repo, "todas-verdes"); // uma = primeira que responder, fallback na ordem
    if (!rota.length) { this.filaOffline.push({repo, texto, quando:Date.now()});
      return { ok:false, offline:true, motivo:"sem-api-verde", fila:this.filaOffline.length }; }
    const tentar = async a => chamar ? chamar(a, texto) : { via:a.nome };
    if (modo === "todas-verdes") {
      const r = await Promise.allSettled(rota.map(tentar));
      return { ok:r.some(x=>x.status==="fulfilled"), modo, githubApp,
        respostas:r.filter(x=>x.status==="fulfilled").map(x=>x.value) };
    }
    let erro; for (const a of rota) { try { return { ok:true, modo, via:a.nome, githubApp, resposta:await tentar(a) }; } catch(e){ erro=e; } }
    return { ok:false, motivo:String(erro||"falhou") };
  }
  async sincronizar(op={}) { const fila=this.filaOffline.splice(0);
    const r=[]; for (const i of fila) r.push(await this.executar(i.repo, i.texto, {...op, online:true}));
    return r; }
}
export default Konector;

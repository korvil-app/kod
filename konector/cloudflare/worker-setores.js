// KORVIL — segundo Worker: korvil-setores (4 setores, aprovado 2026-12-22).
// sistemak, ktp, kafortunado, kalma: 1 modelo prioritario diferente
// para cada um, todos gratis do Workers AI, 1 de cada vez, aos poucos.
// Interligado pelo konector ao Worker principal korvil-konector e ao
// GitHub App korvil-genesis (cadeia genesis -> sok -> alfa -> corpo).
// App ID + .pem do korvil-genesis ficam SO no cofre do Worker
// principal, nunca aqui, nunca em chat/codigo/repositorio. Este Worker
// chama o principal pelo binding de servico KONECTOR (se ligado) para
// /github, /cadeia, /memoria e reserva uniao; sem ele, responde so
// com os modelos gratis dos setores e diz o que falta.
// Cota gratis e da conta inteira: os 2 Workers dividem os mesmos
// 10.000 Neurons/dia. Pago/third-party bloqueado. Sem chave nenhuma:
// binding AI. Codigo de acesso: o mesmo do cofre, conferido no
// principal via KONECTOR quando ligado; sem KONECTOR, exige o campo
// codigo presente (a conferencia forte fica no principal).

const SETORES = {
  sistemak: "@cf/meta/llama-3.2-1b-instruct",
  ktp: "@cf/openai/gpt-oss-20b",
  kafortunado: "@cf/qwen/qwen3.8-27b",
  kalma: "@cf/openai/whisper",
};
const ORDEM = Object.keys(SETORES);
const GITHUB_APP = "korvil-genesis";
const PAGOS = /glm-5|kimi|deepseek-v4|third-party/i;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,X-Korvil-Code",
};
const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status, headers: { "Content-Type": "application/json", ...CORS } });
const textoDe = (d) => !d ? "" : String(d.response || d.text ||
  (d.choices && d.choices[0] && d.choices[0].message &&
   d.choices[0].message.content) || d.transcription || "");

function deB64(b64) {
  const bin = atob(String(b64 || "")); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function principal(env, rota, pedido) {
  if (!env.KONECTOR || typeof env.KONECTOR.fetch !== "function") return null;
  const r = await env.KONECTOR.fetch("https://korvil-konector" + rota, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pedido) });
  return r;
}

async function gratisSetor(env, pedido) {
  const ia = String(pedido.ia || "").trim();
  if (!(ia in SETORES)) return json({ erro: "setor fora do registro exato",
    sugestao: ORDEM }, 400);
  if (!String(pedido.codigo || "").trim())
    return json({ erro: "mande o codigo de acesso do cofre" }, 401);
  if (!env.AI) return json({ erro: "binding AI nao ligado", reserva: "uniao" }, 502);
  const texto = String(pedido.texto || "").trim();
  // Economico: simples = so o setor dono; grande = combinar so os
  // setores nomeados; fallback = proximo setor da ordem circular.
  const nomes = [ia];
  if (Array.isArray(pedido.combinar))
    for (const n of pedido.combinar) if (SETORES[n] && !nomes.includes(n)) nomes.push(n);
  const i = ORDEM.indexOf(ia);
  for (let k = 1; k < ORDEM.length; k++) {
    const n = ORDEM[(i + k) % ORDEM.length];
    if (!nomes.includes(n)) nomes.push(n);
  }
  const max = Math.max(1, Math.min(pedido.tentativas || 2, nomes.length));
  const erros = [];
  for (const nome of nomes.slice(0, max)) {
    const modelo = SETORES[nome];
    if (PAGOS.test(modelo)) continue;
    try {
      let entrada;
      if (modelo.includes("whisper")) {
        if (pedido.audioBase64) entrada = { audio: Array.from(deB64(pedido.audioBase64)) };
        else if (texto) entrada = { messages: [{ role: "user", content: texto }], max_tokens: 512 };
        else return json({ erro: "mande texto ou audioBase64" }, 400);
        // whisper nao conversa: texto cai para o proximo da cadeia.
        if (!pedido.audioBase64) { erros.push(nome + ": whisper so ouve audio"); continue; }
      } else {
        if (!texto) return json({ erro: "mande o texto" }, 400);
        entrada = { messages: [
          { role: "system", content: "Voce e o setor " + nome +
            " do KORVIL, interligado pelo konector ao motor do sok e ao " +
            "GitHub App " + GITHUB_APP + ". Responda em pt-BR, direto." },
          { role: "user", content: texto }], max_tokens: 512 };
      }
      const d = await env.AI.run(modelo, entrada);
      return json({ ok: true, ia, setorDoModelo: nome, modelo,
        modeloPrioritario: SETORES[ia], fonte: "cloudflare-gratis-setores",
        resposta: textoDe(d), erros });
    } catch (e) { erros.push(nome + " " + modelo + ": " + String((e && e.message) || e)); }
  }
  // Reserva: uniao no Worker principal (konector), se ligado.
  const r = await principal(env, "/conversar",
    { codigo: pedido.codigo, ia, texto }).catch(() => null);
  if (r) return r;
  return json({ ok: false, ia, reserva: "uniao", erros,
    falta: "ligar o binding de servico KONECTOR para o korvil-konector " +
      "para reserva uniao, /github e /cadeia do " + GITHUB_APP }, 502);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === "/health" || url.pathname === "/") {
      return json({ korvil: "setores", worker: "korvil-setores",
        workersai: env.AI ? "ligado" : "desligado",
        konector: env.KONECTOR ? "ligado" : "nao ligado",
        githubApp: GITHUB_APP,
        cadeia: ["genesis", "sok", "alfa", "...resto do corpo", ...ORDEM],
        setores: SETORES,
        rotas: ["GET /health",
          "POST /gratis {codigo, ia, texto?, audioBase64?, combinar?, tentativas?}",
          "POST /github e /cadeia: repassados ao korvil-konector pelo konector"] });
    }
    if (request.method !== "POST") return json({ erro: "metodo nao aceito" }, 405);
    let pedido = {};
    try { pedido = await request.json(); } catch (e) { /* vazio */ }
    if (url.pathname === "/gratis") return gratisSetor(env, pedido);
    if (url.pathname === "/github" || url.pathname === "/cadeia" ||
        url.pathname === "/memoria" || url.pathname === "/camadas") {
      const r = await principal(env, url.pathname, pedido).catch(() => null);
      if (r) return r;
      return json({ erro: "binding KONECTOR nao ligado: " + url.pathname +
        " mora no korvil-konector (cofre + " + GITHUB_APP + ")" }, 502);
    }
    return json({ erro: "rota nao existe" }, 404);
  },
};

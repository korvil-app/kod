// KORVIL — mapa de modelos APROVADO por KORVIL em 2026-12-22.
// 1 modelo prioritario diferente por IA, todos gratis do Workers AI,
// todos combinando em qualquer combinacao pelo konector.
// Uso economico: simples = so a IA dona + modelo prioritario dela;
// grande/dificil = combina so os necessarios; se um acabar, o proximo
// da cadeia assume; offline proprio primeiro (codigo das IAs nos repos).
// Motor potente escondido dentro do sok; korvil-app externo simples,
// so resultado e o necessario, sem mostrar sistema/comandos/config.
// GitHub App korvil-genesis tambem entra: cadeia genesis -> sok ->
// alfa -> resto do corpo, interligado pelo konector aos 2 Workers,
// reconhecendo repositorio/IA nova automaticamente. App ID + .pem
// so na tela do cofre, nunca em chat/codigo/repositorio.
// Sem chave: binding AI do Worker. Cota gratis 10.000 Neurons/dia da
// conta inteira (2 Workers dividem a mesma cota), renova 21:00 Brasilia.
// Pago/third-party bloqueado. Cota acabou: reserva "uniao".

export const GITHUB_APP = "korvil-genesis";

// Worker principal korvil-konector (20), na ordem do Corpo Universal.
export const MAPA_MODELOS_PRINCIPAL = {
  genesis: "@cf/openai/gpt-oss-120b",
  sok: "@cf/zai-org/glm-4.7-flash",
  estrutuario: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  alfa: "@cf/google/gemma-4-26b-a4b-it",
  kor: "@cf/meta/llama-3.2-11b-vision-instruct",
  kbd: "@cf/baai/bge-m3",
  klone: "@cf/openai/whisper-large-v3-turbo",
  konversa: "@cf/myshell-ai/melotts",
  kod: "@cf/qwen/qwen3-30b-a3b-fp8",
  armageddon: "@cf/meta/llama-guard-3-8b",
  forja: "@cf/mistralai/mistral-small-3.1-24b-instruct",
  komfome: "@cf/meta/llama-3.2-3b-instruct",
  kai: "@cf/meta/llama-4-scout-17b-16e-instruct",
  keditor: "@cf/black-forest-labs/flux-1-schnell",
  escrituario: "@cf/meta/m2m100-1.2b",
  apocalipse: "@cf/ibm-granite/granite-4.0-h-micro",
  omega: "@cf/qwen/qwq-32b",
  "korvil-app": "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b",
  kl: "@cf/stabilityai/stable-diffusion-xl-base-1.0",
  kuantus: "@cf/meta/llama-3.1-8b-instruct-fp8",
};

// Worker separado dos 4 setores (1 de cada vez, aos poucos).
export const MAPA_MODELOS_SETORES = {
  sistemak: "@cf/meta/llama-3.2-1b-instruct",
  ktp: "@cf/openai/gpt-oss-20b",
  kafortunado: "@cf/qwen/qwen3.8-27b",
  kalma: "@cf/openai/whisper",
};

export const MAPA_MODELOS_APROVADO = {
  ...MAPA_MODELOS_PRINCIPAL, ...MAPA_MODELOS_SETORES,
};
export const ORDEM_CADEIA = Object.keys(MAPA_MODELOS_APROVADO);
export const WORKERS = {
  principal: "korvil-konector",
  setores: "korvil-setores",
  githubApp: GITHUB_APP,
  cadeia: ["genesis", "sok", "alfa", "...resto do corpo"],
};

// Compatibilidade com o mapa anterior (funcao -> modelo).
export const MODELOS_GRATIS = {
  texto: MAPA_MODELOS_PRINCIPAL.alfa,
  forte: MAPA_MODELOS_PRINCIPAL.genesis,
  rapido: MAPA_MODELOS_PRINCIPAL.sok,
  codigo: MAPA_MODELOS_PRINCIPAL.kod,
  imagem: MAPA_MODELOS_PRINCIPAL.keditor,
  visao: MAPA_MODELOS_PRINCIPAL.kor,
  ouvir: MAPA_MODELOS_PRINCIPAL.klone,
  falar: MAPA_MODELOS_PRINCIPAL.konversa,
  busca: MAPA_MODELOS_PRINCIPAL.kbd,
  traducao: MAPA_MODELOS_PRINCIPAL.escrituario,
};
// Nome exato do repositorio -> modelo prioritario aprovado.
export const GRATIS_POR_IA = { ...MAPA_MODELOS_APROVADO };

export const KONVERSA_GRATIS = {
  "ouvir": ["@cf/openai/whisper-large-v3-turbo", "@cf/openai/whisper"],
  "falar": ["@cf/myshell-ai/melotts", "@cf/deepgram/aura-1"],
  "dialogo-rapido": ["@cf/zai-org/glm-4.7-flash"],
  "dialogo-forte": ["@cf/google/gemma-4-26b-a4b-it", "@cf/openai/gpt-oss-20b"],
  "comando": ["@cf/meta/llama-3.2-1b-instruct", "@cf/meta/llama-3.2-3b-instruct"],
  "traducao": ["@cf/meta/m2m100-1.2b"],
  "memoria": ["@cf/baai/bge-m3"],
  "seguranca": ["@cf/meta/llama-guard-3-8b"],
};

const PAGOS = /glm-5|kimi|deepseek-v4|third-party/i;

// Cadeia de fallback: prioritario da IA, depois os proximos da ordem
// aprovada (circular). Combinacao grande: passe opcoes.combinar com
// nomes exatos; so esses entram, na ordem dada.
export function cadeiaModelos(ia, opcoes = {}) {
  const nomes = [];
  const add = (n) => { if (MAPA_MODELOS_APROVADO[n] && !nomes.includes(n)) nomes.push(n); };
  add(ia);
  if (Array.isArray(opcoes.combinar)) opcoes.combinar.forEach(add);
  if (opcoes.nivel === "grande" && !opcoes.combinar) ["alfa", "sok"].forEach(add);
  const i = ORDEM_CADEIA.indexOf(ia);
  for (let k = 1; k <= ORDEM_CADEIA.length; k++) add(ORDEM_CADEIA[(i + k) % ORDEM_CADEIA.length]);
  const max = Math.max(1, Math.min(opcoes.tentativas || 3, nomes.length));
  return nomes.slice(0, max).map((nome) => ({ ia: nome, modelo: MAPA_MODELOS_APROVADO[nome] }));
}

export async function chamarGratis(env, ia, entrada, tipo, opcoes = {}) {
  const nome = String(ia || "").trim();
  if (!(nome in MAPA_MODELOS_APROVADO)) {
    return { ok: false, motivo: "nome fora do registro exato", sugestao: ORDEM_CADEIA };
  }
  if (!env || !env.AI || typeof env.AI.run !== "function") {
    return { ok: false, ia: nome, motivo: "binding AI nao ligado no Worker", reserva: "uniao" };
  }
  // tipo antigo (texto/codigo/...) continua valendo como escolha direta.
  const cadeia = tipo && MODELOS_GRATIS[tipo]
    ? [{ ia: nome, modelo: MODELOS_GRATIS[tipo] }]
    : cadeiaModelos(nome, opcoes);
  const erros = [];
  for (const passo of cadeia) {
    if (PAGOS.test(passo.modelo)) continue;
    try {
      const r = await env.AI.run(passo.modelo, entrada);
      return { ok: true, ia: nome, modeloPrioritario: MAPA_MODELOS_APROVADO[nome],
        modeloUsado: passo.modelo, iaDoModelo: passo.ia,
        fonte: "cloudflare-gratis", resultado: r, erros };
    } catch (e) { erros.push(passo.ia + " " + passo.modelo + ": " + String((e && e.message) || e)); }
  }
  const motivo = erros.join(" | ");
  return { ok: false, ia: nome, modeloPrioritario: MAPA_MODELOS_APROVADO[nome],
    motivo: /3036|neuron|quota|limit|exceeded/i.test(motivo)
      ? "cota gratis do dia acabou (renova 21:00 de Brasilia)" : motivo,
    reserva: "uniao", erros };
}

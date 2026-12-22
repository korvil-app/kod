// KORVIL — modelos grátis do Cloudflare Workers AI por IA
// Destino no GitHub: kod/konector/cloudflare/modelos-gratis.js
// Sem chave nenhuma: usa a ligação interna env.AI do Worker (binding AI).
// Cota grátis: 10.000 Neurons/dia para a conta inteira, renova 21:00 de Brasília.
// Acabou a cota no plano Free: a chamada falha sem cobrar; aqui devolvemos
// reserva:"uniao" para o konector cair nas APIs já criadas (Gemini/OpenRouter/Groq).

export const MODELOS_GRATIS = {
  texto:   "@cf/google/gemma-4-26b-a4b-it",        // pensar/criar, lê imagem
  forte:   "@cf/openai/gpt-oss-120b",              // raciocínio mais forte
  rapido:  "@cf/zai-org/glm-4.7-flash",            // resposta rápida, pouca cota
  codigo:  "@cf/qwen/qwen3-30b-a3b-fp8",           // código
  imagem:  "@cf/black-forest-labs/flux-1-schnell", // gerar imagem
  visao:   "@cf/meta/llama-3.2-11b-vision-instruct", // câmera/scanner
  ouvir:   "@cf/openai/whisper-large-v3-turbo",    // transcreve português
  falar:   "@cf/myshell-ai/melotts",               // voz multilíngue
  busca:   "@cf/baai/bge-m3",                      // embeddings p/ buscar nos repos
  traducao:"@cf/meta/m2m100-1.2b",
};

// Nome exato do repositório -> função grátis principal dessa IA.
// Todas podem usar todas as funções (prioridade, não exclusividade):
// basta passar o tipo desejado em chamarGratis().
export const GRATIS_POR_IA = {
  genesis:"texto", sok:"rapido", estrutuario:"rapido", alfa:"texto",
  kor:"visao", kbd:"busca", klone:"ouvir", konversa:"falar",
  kod:"codigo", armageddon:"rapido", forja:"texto", komfome:"rapido",
  kai:"texto", keditor:"imagem", escrituario:"rapido", apocalipse:"rapido",
  omega:"rapido", "korvil-app":"texto", kl:"rapido", kuantus:"rapido",
  sistemak:"rapido", ktp:"rapido", kafortunado:"rapido", kalma:"rapido",
};

export async function chamarGratis(env, ia, entrada, tipo) {
  const nome = String(ia || "").trim();
  if (!(nome in GRATIS_POR_IA)) {
    return { ok:false, motivo:"nome fora do registro exato", sugestao:Object.keys(GRATIS_POR_IA) };
  }
  if (!env || !env.AI || typeof env.AI.run !== "function") {
    return { ok:false, ia:nome, motivo:"binding AI não ligado no Worker", reserva:"uniao" };
  }
  const funcao = tipo && MODELOS_GRATIS[tipo] ? tipo : GRATIS_POR_IA[nome];
  const modelo = MODELOS_GRATIS[funcao];
  try {
    const r = await env.AI.run(modelo, entrada);
    return { ok:true, ia:nome, funcao, modelo, fonte:"cloudflare-gratis", resultado:r };
  } catch (e) {
    const msg = String((e && e.message) || e);
    const cota = /3036|neuron|quota|limit|exceeded/i.test(msg);
    return { ok:false, ia:nome, funcao, modelo,
      motivo: cota ? "cota grátis do dia acabou (renova 21:00 de Brasília)" : msg,
      reserva:"uniao" };
  }
}

// K-ONVERSA: funções dela, só grátis (sok roda no Cloudflare, kod conecta;
// klone ouve, kor vê, alfa lembra, armageddon vigia, kbd dados/lógica).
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

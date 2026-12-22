// conexao-universal.js — conexão universal > conexões mestres > conexões >
// âncoras. Tabela compacta: uma linha cobre muitos modelos/IAs; o
// konector só puxa por âncora/comando e o Worker korvil-konector (um só,
// binding AI um só, VAULT um só) chama o modelo pelo nome. Interfaces e
// funções ficam nos repositórios donos. Atualizar um ramo sem refazer o todo.
// Camadas, uma dentro da outra: universal > mestres (voz, corpo) >
// konectores (konversa, klone, sok, kod...) > pontes (ouvir, falar,
// conversar...) > âncoras: a ponta final, cada modelo/arquivo/API/função
// exata no repositório dono.
// Executar por caminho: POST /universal {codigo, caminho, texto}
// ex.: universal/voz/konversa/falar, universal/voz/konversa/conversar
export const CONEXAO_UNIVERSAL = { universal: {
  voz: { konversa: {
    ouvir: ["aparelho", "@cf/openai/whisper-large-v3-turbo", "@cf/openai/whisper"],
    falar: ["aparelho", "@cf/myshell-ai/melotts", "@cf/deepgram/aura-1"],
    conversar: ["@cf/zai-org/glm-4.7-flash", "@cf/google/gemma-4-26b-a4b-it", "@cf/openai/gpt-oss-20b"],
    comando: ["@cf/meta/llama-3.2-1b-instruct", "@cf/meta/llama-3.2-3b-instruct"],
    idiomas: ["@cf/meta/m2m100-1.2b"], memoria: ["@cf/baai/bge-m3"],
    seguranca: ["@cf/meta/llama-guard-3-8b"] },
    klone: { ouvir: ["aparelho", "@cf/openai/whisper-large-v3-turbo"] } },
  corpo: { sok: { rodar: ["worker:korvil-konector", "binding:AI", "vault:VAULT"] },
    kod: { conectar: ["konector", "ancora", "comando:K-"] },
    kbd: { dados: ["@cf/baai/bge-m3"] }, armageddon: { vigiar: ["@cf/meta/llama-guard-3-8b"] },
    alfa: { lembrar: ["memoria:/memoria"] } },
} };
export function ramoUniversal(caminho) {
  let no = CONEXAO_UNIVERSAL;
  for (const parte of String(caminho || "").split("/").filter(Boolean)) {
    if (!no || typeof no !== "object" || !(parte in no)) return null;
    no = no[parte];
  }
  return no;
}
export function contarConexoes(no) {
  if (Array.isArray(no)) return { conexoes: 1, ancoras: no.length };
  let c = 0, s = 0;
  for (const v of Object.values(no || {})) {
    const r = contarConexoes(v); c += 1 + r.conexoes; s += r.ancoras;
  }
  return { conexoes: c, ancoras: s };
}

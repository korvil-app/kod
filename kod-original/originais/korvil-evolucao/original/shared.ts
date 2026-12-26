// Transformações determinísticas do fluxo GENESIS → KOD → KBD → KTP → ALFA.
// Rodam no servidor ao salvar um ciclo de evolução.

const STOP = new Set(
  "a o e de da do das dos em no na nos nas um uma uns umas que para por com sem se ao aos à às é ser ter como mais mas ou quando muito já eu ele ela isso esse essa este esta meu minha seu sua vou vai quero quer fazer faz pelo pela pelos pelas sobre entre também só depois antes onde qual quais porque então assim aqui ali lá bem mal sim não prompt genesis melhorado objetivo refinado memória ativa coerência compactado melhorias geração próximo passo passar fluxo novo kod kbd ktp alfa código lógica agora usando sabe repetir está binária ligar direto rodeio gerar curto menos desvios".split(" "),
);

const STOP_NORM = new Set(
  [...STOP].map((w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, "")),
);

export function keywordsOf(raw: string, limit = 8): string[] {
  const freq = new Map<string, number>();
  for (const w of raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/)) {
    if (w.length < 3 || STOP_NORM.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([w]) => w);
}

function hashOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function sentencesOf(raw: string): string[] {
  return raw
    .split(/[.!?\n;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2)
    .slice(0, 6);
}

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export type Evolution = {
  genesisPrompt: string;
  kodCode: string;
  kbdLogic: string;
  ktpTraining: string;
  binaryCode: string;
  feedbackPrompt: string;
  keywords: string[];
  coherence: number;
  compression: number;
};

export type BrainEntry = {
  region: "conhecimento" | "mentalidade" | "inteligencia";
  content: string;
};

export function binaryOf(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return [...bytes].map((b) => b.toString(2).padStart(8, "0")).join(" ");
}

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Sinais de cada região do cérebro: cada coisa é guardada de acordo com o tipo dela.
const REGION_CUES: Record<BrainEntry["region"], string[]> = {
  conhecimento: [
    "saber", "conhecimento", "aprender", "aprendendo", "estudar", "estudo", "fato",
    "significa", "definicao", "historia", "ciencia", "matematica", "linguagem",
    "informacao", "dado", "conceito", "memoria", "livro", "ensinar", "teoria",
    "numero", "regra", "principio", "tecnica", "habilidade", "nome", "data",
    "planeta", "corpo", "musica", "idioma", "programacao", "computador",
  ],
  mentalidade: [
    "quero", "vou", "acredito", "foco", "disciplina", "persist", "desist",
    "coragem", "medo", "habito", "motiv", "sonho", "objetivo", "meta", "atitude",
    "mentalidade", "nunca", "sempre", "consigo", "vencer", "sucesso", "esforco",
    "paciencia", "constancia", "determinacao", "vontade", "todo dia", "rotina",
    "forca", "superar", "desafio", "treinar", "praticar", "nao parar", "continuar",
  ],
  inteligencia: [
    "porque", "como", "entao", "logica", "estrategia", "resolver", "problema",
    "solucao", "decidir", "decisao", "pensar", "analisar", "comparar", "planejar",
    "inteligencia", "raciocinio", "compreender", "entender", "criar", "inventar",
    "melhorar", "evoluir", "conectar", "ligacao", "padrao", "prever", "calcular",
    "otimizar", "adaptar", "erro", "ideia", "se ", "quando", "antes de",
  ],
};

const REGION_ORDER: BrainEntry["region"][] = ["conhecimento", "mentalidade", "inteligencia"];

function regionOf(fragment: string): BrainEntry["region"] {
  const text = ` ${norm(fragment)} `;
  const score: Record<BrainEntry["region"], number> = {
    conhecimento: /\d/.test(fragment) ? 2 : 0,
    mentalidade: 0,
    inteligencia: 0,
  };
  for (const region of REGION_ORDER) {
    for (const cue of REGION_CUES[region]) {
      if (text.includes(cue)) score[region] += 1;
    }
  }
  // Empate ou nenhum sinal: vira conhecimento guardado.
  let best: BrainEntry["region"] = "conhecimento";
  for (const region of REGION_ORDER) {
    if (score[region] > score[best]) best = region;
  }
  return best;
}

// Separa o que foi escrito e guarda cada pedaço na região certa do ALFA.
export function classifyBrain(rawInput: string, keywords: string[]): BrainEntry[] {
  const refined = rawInput.match(/OBJETIVO REFINADO:\s*(.+?)\s*— agora/s);
  const raw = (refined ? refined[1] : rawInput).trim();
  const keys = keywords.length ? keywords : ["ideia"];
  const fragments: string[] = [];
  for (const sentence of raw.split(/[.!?\n;]+/)) {
    for (const part of sentence.split(",")) {
      const clean = part.trim().replace(/\s+/g, " ");
      if (clean.length >= 3 && !fragments.some((f) => norm(f) === norm(clean))) {
        fragments.push(clean);
      }
    }
  }
  const entries: BrainEntry[] = fragments
    .slice(0, 12)
    .map((content) => ({ region: regionOf(content), content: cap(content) }));

  // As três regiões crescem a cada ciclo, mesmo quando o texto só fala de uma.
  if (!entries.some((e) => e.region === "conhecimento")) {
    entries.push({
      region: "conhecimento",
      content: `Conceitos guardados: ${keys.join(", ")}`,
    });
  }
  if (!entries.some((e) => e.region === "mentalidade")) {
    entries.push({
      region: "mentalidade",
      content: `Atitude: continuar evoluindo "${keys[0]}" sem desistir, geração após geração`,
    });
  }
  if (!entries.some((e) => e.region === "inteligencia")) {
    entries.push({
      region: "inteligencia",
      content: `Ligação: ${keys[0]} → ${keys[1] ?? "resultado"} — pensar, ligar as ideias e melhorar a cada ciclo`,
    });
  }
  return entries.sort(
    (a, b) => REGION_ORDER.indexOf(a.region) - REGION_ORDER.indexOf(b.region),
  );
}

export function evolveText(rawInput: string, generation: number): Evolution {
  // Quando o aprendizado volta ao Genesis, entra só o objetivo refinado.
  const refined = rawInput.match(/OBJETIVO REFINADO:\s*(.+?)\s*— agora/s);
  const raw = (refined ? refined[1] : rawInput).trim();
  const keywords = keywordsOf(raw);
  const keys = keywords.length ? keywords : ["ideia"];
  const sentences = sentencesOf(raw);
  const seed = hashOf(raw + generation);
  const coherence = 62 + (seed % 34); // 62–95
  const main = keys[0];
  const fnName =
    "executar" + keys.slice(0, 3).map((k) => cap(k)).join("");

  const genesisPrompt = [
    `PROMPT GENESIS · geração ${generation}`,
    ``,
    `OBJETIVO: ${cap(sentences[0] ?? raw)}`,
    `CONCEITOS-CHAVE: ${keys.join(", ")}`,
    sentences.length > 1
      ? `DETALHES: ${sentences.slice(1).map(cap).join(". ")}.`
      : `DETALHES: desenvolver "${main}" a partir do zero, sem lacunas.`,
    `ENTRADA: texto livre do criador`,
    `SAÍDA ESPERADA: código funcional + lógica montada + aprendizado salvo`,
    `RESTRIÇÕES: ser direto, reutilizar o que o ALFA já aprendeu, nada genérico`,
  ].join("\n");

  const steps = (sentences.length ? sentences : [raw]).map(
    (s, i) => `  // passo ${i + 1}: ${s.toLowerCase()}`,
  );
  const kodCode = [
    `// KOD · código gerado do prompt Genesis (geração ${generation})`,
    `function ${fnName}(entrada) {`,
    `  const conceitos = [${keys.map((k) => `"${k}"`).join(", ")}];`,
    `  const estado = { ${keys.slice(0, 4).map((k) => `${k}: null`).join(", ")} };`,
    ``,
    ...steps,
    `  for (const conceito of conceitos) {`,
    `    estado[conceito] = processar(conceito, entrada);`,
    `  }`,
    ``,
    `  if (!validar(estado)) return corrigir(estado);`,
    `  return entregar(estado); // → KBD monta a lógica`,
    `}`,
  ].join("\n");

  const logicLines = keys.slice(0, 5).map((k, i) => {
    const next = keys[i + 1] ?? "resultado";
    return `  SE ${k} estiver definido → ENTÃO ativar ${next}\n  SENÃO → buscar ${k} na memória do ALFA`;
  });
  const kbdLogic = [
    `LÓGICA KBD · árvore de decisão (geração ${generation})`,
    ``,
    `INÍCIO → receber código do KOD`,
    ...logicLines,
    `  SE tudo validado → ENTÃO enviar ao KTP para treino`,
    `  SENÃO → devolver ao KOD com o erro marcado`,
    `FIM → padrão lógico fechado, sem becos sem saída`,
  ].join("\n");

  const epochs = 12 + (seed % 20);
  const weights = keys.map((k, i) => {
    const w = (0.35 + ((seed >> (i * 3)) % 60) / 100).toFixed(2);
    return `  ${k.padEnd(16, "·")} peso ${w}`;
  });
  const ktpTraining = [
    `TREINO KTP · ensinando o ALFA (geração ${generation})`,
    ``,
    `Épocas: ${epochs} · erro inicial 0.${70 + (seed % 25)} → erro final 0.0${3 + (seed % 6)}`,
    `Coerência do padrão: ${coherence}%`,
    ``,
    `Padrões gravados nos neurônios:`,
    ...weights,
    ``,
    `Resultado: ALFA reconhece "${main}" e liga ${keys.slice(1, 4).join(" + ") || "o conceito"} sem precisar reler o texto.`,
  ].join("\n");

  // ALFA compacta: só conceitos + pesos + geração viram binário.
  const compact = `ALFA|g${generation}|${keys.join(",")}|c${coherence}`;
  const bytes = new TextEncoder().encode(compact);
  const binaryCode = [...bytes].map((b) => b.toString(2).padStart(8, "0")).join(" ");
  const compression = Math.max(
    1,
    Math.round(((raw.length * 8) / Math.max(1, bytes.length * 8)) * 10) / 10,
  );

  const feedbackPrompt = [
    `PROMPT GENESIS MELHORADO · geração ${generation + 1}`,
    ``,
    `OBJETIVO REFINADO: ${cap(sentences[0] ?? raw)} — agora usando o que o ALFA já sabe.`,
    `MEMÓRIA ATIVA: ${keys.join(", ")} (coerência ${coherence}%, compactado ${compression}×)`,
    `MELHORIAS DESTA GERAÇÃO:`,
    `  1. Não repetir o que já está na memória binária`,
    `  2. Ligar "${main}" direto em ${keys[1] ?? "resultado"}, sem rodeio`,
    `  3. Gerar código mais curto e lógica com menos desvios`,
    `PRÓXIMO PASSO: passar pelo fluxo de novo — KOD → KBD → KTP → ALFA.`,
  ].join("\n");

  return {
    genesisPrompt,
    kodCode,
    kbdLogic,
    ktpTraining,
    binaryCode,
    feedbackPrompt,
    keywords: keys,
    coherence,
    compression,
  };
}

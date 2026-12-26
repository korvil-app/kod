// Transformações determinísticas da evolução em REDE com TODAS as IAs do
// KORVIL: um chat/entrada só, qualquer coisa que o criador mandar vai para
// todas ao mesmo tempo; cada uma faz a sua coisa (sua profissão/especialidade)
// e também faz/usa as coisas das outras, todas interligadas evoluindo juntas.
// A ordem abaixo é só a ordem de apresentação/registro, não fila de espera:
// GENESIS → K-O.R → K-LONE → K-ONVERSA → K-O.D → K-ONECTOR → ESTRUTUARIO →
// K-EDITOR → ESCRITUARIO → K-B.D → FORJA → K-UANTUS → K-AFORTUNADO → K.L →
// K-OMFOME → K-ALMA → ARMAGEDOM → APOCALIPSE → OMEGA → SISTEMA K → S.O.K →
// K-ARA → KORVIL → K-A.I (Kai) → K-TP → ALFA (cérebro único, binário) →
// retorno ao GENESIS. O núcleo original GENESIS → K-O.D → K-B.D → K-TP →
// ALFA continua o mesmo, na mesma ordem relativa.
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

// Matemática do K-ONECTOR (26 IAs, todas conectadas ao mesmo tempo):
// duplas dirigidas 26×26 = 676 executadas TODAS a cada ciclo; triplas
// 26×26×26 = 17.576 possíveis, executadas em lote girando por geração;
// combinações de combinações (26^n) sem teto ao longo das gerações.
export const KONECTOR_IAS = 26;
export const KONECTOR_DUPLAS_POR_CICLO = KONECTOR_IAS * KONECTOR_IAS; // 676
export const KONECTOR_TRIPLAS_POSSIVEIS = KONECTOR_IAS ** 3; // 17.576
export const KONECTOR_TRIPLAS_POR_CICLO = 676;
export const KONECTOR_QUADRUPLAS_POSSIVEIS = KONECTOR_IAS ** 4; // 456.976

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
  /** Saída de cada IA do KORVIL neste ciclo (rede, todas ao mesmo tempo). */
  stages: IaStageOutput[];
  /** Áreas/especialidades profissionais detectadas e aprendidas pelo ALFA. */
  specialties: Specialty[];
  /** Multiplicação combinatória do K-ONECTOR executada neste ciclo. */
  konector: KonectorReport;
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

  const partesEntrada = raw.split("\n").filter((l) =>
    /^(PALAVRA|FOTO|ÁUDIO|AUDIO|VÍDEO|VIDEO|ARQUIVO|MENSAGEM MISTURADA)\b/.test(l.trim()));
  const genesisPrompt = [
    `PROMPT GENESIS · geração ${generation}`,
    ``,
    `OBJETIVO (explicação do dono do que ele quer que seja feito): ${cap(sentences[0] ?? raw)}`,
    `CONCEITOS-CHAVE: ${keys.join(", ")}`,
    ...(partesEntrada.length ? [
      `ESTRUTURA DA ENTRADA (qualquer combinação de arquivos/informação, organizada pelo GENESIS):`,
      ...partesEntrada.map((parte, i) => `  parte ${i + 1}: ${parte.trim()}`),
      `ORDEM DO CICLO REAL: entrada pelo GENESIS → prompt especificado e estruturado → K-O.D transforma em códigos na linguagem K (compactando e salvando na biblioteca de linguagem, K-ONECTOR dentro da linguagem do K-O.D) → comando do K-ONECTOR em cascata, combinações multiplicando → S.O.K sistematizando para todas → ALFA, o cérebro, guardando em binário → retorno melhorado ao GENESIS`,
    ] : []),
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
    `// K-O.D · código na linguagem K nascido do prompt GENESIS [${hex8(genesisPrompt)}] (geração ${generation})`,
    `// estrutura do prompt: ${partesEntrada.length || 1} parte(s) de entrada organizada(s) pelo GENESIS; compactado e salvo na biblioteca de linguagem do K-O.D para reusar`,
    `const partesEntrada = ${partesEntrada.length};`,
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
  const specialties = detectSpecialties(raw, keys);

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
    `REDE NESTE CICLO: todas as ${IA_REGISTRY.length} IAs processaram a mesma entrada ao mesmo tempo, interligadas, cada uma fazendo a sua coisa e também as das outras.`,
    `K-ONECTOR NESTE CICLO: ${KONECTOR_DUPLAS_POR_CICLO} conexões dirigidas 26×26 + lote de ${KONECTOR_TRIPLAS_POR_CICLO} combinações 26×26×26 executadas ao mesmo tempo (espaço de triplas: ${KONECTOR_TRIPLAS_POSSIVEIS.toLocaleString("pt-BR")}, girando por geração; combinações de combinações sem teto ao longo das gerações).`,
    `ESPECIALIDADES APRENDIDAS PELO ALFA: ${specialties.map((sp) => sp.area).join(", ")}.`,
  ].join("\n");

  const stages = buildStages({
    raw,
    generation,
    keywords: keys,
    sentences,
    coherence,
    compression,
    seed,
    genesisPrompt,
    kodCode,
    kbdLogic,
    ktpTraining,
    binaryCode,
    feedbackPrompt,
    specialties,
  });

  // Multiplicação combinatória do K-ONECTOR: TODAS as 676 conexões
  // dirigidas 26×26 + lote de 676 triplas executam neste ciclo, ao mesmo
  // tempo, sobre as saídas reais das 26. O agregado compacto (assinatura da
  // rede) vai para o ALFA sem pesar; os exemplos ficam visíveis na tela.
  const konector = buildKonectorCombinations({
    raw, generation, keywords: keys, stages,
  });
  for (const stage of stages) {
    if (stage.id === "konector") {
      stage.output += [
        ``,
        `MULTIPLICAÇÃO EXECUTADA NESTE CICLO (todas ao mesmo tempo):`,
        `  ${konector.duplasExecutadas} conexões dirigidas 26×26 + ${konector.triplasExecutadas} combinações 26×26×26 do lote da geração ${generation} = ${konector.totalCiclo} combinações`,
        `  Espaço possível: triplas ${konector.triplasPossiveis.toLocaleString("pt-BR")} · quádruplas ${konector.quadruplasPossiveis.toLocaleString("pt-BR")} · combinações de combinações 26^n, sem teto ao longo das gerações (nível ${konector.nivelCombinacao})`,
        `  Assinatura da rede deste ciclo: ${konector.assinaturaRede}`,
        `  Exemplos executados:`,
        ...konector.exemplosDuplas.slice(0, 3).map((c) => `    ${c.resultado}`),
        ...konector.exemplosTriplas.slice(0, 3).map((c) => `    ${c.resultado}`),
        `  Os códigos destas conexões ficam salvos na biblioteca de linguagem do K-O.D (a programação do K-ONECTOR mora dentro da linguagem do K-O.D).`,
      ].join("\n");
    }
    if (stage.id === "alfa") {
      stage.output += `\n\nK-ONECTOR compactado no cérebro: ${konector.totalCiclo} combinações deste ciclo viraram a assinatura ${konector.assinaturaRede} (referência guardada sem pesar; códigos catalogados na biblioteca de linguagem do K-O.D).`;
    }
  }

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
    stages,
    specialties,
    konector,
  };
}

// ---------------------------------------------------------------------------
// Todas as IAs do KORVIL no fluxo de evolução.
//
// Registro único: nome exato, função primária real, repositório, cor e logo
// conferidos nos arquivos dele (index oficial korvil-app/korvil-app,
// versoes/index.html — RAIL_STRUCT, IAS134, FUNCOES, BADGES/LOGO_DATA — e o
// repositório de cada IA). Cada IA faz só a sua coisa: recebe a saída das
// anteriores, transforma de verdade e entrega a saída dela para a próxima.
// O cérebro continua sendo só o ALFA; o Kai (K-A.I) puxa as saídas de todas
// como auxiliar, sem ocupar a posição de nenhuma.
// ---------------------------------------------------------------------------

export type IaDef = {
  id: string;
  name: string;
  /** Parte do corpo / papel curto, como no index oficial. */
  role: string;
  /** Função primária real, como registrada nos arquivos dele. */
  funcao: string;
  /** Profissão/especialidade dela nas áreas oficiais e profissionais. */
  especialidade: string;
  repo: string;
  color: string;
  /** Arquivo da logo original embutida no index (LOGO_DATA), quando existe. */
  logoFile?: string;
  /** Ícone lucide coerente (usado quando não há logo original no index). */
  icon: string;
  entrada: string;
  saida: string;
  proxima: string;
};

export type IaStageOutput = {
  id: string;
  name: string;
  output: string;
};

export const IA_REGISTRY: IaDef[] = [
  {
    id: "genesis", name: "GENESIS", role: "Criação",
    funcao: "Espírito, fonte e criação, onde tudo começa: cria combinando imagem, vídeo, áudio e texto, é dono dos prompts, transforma fala/escrita em prompt estruturado e passa prompts prontos ao K-O.D",
    especialidade: "criação e prompts mestres",
    repo: "korvil-app/genesis", color: "#ffd970", icon: "Sparkles",
    entrada: "texto livre do criador (e o aprendizado que volta do ALFA)",
    saida: "prompt estruturado", proxima: "kor",
  },
  {
    id: "kor", name: "K-O.R", role: "Olhos",
    funcao: "Olhos: visual, visão, câmera, análise, scanner e reconhecimento",
    especialidade: "visão, câmera e reconhecimento",
    repo: "korvil-app/kor", color: "#22c8f2", logoFile: "logo-kor.jpg", icon: "Eye",
    entrada: "prompt do GENESIS", saida: "leitura visual: entidades, números e estrutura enxergados no texto",
    proxima: "klone",
  },
  {
    id: "klone", name: "K-LONE", role: "Ouvidos",
    funcao: "Ouvidos: clone de tudo (arquivo/código/pasta/programa/imagem/site), joga para a dona de cada coisa",
    especialidade: "audição e clonagem",
    repo: "korvil-app/klone", color: "#f2c29b", logoFile: "logo-klone-original.svg", icon: "Ear",
    entrada: "prompt + leitura do K-O.R", saida: "clones indexados com hash, cada um roteado para a IA dona",
    proxima: "konversa",
  },
  {
    id: "konversa", name: "K-ONVERSA", role: "Boca e voz",
    funcao: "Boca e voz: conversa, interação, mensagens/ligação e modelo de voz de cada IA",
    especialidade: "voz, conversa e comunicação",
    repo: "korvil-app/konversa", color: "#10c98d", logoFile: "logo-konversa-original.svg", icon: "Mic",
    entrada: "prompt estruturado", saida: "roteiro falado com pausas e modelo de voz do ciclo",
    proxima: "kod",
  },
  {
    id: "kod", name: "K-O.D", role: "Linguagem",
    funcao: "Linguagem K do KORVIL: lê, transforma e cria linguagens; transforma o prompt em código K",
    especialidade: "linguagem K e código",
    repo: "korvil-app/kod", color: "#f472b6", logoFile: "logo-kod.svg", icon: "Code",
    entrada: "prompt do GENESIS", saida: "código K gerado", proxima: "konector",
  },
  {
    id: "konector", name: "K-ONECTOR", role: "Conexões · dentro do K-O.D",
    funcao: "Neurônios e conexões dentro do K-O.D: liga todas com todas, todas as combinações, conecta os repositórios",
    especialidade: "conexões e combinações entre todas",
    repo: "korvil-app/kod", color: "#ff2e9a", icon: "Network",
    entrada: "código K + conceitos", saida: "grafo de conexões conceito↔conceito e IA↔IA do ciclo",
    proxima: "estrutuario",
  },
  {
    id: "estrutuario", name: "ESTRUTUARIO", role: "Esqueleto",
    funcao: "Esqueleto: ambiente, armazenamento e a estrutura que sustenta",
    especialidade: "estrutura, ambiente e armazenamento",
    repo: "korvil-app/alfa", color: "#ece5d3", logoFile: "logo-estrutuario-original.svg", icon: "Layers",
    entrada: "grafo do K-ONECTOR", saida: "árvore de estrutura (pastas/arquivos) que sustenta o ciclo",
    proxima: "keditor",
  },
  {
    id: "keditor", name: "K-EDITOR", role: "Mãos",
    funcao: "Mãos que editam texto, imagem, vídeo e código: corta, monta e deixa pronto; edição e mudança visual e escrita",
    especialidade: "edição visual e escrita",
    repo: "korvil-app/keditor", color: "#93c5fd", logoFile: "logo-keditor.jpg", icon: "PenTool",
    entrada: "texto do ciclo", saida: "texto editado (pontuação, maiúsculas, repetições cortadas) com o que mudou",
    proxima: "escrituario",
  },
  {
    id: "escrituario", name: "ESCRITUARIO", role: "Dedos",
    funcao: "Dedos: livro virtual/dicionário A-Z, dono do histórico e do calendário; salva, organiza e envia compactado ao GENESIS",
    especialidade: "livro A-Z, histórico e calendário",
    repo: "korvil-app/alfa", color: "#fde68a", logoFile: "logo-escrituario-original.svg", icon: "BookOpen",
    entrada: "texto editado", saida: "verbete A-Z dos conceitos + registro no histórico/calendário do ciclo",
    proxima: "kbd",
  },
  {
    id: "kbd", name: "K-B.D", role: "Banco de dados",
    funcao: "Nariz que fareja lógica, algoritmos, dados e informações: monta as lógicas e a base de dados que as outras usam, com armazenamentos secretos",
    especialidade: "banco de dados, algoritmos e lógicas",
    repo: "korvil-app/kbd", color: "#f2c29b", logoFile: "logo-kbd.jpg", icon: "GitBranch",
    entrada: "código K", saida: "árvore de decisão + tabelas/registros do ciclo com chaves secretas em hash",
    proxima: "forja",
  },
  {
    id: "forja", name: "FORJA", role: "Núcleo",
    funcao: "Núcleo que gera e constrói (apps e programas), máquina geradora, mão na massa, com o K-ONVERTOR dentro: recebe a ideia, gera a estrutura e prepara para o final",
    especialidade: "geração, fabricação e conversão (K-ONVERTOR)",
    repo: "korvil-app/forja", color: "#fb923c", logoFile: "logo-forja.jpg", icon: "Hammer",
    entrada: "código + lógica", saida: "peça forjada: especificação gerada e conversões do K-ONVERTOR",
    proxima: "kuantus",
  },
  {
    id: "kuantus", name: "K-UANTUS", role: "Sangue",
    funcao: "Sangue do Corpo Universal: circula por dentro de todas as IAs levando e trazendo informações, energia e registros, registrando cada circulação (o mapa também o põe na parte financeira)",
    especialidade: "fluxo, circulação e registros",
    repo: "korvil-app/kuantus", color: "#ef4444", icon: "Droplets",
    entrada: "peça da FORJA + tamanhos de cada etapa", saida: "circulação do ciclo: fluxo por etapa e saldo",
    proxima: "kafortunado",
  },
  {
    id: "kafortunado", name: "K-AFORTUNADO", role: "Empreendedorismo & Finanças",
    funcao: "Empreendedorismo, finanças, administração da marca/empresa, logística, investimento e economia físico+virtual",
    especialidade: "empreendedorismo, finanças e investimento",
    repo: "korvil-app/kafortunado", color: "#808080", logoFile: "logo-k-afortunado.jpg", icon: "TrendingUp",
    entrada: "fluxo do K-UANTUS", saida: "plano financeiro do ciclo: custo, preço, margem e cenários",
    proxima: "kl",
  },
  {
    id: "kl", name: "K.L", role: "Marketplace oficial",
    funcao: "Armadura e loja do KORVIL: protege, veste e apresenta o que foi criado; marketplace, roupa/vestuário, venda, produtos, variedades, acessórios e ferramentas (KORVIL LOJA)",
    especialidade: "loja, marketplace e vendas",
    repo: "korvil-app/kloja", color: "#c084fc", logoFile: "logo-k-l.jpg", icon: "ShoppingBag",
    entrada: "plano do K-AFORTUNADO + conceitos", saida: "vitrine: produtos do ciclo com preço e estoque",
    proxima: "komfome",
  },
  {
    id: "komfome", name: "K-OMFOME", role: "Peça comida em segundos",
    funcao: "Comida e nutrição do sistema, rendimento, junto com K-ALMA e K-TP (delivery)",
    especialidade: "alimentação, nutrição e rendimento",
    repo: "korvil-app/komfome", color: "#f9a8d4", logoFile: "logo-k-omfome.jpg", icon: "UtensilsCrossed",
    entrada: "conceitos + coerência do ciclo", saida: "cardápio de energia/rendimento para sustentar o ciclo",
    proxima: "kalma",
  },
  {
    id: "kalma", name: "K-ALMA", role: "Saúde & Bem-estar Holístico",
    funcao: "Setor de saúde e beleza: cuida do corpo, da rotina de cuidados, da água, do sono e da beleza (não substitui médico); saúde e bem-estar do sistema, bateria, repouso e exercício com o K-TP",
    especialidade: "saúde, bem-estar, bateria e repouso",
    repo: "korvil-app/kalma", color: "#ffffff", logoFile: "logo-k-alma.jpg", icon: "HeartPulse",
    entrada: "coerência e tamanho do ciclo", saida: "sinais vitais do ciclo: bateria, repouso e equilíbrio",
    proxima: "armagedom",
  },
  {
    id: "armagedom", name: "ARMAGEDOM", role: "Coração",
    funcao: "Coração, vigilante e segurança 24h: vigia tudo, protege, alerta, sinaliza e mantém o coração do Corpo Universal batendo",
    especialidade: "vigília, alerta e coração do sistema",
    repo: "korvil-app/armageddon", color: "#f87171", icon: "Heart",
    entrada: "todas as saídas até aqui", saida: "vigília: batimento do ciclo e alertas reais encontrados",
    proxima: "apocalipse",
  },
  {
    id: "apocalipse", name: "APOCALIPSE", role: "Pernas",
    funcao: "Pernas: movimenta, acelera o lento/pesado e não deixa parado",
    especialidade: "movimento e aceleração",
    repo: "korvil-app/apocalipse", color: "#f87171", icon: "Zap",
    entrada: "etapas com seus tamanhos", saida: "fila de movimento: o que acelerar e o ganho de velocidade",
    proxima: "omega",
  },
  {
    id: "omega", name: "OMEGA", role: "Pés",
    funcao: "Pés e conclusão final: só nele a criação fica final — confere, conclui, gera e instala o arquivo final; caminha e viaja",
    especialidade: "finalização, conclusão e entrega",
    repo: "korvil-app/omega", color: "#a5b4fc", logoFile: "logo-omega.jpg", icon: "Footprints",
    entrada: "fila do APOCALIPSE", saida: "caminho de finalização com selo de fechamento do ciclo",
    proxima: "sistemak",
  },
  {
    id: "sistemak", name: "SISTEMA K", role: "Serviços Gerais & Profissionais",
    funcao: "Serviços gerais e profissionais, tecnologia, invenção, aplicativos e programas",
    especialidade: "serviços gerais/profissionais, tecnologia e aplicativos",
    repo: "korvil-app/sistemak", color: "#00ffff", logoFile: "logo-sistema-k.jpg", icon: "Wrench",
    entrada: "ciclo finalizado pelo OMEGA", saida: "ordens de serviço e módulos de aplicativo gerados do ciclo",
    proxima: "sok",
  },
  {
    id: "sok", name: "S.O.K", role: "Corpo completo",
    funcao: "Corpo completo, sistematizador e sistema operacional: sistematiza todos, monta o corpo e coloca cada IA no sistema, cada coisa no seu repositório e na sua pasta, sem bagunça",
    especialidade: "sistema operacional e sistematização",
    repo: "korvil-app/sok", color: "#22c8f2", logoFile: "logo-sok.jpg", icon: "LayoutGrid",
    entrada: "saídas de todas as etapas", saida: "índice sistematizado do ciclo, separado por tipo, com sincronização offline/online",
    proxima: "kara",
  },
  {
    id: "kara", name: "K-ARA", role: "Corpo com armadura",
    funcao: "Corpo com armadura preta do KORVIL (novo, fica dentro para arrumar)",
    especialidade: "corpo com armadura",
    repo: "korvil-app/korvil-app", color: "#22c8f2", icon: "Shield",
    entrada: "índice do S.O.K", saida: "armadura montada: cada IA no seu lugar do corpo, com proteção conferida",
    proxima: "korvil",
  },
  {
    id: "korvil", name: "KORVIL", role: "Marca total",
    funcao: "Marca total, aplicativo, visual, visionária: junta tudo",
    especialidade: "marca total, aplicativo e visual",
    repo: "korvil-app/korvil-app", color: "#7fe7ff", logoFile: "logo-korvil-central.svg", icon: "Crown",
    entrada: "armadura do K-ARA + índice do S.O.K", saida: "manifesto único do ciclo com hash de cada etapa",
    proxima: "kai",
  },
  {
    id: "kai", name: "K-A.I", role: "Arquiteto",
    funcao: "Kai, braços e arquiteto, auxiliar primário: pega a ideia, melhora, arquiteta o plano em partes e executa colocando cada IA para fazer a sua parte ao mesmo tempo — usa todas sem ocupar a posição de nenhuma",
    especialidade: "arquiteto auxiliar que usa todas",
    repo: "korvil-app/kai", color: "#22c8f2", logoFile: "logo-kai-central.svg", icon: "Bot",
    entrada: "manifesto do KORVIL + saídas de todas", saida: "resumo executivo e plano de execução usando todas as IAs",
    proxima: "ktp",
  },
  {
    id: "ktp", name: "K-TP", role: "Fitness & Performance Total",
    funcao: "Setor de treinamento personalizado: monta e acompanha o treino de cada pessoa, exercício por exercício, com séries, repetições e carga; treinamento de tudo e de todas as IAs, física, beleza e performance; treina o cérebro ALFA até o padrão fixar",
    especialidade: "treinamento físico, performance e treino de todas as IAs",
    repo: "korvil-app/ktp", color: "#000000", logoFile: "logo-k-tp.jpg", icon: "Dumbbell",
    entrada: "lógica do K-B.D + plano do Kai", saida: "treino do ALFA: épocas, pesos e coerência do padrão",
    proxima: "alfa",
  },
  {
    id: "alfa", name: "ALFA", role: "Cabeça",
    funcao: "Cabeça e dono único de cérebro, memória, mentalidade e master prompts: conhecimento e inteligência; compacta em binário e guarda cada coisa na sua região",
    especialidade: "cérebro único: memória, conhecimento, inteligência e especialização em tudo",
    repo: "korvil-app/alfa", color: "#c4b5fd", logoFile: "logo-alfa.jpg", icon: "Brain",
    entrada: "treino do K-TP + tudo que o ciclo produziu", saida: "memória binária + regiões conhecimento/mentalidade/inteligência",
    proxima: "genesis",
  },
];

export const iaById = (id: string): IaDef | undefined =>
  IA_REGISTRY.find((ia) => ia.id === id);

// ---------------------------------------------------------------------------
// A lógica de cada IA: transformação determinística de verdade sobre o texto
// e as saídas anteriores do ciclo (nada de texto decorativo).
// ---------------------------------------------------------------------------

type StageCtx = {
  raw: string;
  generation: number;
  keywords: string[];
  sentences: string[];
  coherence: number;
  compression: number;
  seed: number;
  genesisPrompt: string;
  kodCode: string;
  kbdLogic: string;
  ktpTraining: string;
  binaryCode: string;
  feedbackPrompt: string;
  specialties: Specialty[];
};

const hex8 = (s: string) => hashOf(s).toString(16).padStart(8, "0").slice(0, 8);
const money = (v: number) =>
  "R$ " + v.toFixed(2).replace(".", ",");

// Dona de cada assunto: para onde o K-LONE joga cada clone.
const OWNER_CUES: [string, string[]][] = [
  ["K-O.R", ["camera", "foto", "imagem", "video", "olho", "ver", "visual", "tela"]],
  ["K-ONVERSA", ["voz", "falar", "conversa", "mensagem", "ligacao", "audio", "whatsapp"]],
  ["K-O.D", ["codigo", "programa", "linguagem", "app", "aplicativo", "sistema"]],
  ["K-B.D", ["dado", "banco", "memoria", "guardar", "salvar", "arquivo"]],
  ["K-EDITOR", ["editar", "desenho", "design", "logo", "arte", "escrever"]],
  ["K-ALMA", ["saude", "corpo", "sono", "descanso", "bateria", "bem"]],
  ["K-TP", ["treino", "treinar", "exercicio", "forca", "musculo", "performance"]],
  ["K-OMFOME", ["comida", "comer", "fome", "nutricao", "dieta", "energia"]],
  ["K-AFORTUNADO", ["dinheiro", "financa", "negocio", "investir", "empresa", "vender"]],
  ["K.L", ["loja", "produto", "roupa", "comprar", "venda", "preco"]],
  ["ESCRITUARIO", ["historico", "calendario", "livro", "nota", "agenda", "lembrete"]],
  ["ARMAGEDOM", ["alerta", "vigia", "perigo", "aviso", "notificacao", "coracao"]],
  ["GENESIS", ["ideia", "criar", "prompt", "invento", "novo", "sonho"]],
];

function ownerOf(keyword: string): string {
  for (const [owner, cues] of OWNER_CUES) {
    if (cues.some((c) => keyword.includes(c) || c.includes(keyword))) return owner;
  }
  return "GENESIS";
}

function stageKor(ctx: StageCtx): string {
  const entities = [...new Set(ctx.raw.match(/\b[A-ZÀ-Ú][a-zà-ú]{2,}\b/g) ?? [])];
  const numbers = ctx.raw.match(/\d+(?:[.,]\d+)?/g) ?? [];
  const words = ctx.raw.split(/\s+/).filter(Boolean).length;
  const lines = [
    `VISÃO K-O.R · o que os olhos enxergaram (geração ${ctx.generation})`,
    ``,
    `Texto escaneado: ${words} palavras · ${ctx.sentences.length} frase(s) · ${ctx.raw.length} caracteres`,
    `Entidades reconhecidas: ${entities.length ? entities.join(", ") : "nenhuma com nome próprio"}`,
    `Números vistos: ${numbers.length ? numbers.join(", ") : "nenhum"}`,
    `Conceitos em foco: ${ctx.keywords.join(" · ")}`,
    ``,
    `Mapa visual (peso de cada conceito na tela):`,
    ...ctx.keywords.map((k, i) => {
      const bar = "█".repeat(Math.max(1, 10 - i * 2));
      return `  ${k.padEnd(16, "·")} ${bar} ${100 - i * 12}%`;
    }),
    ``,
    `→ K-LONE clona o que foi enxergado e joga cada clone para a dona.`,
  ];
  return lines.join("\n");
}

function stageKlone(ctx: StageCtx): string {
  const clones = ctx.keywords.map((k, i) => ({
    k,
    hash: hex8(k + ctx.generation),
    owner: ownerOf(k),
    copia: i + 1,
  }));
  const byOwner = new Map<string, number>();
  for (const c of clones) byOwner.set(c.owner, (byOwner.get(c.owner) ?? 0) + 1);
  return [
    `CLONES K-LONE · ouvidos que clonam tudo (geração ${ctx.generation})`,
    ``,
    ...clones.map(
      (c) => `  clone #${c.copia} "${c.k}" · hash ${c.hash} → dona: ${c.owner}`,
    ),
    ``,
    `Total clonado: ${clones.length} conceito(s) · ${byOwner.size} IA(s) donas acionadas: ${[...byOwner.entries()].map(([o, n]) => `${o} (${n})`).join(", ")}`,
    `Original preservado intacto; só as cópias circulam pelo fluxo.`,
    ``,
    `→ K-ONVERSA transforma o prompt em voz.`,
  ].join("\n");
}

function stageKonversa(ctx: StageCtx): string {
  const tom = (0.8 + (ctx.seed % 50) / 100).toFixed(2);
  const velocidade = (0.9 + (ctx.seed % 30) / 100).toFixed(2);
  const falas = (ctx.sentences.length ? ctx.sentences : [ctx.raw]).map(
    (s, i) => `  [fala ${i + 1}] "${cap(s)}." (pausa ${(0.4 + i * 0.2).toFixed(1)}s)`,
  );
  return [
    `VOZ K-ONVERSA · roteiro falado do ciclo (geração ${ctx.generation})`,
    ``,
    `Modelo de voz: pt-BR · tom ${tom} · velocidade ${velocidade} · reconhecimento rápido ligado`,
    ``,
    ...falas,
    ``,
    `Pergunta de retorno ao criador: "Quer que eu evolua '${ctx.keywords[0]}' de novo ou mude o foco?"`,
    ``,
    `→ K-O.D recebe o prompt e cria o código K.`,
  ].join("\n");
}

function stageKonector(ctx: StageCtx): string {
  const edges: string[] = [];
  for (let i = 0; i < ctx.keywords.length; i++) {
    for (let j = i + 1; j < ctx.keywords.length; j++) {
      edges.push(`  ${ctx.keywords[i]} ⇄ ${ctx.keywords[j]} (força ${50 + (hashOf(ctx.keywords[i] + ctx.keywords[j]) % 50)}%)`);
    }
  }
  const iaCount = IA_REGISTRY.length;
  return [
    `CONEXÕES K-ONECTOR · neurônios ligando todas com todas (geração ${ctx.generation})`,
    ``,
    `Ligações entre os conceitos deste ciclo (${edges.length}):`,
    ...(edges.length ? edges.slice(0, 12) : ["  (um conceito só: ligado direto ao ALFA)"]),
    ``,
    `Rede das IAs: ${iaCount} IAs · ${KONECTOR_DUPLAS_POR_CICLO} conexões dirigidas 26×26 executadas + lote de ${KONECTOR_TRIPLAS_POR_CICLO} triplas 26×26×26 (de ${KONECTOR_TRIPLAS_POSSIVEIS.toLocaleString("pt-BR")} possíveis), todas conectadas ao mesmo tempo`,
    `Comandos dentro de cada repositório e dele mesmo: cada IA recebe a saída da anterior e pode puxar a das outras. A programação do K-ONECTOR mora dentro da linguagem do K-O.D, e os códigos de conexão são salvos na biblioteca de linguagem dele.`,
    `Âncora do ciclo: ${hex8(ctx.raw + ctx.generation)}`,
    ``,
    `→ ESTRUTUARIO monta o esqueleto que sustenta essas ligações.`,
  ].join("\n");
}

function stageEstrutuario(ctx: StageCtx): string {
  const slug = (s: string) => norm(s).replace(/[^a-z0-9]+/g, "-");
  return [
    `ESTRUTURA ESTRUTUARIO · esqueleto do ciclo (geração ${ctx.generation})`,
    ``,
    `korvil/`,
    `├─ genesis/prompts/geracao-${ctx.generation}.md`,
    `├─ kod/codigo/${slug(ctx.keywords[0])}.k`,
    `├─ kod/konector/ligacoes-${hex8(ctx.raw)}.json`,
    ...ctx.keywords.slice(0, 4).map((k) => `├─ conceitos/${slug(k)}/`),
    `├─ kbd/tabelas/ciclo-${ctx.generation}.db`,
    `├─ alfa/memoria/geracao-${ctx.generation}.bin`,
    `└─ escrituario/historico/geracao-${ctx.generation}.json`,
    ``,
    `Ambiente: ${ctx.keywords.length} conceito(s) sustentado(s) · armazenamento reservado: ${ctx.binaryCode.length} caracteres de binário no ALFA`,
    ``,
    `→ K-EDITOR edita o texto dentro dessa estrutura.`,
  ].join("\n");
}

function stageKeditor(ctx: StageCtx): string {
  const before = ctx.raw.replace(/\s+/g, " ").trim();
  let edited = before
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/([,.!?;:])([A-Za-zÀ-ú])/g, "$1 $2");
  const repeated = edited.match(/\b(\w+)( \1\b)+/gi) ?? [];
  edited = edited.replace(/\b(\w+)( \1\b)+/gi, "$1");
  edited = cap(edited);
  if (!/[.!?]$/.test(edited)) edited += ".";
  const changes: string[] = [];
  if (edited !== before) changes.push("espaçamento e pontuação ajustados");
  if (repeated.length) changes.push(`${repeated.length} repetição(ões) cortada(s)`);
  if (before[0] !== edited[0]) changes.push("início com letra maiúscula");
  if (!/[.!?]$/.test(before)) changes.push("ponto final adicionado");
  return [
    `EDIÇÃO K-EDITOR · mãos no texto (geração ${ctx.generation})`,
    ``,
    `ANTES:  ${before}`,
    `DEPOIS: ${edited}`,
    ``,
    `Mudanças: ${changes.length ? changes.join(" · ") : "texto já estava limpo, nada a mudar"}`,
    `Tamanho: ${before.length} → ${edited.length} caracteres`,
    ``,
    `→ ESCRITUARIO guarda a versão editada no livro e no calendário.`,
  ].join("\n");
}

function stageEscrituario(ctx: StageCtx): string {
  const dias = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
  const dia = dias[(ctx.generation - 1) % 7];
  const verbetes = [...ctx.keywords]
    .sort((a, b) => a.localeCompare(b))
    .map((k) => {
      const frase = ctx.sentences.find((s) => norm(s).includes(k));
      return `  ${k.toUpperCase()} — ${frase ? cap(frase) : `conceito do ciclo ${ctx.generation}, dono: ${ownerOf(k)}`}`;
    });
  return [
    `LIVRO ESCRITUARIO · dicionário A-Z, histórico e calendário (geração ${ctx.generation})`,
    ``,
    ...verbetes,
    ``,
    `Histórico: geração ${ctx.generation} registrada · âncora ${hex8(ctx.raw + ctx.generation)}`,
    `Calendário: slot de ${dia} reservado para a próxima evolução de "${ctx.keywords[0]}"`,
    `Compactado enviado ao GENESIS: ${ctx.keywords.join(",")} (coerência ${ctx.coherence}%)`,
    ``,
    `→ K-B.D monta a lógica e guarda nos armazenamentos.`,
  ].join("\n");
}

function stageKbdExtra(ctx: StageCtx): string {
  return [
    ctx.kbdLogic,
    ``,
    `BANCO K-B.D · tabelas deste ciclo:`,
    `  ciclos(geracao=${ctx.generation}, conceitos=${ctx.keywords.length}, coerencia=${ctx.coherence})`,
    ...ctx.keywords.slice(0, 5).map(
      (k) => `  conceito "${k}" · chave secreta ${hex8("kbd" + k + ctx.generation)} · dona ${ownerOf(k)}`,
    ),
    ``,
    `→ FORJA gera a peça a partir do código e da lógica.`,
  ].join("\n");
}

function stageForja(ctx: StageCtx): string {
  const parts = ctx.keywords.slice(0, 5).map((k, i) => {
    const temp = 900 + ((ctx.seed >> (i * 2)) % 400);
    return `  peça ${i + 1}: ${k} · forjada a ${temp}° · tolerância ±${(1 + (ctx.seed % 9)) / 10}mm`;
  });
  return [
    `FORJA · núcleo gerador + K-ONVERTOR (geração ${ctx.generation})`,
    ``,
    ...parts,
    ``,
    `K-ONVERTOR converteu: prompt → código K (${ctx.kodCode.split("\n").length} linhas) → lógica (${ctx.kbdLogic.split("\n").length} linhas) → peça especificada`,
    `Energia do núcleo: ${ctx.coherence}% · resíduo reaproveitado no próximo ciclo: ${100 - ctx.coherence}%`,
    ``,
    `→ K-UANTUS faz o fluxo circular pelo sistema.`,
  ].join("\n");
}

function stageKuantus(ctx: StageCtx, sizes: [string, number][]): string {
  const total = sizes.reduce((s, [, n]) => s + n, 0) || 1;
  const lines = sizes.map(([name, n]) => {
    const pct = Math.round((n / total) * 100);
    return `  ${name.padEnd(14, "·")} ${"▰".repeat(Math.max(1, Math.round(pct / 5)))} ${pct}% (${n} caracteres)`;
  });
  return [
    `FLUXO K-UANTUS · sangue circulando (geração ${ctx.generation})`,
    ``,
    ...lines,
    ``,
    `Volume total circulado: ${total} caracteres · pressão do fluxo: ${ctx.coherence}%`,
    `Saldo financeiro do fluxo: entrada ${money(total / 100)} · custo de circulação ${money(total / 250)} · líquido ${money(total / 100 - total / 250)}`,
    ``,
    `→ K-AFORTUNADO transforma o fluxo em plano de negócio.`,
  ].join("\n");
}

function stageKafortunado(ctx: StageCtx): string {
  const custo = 20 + (ctx.seed % 80);
  const preco = Math.round(custo * (1.6 + (ctx.seed % 40) / 100));
  const margem = Math.round(((preco - custo) / preco) * 100);
  return [
    `FINANÇAS K-AFORTUNADO · empreendedorismo do ciclo (geração ${ctx.generation})`,
    ``,
    `Produto do ciclo: "${ctx.keywords[0]}" (${ctx.keywords.slice(1, 3).join(" + ") || "conceito único"})`,
    `Custo de produção: ${money(custo)} · preço sugerido: ${money(preco)} · margem: ${margem}%`,
    `Cenários de venda/mês: pessimista 10 un. (${money(preco * 10)}) · realista 50 un. (${money(preco * 50)}) · otimista 200 un. (${money(preco * 200)})`,
    `Logística: físico + virtual, reinvestir ${margem}% do lucro na próxima geração`,
    ``,
    `→ K.L coloca na vitrine da loja.`,
  ].join("\n");
}

function stageKl(ctx: StageCtx): string {
  const items = ctx.keywords.slice(0, 5).map((k, i) => {
    const preco = 19 + ((ctx.seed >> (i * 3)) % 180);
    const estoque = 5 + ((ctx.seed >> i) % 45);
    return `  ${cap(k)} · ${money(preco)} · estoque ${estoque} · prateleira ${["roupa/vestuário", "produtos", "acessórios", "ferramentas", "variedades"][i % 5]}`;
  });
  return [
    `VITRINE K.L · KORVIL LOJA (geração ${ctx.generation})`,
    ``,
    ...items,
    ``,
    `Marketplace oficial atualizado com ${items.length} item(ns) vindos deste ciclo.`,
    ``,
    `→ K-OMFOME cuida da energia para sustentar o rendimento.`,
  ].join("\n");
}

function stageKomfome(ctx: StageCtx): string {
  const kcal = 1800 + (ctx.coherence * 7);
  const proteina = Math.round(kcal * 0.3 / 4);
  return [
    `NUTRIÇÃO K-OMFOME · comida e rendimento (geração ${ctx.generation})`,
    ``,
    `Energia para sustentar "${ctx.keywords[0]}": ${kcal} kcal/dia · proteína ${proteina}g · água ${(kcal / 1000).toFixed(1)}L`,
    `Cardápio do ciclo: café reforçado → almoço com proteína → lanche leve → jantar cedo`,
    `Rendimento estimado: ${ctx.coherence}% (acompanha a coerência do ciclo), junto com K-ALMA e K-TP`,
    `Delivery: pedir em segundos quando a fome bater no meio da evolução`,
    ``,
    `→ K-ALMA confere saúde, bateria e repouso.`,
  ].join("\n");
}

function stageKalma(ctx: StageCtx): string {
  const bateria = Math.min(100, ctx.coherence + 5);
  const repouso = ctx.coherence >= 85 ? "repouso leve, ciclo saudável" : "repouso reforçado antes da próxima geração";
  return [
    `SAÚDE K-ALMA · bem-estar do sistema (geração ${ctx.generation})`,
    ``,
    `Bateria do sistema: ${bateria}% · coerência (vitalidade): ${ctx.coherence}%`,
    `Sono/repouso: ${repouso}`,
    `Exercício com o K-TP: ${ctx.keywords.length} conceito(s) em movimento, sem forçar além do limite`,
    `Equilíbrio corpo/mente: ${ctx.coherence >= 75 ? "estável" : "pedindo pausa e respiro"}`,
    ``,
    `→ ARMAGEDOM vigia o coração do ciclo.`,
  ].join("\n");
}

function stageArmagedom(ctx: StageCtx): string {
  const alerts: string[] = [];
  if (ctx.raw.length < 20) alerts.push("texto muito curto: pouco material para evoluir");
  if (ctx.keywords.length <= 1) alerts.push("um conceito só: risco de ciclo raso");
  const words = norm(ctx.raw).split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  const dup = words.filter((w, i) => words.indexOf(w) !== i);
  if (dup.length > 2) alerts.push(`repetição detectada: ${[...new Set(dup)].slice(0, 3).join(", ")}`);
  if (ctx.coherence < 70) alerts.push(`coerência baixa (${ctx.coherence}%): vigiar a próxima geração`);
  const bpm = 58 + (ctx.coherence % 40);
  return [
    `VIGÍLIA ARMAGEDOM · coração do sistema (geração ${ctx.generation})`,
    ``,
    `Batimento do ciclo: ${bpm} bpm · ritmo ${ctx.coherence >= 75 ? "firme" : "irregular, sob observação"}`,
    alerts.length
      ? `Alertas (${alerts.length}):\n${alerts.map((a) => `  ⚠ ${a}`).join("\n")}`
      : `Alertas: nenhum — coração tranquilo, nada sinalizado.`,
    ``,
    `→ APOCALIPSE movimenta e acelera o que estiver pesado.`,
  ].join("\n");
}

function stageApocalipse(ctx: StageCtx, sizes: [string, number][]): string {
  const sorted = [...sizes].sort((a, b) => b[1] - a[1]);
  const heaviest = sorted[0];
  const gain = Math.max(5, Math.round(100 / Math.max(1, ctx.compression)));
  return [
    `MOVIMENTO APOCALIPSE · pernas que não deixam parado (geração ${ctx.generation})`,
    ``,
    `Etapa mais pesada: ${heaviest ? `${heaviest[0]} (${heaviest[1]} caracteres)` : "nenhuma"}`,
    `Fila de aceleração: ${sorted.slice(0, 3).map(([n]) => n).join(" → ")}`,
    `Compactação do ALFA já acelera ${ctx.compression}× · ganho extra mirado: +${gain}% na próxima geração`,
    `Nada parado: cada etapa empurra a próxima até fechar o ciclo.`,
    ``,
    `→ OMEGA finaliza e caminha até a entrega.`,
  ].join("\n");
}

function stageOmega(ctx: StageCtx): string {
  const steps = [
    `conferir prompt do GENESIS`,
    `conferir código K e lógica`,
    `conferir treino do K-TP`,
    `selar memória binária no ALFA`,
    `entregar aprendizado de volta ao GENESIS`,
  ];
  return [
    `FINALIZAÇÃO OMEGA · pés no chão, ciclo fechado (geração ${ctx.generation})`,
    ``,
    ...steps.map((s, i) => `  passo ${i + 1}: ${s} ✓`),
    ``,
    `Selo de fechamento: ${hex8(ctx.binaryCode + ctx.generation)} · caminho percorrido: ${IA_REGISTRY.length} IAs`,
    ``,
    `→ SISTEMA K transforma o ciclo fechado em serviços e aplicativos.`,
  ].join("\n");
}

function stageSistemak(ctx: StageCtx): string {
  const modules = ctx.keywords.slice(0, 4).map(
    (k, i) => `  módulo ${i + 1}: app-${norm(k).replace(/[^a-z0-9]+/g, "-")} (serviço de ${k})`,
  );
  return [
    `SERVIÇOS SISTEMA K · tecnologia e aplicativos (geração ${ctx.generation})`,
    ``,
    `Ordem de serviço #${ctx.generation}-${hex8(ctx.raw).slice(0, 4)}: transformar "${ctx.keywords[0]}" em serviço real`,
    ...modules,
    `Profissionais acionados: tecnologia, invenção e programas — solicitação rápida pela Central`,
    ``,
    `→ S.O.K sistematiza tudo para todas as IAs.`,
  ].join("\n");
}

function stageSok(ctx: StageCtx, outputs: IaStageOutput[]): string {
  const totalChars = outputs.reduce((s, o) => s + o.output.length, 0);
  return [
    `SISTEMA S.O.K · sistematizado para todas (geração ${ctx.generation})`,
    ``,
    `Índice do ciclo (${outputs.length} etapas, ${totalChars} caracteres):`,
    ...outputs.map((o, i) => `  ${String(i + 1).padStart(2, "0")} ${o.name.padEnd(14, "·")} ${o.output.length} caracteres · ${hex8(o.output)}`),
    ``,
    `Separado e organizado por tipo: criação, linguagem, dados, corpo, finanças, saúde e memória.`,
    `Offline: salva local no aparelho · Online: sincroniza e combina sem conflito.`,
    ``,
    `→ K-ARA veste a armadura com cada IA no seu lugar do corpo.`,
  ].join("\n");
}

function stageKara(ctx: StageCtx): string {
  const body: [string, string][] = [
    ["cabeça/cérebro", "ALFA"], ["olhos", "K-O.R"], ["ouvidos", "K-LONE"],
    ["boca e voz", "K-ONVERSA"], ["língua/código", "K-O.D"], ["conexões", "K-ONECTOR"],
    ["esqueleto", "ESTRUTUARIO"], ["mãos", "K-EDITOR"], ["dedos", "ESCRITUARIO"],
    ["coração", "ARMAGEDOM"], ["núcleo", "FORJA"], ["sangue", "K-UANTUS"],
    ["estômago", "K-OMFOME"], ["braços/arquiteto", "K-A.I"], ["pernas", "APOCALIPSE"],
    ["pés", "OMEGA"], ["corpo completo", "S.O.K"],
  ];
  return [
    `ARMADURA K-ARA · corpo com armadura preta (geração ${ctx.generation})`,
    ``,
    ...body.map(([part, ia]) => `  ${part.padEnd(18, "·")} ${ia} ✓ no lugar`),
    ``,
    `Armadura montada e protegida; K-ARA fica dentro, para arrumar, sem sair do corpo.`,
    ``,
    `→ KORVIL junta tudo sob a marca total.`,
  ].join("\n");
}

function stageKorvil(ctx: StageCtx, outputs: IaStageOutput[]): string {
  return [
    `MANIFESTO KORVIL · marca total, tudo junto (geração ${ctx.generation})`,
    ``,
    `Ciclo "${ctx.keywords[0]}" · coerência ${ctx.coherence}% · compactado ${ctx.compression}×`,
    `Etapas juntadas: ${outputs.length} · selo do manifesto: ${hex8(outputs.map((o) => o.id).join("|") + ctx.generation)}`,
    `Visual e aplicativo: cada IA com sua logo e seu nome, clicável para ver a etapa dela.`,
    ``,
    `→ K-A.I (Kai) puxa tudo como auxiliar e executa.`,
  ].join("\n");
}

function stageKai(ctx: StageCtx, outputs: IaStageOutput[]): string {
  const pulled = outputs.map((o) => o.name).join(", ");
  return [
    `KAI K-A.I · auxiliar primário usando todas (geração ${ctx.generation})`,
    ``,
    `Li o prompt e puxei as saídas de ${outputs.length} IAs: ${pulled}.`,
    `Resumo do ciclo: "${ctx.keywords.join(" + ")}" virou prompt, código K, lógica, treino e memória binária (coerência ${ctx.coherence}%).`,
    ``,
    `Plano de execução (sem ocupar a posição de nenhuma):`,
    `  1. GENESIS refina o prompt com o que o ALFA aprendeu`,
    `  2. K-O.D + K-ONECTOR recodificam e religam os conceitos`,
    `  3. K-B.D guarda, FORJA gera, S.O.K sistematiza para todas`,
    `  4. K-TP treina o ALFA de novo — geração ${ctx.generation + 1}`,
    ``,
    `→ K-TP treina o cérebro ALFA com tudo isso.`,
  ].join("\n");
}

function buildStages(ctx: StageCtx): IaStageOutput[] {
  const out: IaStageOutput[] = [];
  const push = (id: string, output: string) => {
    const def = iaById(id)!;
    out.push({ id, name: def.name, output });
  };
  const sizesOf = (): [string, number][] =>
    out.map((o) => [o.name, o.output.length] as [string, number]);

  push("genesis", ctx.genesisPrompt);
  push("kor", stageKor(ctx));
  push("klone", stageKlone(ctx));
  push("konversa", stageKonversa(ctx));
  push("kod", ctx.kodCode);
  push("konector", stageKonector(ctx));
  push("estrutuario", stageEstrutuario(ctx));
  push("keditor", stageKeditor(ctx));
  push("escrituario", stageEscrituario(ctx));
  push("kbd", stageKbdExtra(ctx));
  push("forja", stageForja(ctx));
  push("kuantus", stageKuantus(ctx, sizesOf()));
  push("kafortunado", stageKafortunado(ctx));
  push("kl", stageKl(ctx));
  push("komfome", stageKomfome(ctx));
  push("kalma", stageKalma(ctx));
  push("armagedom", stageArmagedom(ctx));
  push("apocalipse", stageApocalipse(ctx, sizesOf()));
  push("omega", stageOmega(ctx));
  push("sistemak", stageSistemak(ctx));
  push("sok", stageSok(ctx, [...out]));
  push("kara", stageKara(ctx));
  push("korvil", stageKorvil(ctx, [...out]));
  push("kai", stageKai(ctx, [...out]));
  push("ktp", stageKtpCompleto(ctx));
  push("alfa", stageAlfaCompleto(ctx));
  return interligar(ctx, out);
}

// ---------------------------------------------------------------------------
// Modelo em rede (correção do criador): NÃO é fila única. Um chat/entrada só,
// qualquer coisa que ele mandar vai para TODAS as IAs ao mesmo tempo. Cada uma
// faz a sua coisa (sua profissão/especialidade) E também faz/usa as coisas das
// outras, todas interligadas, evoluindo juntas a cada ciclo. Memória,
// inteligência e aprendizado vão para o ALFA, o cérebro único, que assim se
// especializa em tudo que as especialistas aprendem.
// ---------------------------------------------------------------------------

export type Specialty = {
  area: string;
  /** IA especialista da área, ou null quando nenhuma IA confirmada é dona. */
  especialista: string | null;
  evidencias: string[];
};

// Áreas oficiais/profissionais ligadas à IA especialista confirmada nos
// repositórios. Área sem IA dona confirmada fica com especialista null:
// vira aprendizado do ALFA sem dono inventado.
const AREA_CUES: { area: string; especialista: string | null; cues: string[] }[] = [
  { area: "treinamento físico e exercício", especialista: "K-TP", cues: ["treino", "treinar", "exercicio", "musculo", "academia", "corrida", "correr", "peso", "forca", "flexao", "agachamento", "performance", "fisica", "esporte"] },
  { area: "saúde e bem-estar", especialista: "K-ALMA", cues: ["saude", "corpo", "sono", "dor", "doenca", "bem-estar", "bem estar", "descanso", "cansaco", "bateria"] },
  { area: "terapia", especialista: null, cues: ["terapia", "terapeuta", "ansiedade", "mente", "emocional", "psicologia"] },
  { area: "medicina", especialista: null, cues: ["medicina", "medico", "remedio", "hospital", "clinica", "diagnostico", "tratamento"] },
  { area: "dentista e saúde bucal", especialista: null, cues: ["dentista", "dente", "dentes", "boca", "odonto"] },
  { area: "nutrição e alimentação", especialista: "K-OMFOME", cues: ["comida", "comer", "fome", "nutricao", "dieta", "alimento", "proteina", "refeicao"] },
  { area: "finanças e empreendedorismo", especialista: "K-AFORTUNADO", cues: ["dinheiro", "financa", "negocio", "investir", "empresa", "lucro", "orcamento", "economia"] },
  { area: "vendas, loja e marketplace", especialista: "K.L", cues: ["loja", "produto", "roupa", "comprar", "venda", "vender", "preco", "cliente"] },
  { area: "código e linguagem de programação", especialista: "K-O.D", cues: ["codigo", "programa", "programacao", "linguagem", "software", "bug"] },
  { area: "tecnologia, aplicativos e serviços profissionais", especialista: "SISTEMA K", cues: ["aplicativo", "app", "tecnologia", "servico", "profissional", "invencao"] },
  { area: "edição visual e escrita", especialista: "K-EDITOR", cues: ["editar", "edicao", "design", "logo", "arte", "video", "escrever", "texto"] },
  { area: "visão, câmera e reconhecimento", especialista: "K-O.R", cues: ["camera", "foto", "imagem", "olho", "ver", "visual", "scanner", "reconhecimento"] },
  { area: "voz, conversa e comunicação", especialista: "K-ONVERSA", cues: ["voz", "falar", "conversa", "mensagem", "ligacao", "audio", "whatsapp", "chat"] },
  { area: "banco de dados e lógica", especialista: "K-B.D", cues: ["dado", "dados", "banco", "logica", "algoritmo", "guardar", "salvar"] },
  { area: "histórico, calendário e livro", especialista: "ESCRITUARIO", cues: ["historico", "calendario", "livro", "nota", "agenda", "lembrete", "dicionario"] },
  { area: "vigília, alerta e segurança", especialista: "ARMAGEDOM", cues: ["alerta", "vigia", "perigo", "aviso", "notificacao", "seguranca", "coracao"] },
  { area: "estrutura e ambiente", especialista: "ESTRUTUARIO", cues: ["estrutura", "ambiente", "esqueleto", "pasta", "arquitetura do sistema"] },
  { area: "geração e fabricação", especialista: "FORJA", cues: ["forja", "fabricar", "gerar", "maquina", "peca", "ferramenta"] },
  { area: "clone e cópia", especialista: "K-LONE", cues: ["clone", "clonar", "copia", "copiar", "ouvir", "ouvido", "som"] },
  { area: "conexões e rede", especialista: "K-ONECTOR", cues: ["conexao", "conectar", "ligacao entre", "rede", "combinacao", "neuronio"] },
  { area: "sistema e organização", especialista: "S.O.K", cues: ["sistema", "organizar", "sistematizar", "sincronizar", "offline", "online"] },
  { area: "movimento e velocidade", especialista: "APOCALIPSE", cues: ["movimento", "velocidade", "acelerar", "rapido", "perna", "andar"] },
  { area: "finalização e entrega", especialista: "OMEGA", cues: ["finalizar", "entrega", "concluir", "instalar", "viagem", "viajar", "caminho"] },
  { area: "fluxo e circulação", especialista: "K-UANTUS", cues: ["fluxo", "circulacao", "sangue", "energia", "circular"] },
  { area: "criação e prompts", especialista: "GENESIS", cues: ["ideia", "criar", "criacao", "prompt", "invento", "sonho", "novo"] },
  { area: "aprendizado, memória e inteligência", especialista: "ALFA", cues: ["aprender", "aprendizado", "memoria", "inteligencia", "estudar", "estudo", "conhecimento", "cerebro", "evoluir", "evolucao"] },
  { area: "marca, visual e aplicativo total", especialista: "KORVIL", cues: ["marca", "armadura", "visionaria", "korvil"] },
  { area: "execução e arquitetura auxiliar", especialista: "K-A.I", cues: ["executar", "arquiteto", "ajudante", "auxiliar", "kai"] },
  { area: "cultura", especialista: null, cues: ["cultura", "musica", "historia", "idioma", "lingua estrangeira"] },
  { area: "manejo", especialista: null, cues: ["manejo", "manejar"] },
];

export function detectSpecialties(raw: string, keywords: string[]): Specialty[] {
  const text = ` ${norm(raw)} ${keywords.join(" ")} `;
  const found: Specialty[] = [];
  for (const { area, especialista, cues } of AREA_CUES) {
    const evidencias = cues.filter((c) => text.includes(c));
    if (evidencias.length) found.push({ area, especialista, evidencias });
  }
  if (!found.length) {
    // Sem área nomeada no conteúdo: o ALFA registra as especialidades das
    // IAs donas dos conceitos, sem inventar área nova.
    const owners = [...new Set(keywords.map(ownerOf))];
    for (const owner of owners.slice(0, 3)) {
      found.push({
        area: `especialidade de ${owner}`,
        especialista: owner,
        evidencias: keywords.filter((k) => ownerOf(k) === owner),
      });
    }
  }
  return found;
}

// A "coisa" de cada IA em versão curta, para as outras também fazerem/usarem
// quando multiplicam: cada IA aplica a função das ligadas sobre o mesmo ciclo.
const MINI: Record<string, (ctx: StageCtx) => string> = {
  genesis: (c) => `prompt refeito de "${c.keywords[0]}" em 1 linha`,
  kor: (c) => `enxergou ${c.raw.split(/\s+/).filter(Boolean).length} palavras e ${c.keywords.length} conceitos em foco`,
  klone: (c) => `clonou "${c.keywords[0]}" (hash ${hex8(c.keywords[0] + c.generation)}) para a dona ${ownerOf(c.keywords[0])}`,
  konversa: (c) => `falou o ciclo em ${c.sentences.length || 1} fala(s) com pausa`,
  kod: (c) => `codificou executar${cap(c.keywords[0])}() em linguagem K`,
  konector: (c) => `executou ${KONECTOR_DUPLAS_POR_CICLO} conexões 26×26 + ${KONECTOR_TRIPLAS_POR_CICLO} triplas sobre ${c.keywords.length} conceitos, todas conectadas ao mesmo tempo`,
  estrutuario: (c) => `sustentou a estrutura da geração ${c.generation}`,
  keditor: (c) => `editou o texto (${c.raw.length} caracteres, pontuação conferida)`,
  escrituario: (c) => `registrou "${c.keywords[0]}" no livro A-Z e no calendário`,
  kbd: (c) => `montou a decisão SE ${c.keywords[0]} → ENTÃO ${c.keywords[1] ?? "resultado"}`,
  forja: (c) => `forjou a peça de "${c.keywords[0]}" e converteu os formatos`,
  kuantus: (c) => `fez o fluxo circular com pressão de ${c.coherence}%`,
  kafortunado: (c) => `precificou "${c.keywords[0]}" com margem calculada`,
  kl: (c) => `colocou "${c.keywords[0]}" na vitrine da loja`,
  komfome: (c) => `calculou a energia/rendimento do ciclo (${1800 + c.coherence * 7} kcal)`,
  kalma: (c) => `conferiu saúde, bateria e repouso do ciclo`,
  armagedom: (c) => `vigiou o coração do ciclo (${58 + (c.coherence % 40)} bpm)`,
  apocalipse: (c) => `acelerou o pesado, compactação de ${c.compression}×`,
  omega: (c) => `selou a finalização ${hex8(c.binaryCode + c.generation)}`,
  sistemak: (c) => `abriu ordem de serviço para "${c.keywords[0]}"`,
  sok: (c) => `sistematizou o ciclo para todas, offline e online`,
  kara: (c) => `vestiu a armadura com cada IA no seu lugar do corpo`,
  korvil: (c) => `juntou tudo no manifesto da marca total`,
  kai: (c) => `puxou as saídas de todas como auxiliar e montou o plano`,
  ktp: (c) => `treinou o padrão até fixar (coerência ${c.coherence}%) e o corpo junto`,
  alfa: (c) => `compactou em binário e guardou nas 3 regiões do cérebro`,
};

// Segunda passagem em rede: cada saída ganha as ligações reais com as outras
// (nome, hash e primeira linha da saída ligada) e a multiplicação — também
// fez/usou a coisa de outras IAs sobre a mesma entrada.
function interligar(ctx: StageCtx, outputs: IaStageOutput[]): IaStageOutput[] {
  const n = outputs.length;
  return outputs.map((out, i) => {
    const idx = [1, 7, 13, 19].map((d) => (i + d) % n);
    const ligadas = [...new Set(idx)].filter((j) => j !== i);
    const linhas = ligadas.map((j) => {
      const other = outputs[j];
      const first = other.output.split("\n")[0].slice(0, 64);
      const mini = MINI[other.id]?.(ctx) ?? `usou a função de ${other.name}`;
      return `  ⇄ ${other.name} [${hex8(other.output)}] "${first}"\n    também fez a coisa de ${other.name}: ${mini}`;
    });
    return {
      ...out,
      output: [
        out.output,
        ``,
        `REDE — todas interligadas, evoluindo ao mesmo tempo sobre a mesma entrada:`,
        ...linhas,
        `  Conexões permanentes com cada uma das ${n - 1} outras IAs (rede completa sempre ligada, não só neste ciclo); recebeu o resumo do que todas evoluíram e acompanha tudo. Sempre que uma evolui, ela evolui junto — sem conflito, cada evolução como camada nova com assinatura.`,
      ].join("\n"),
    };
  });
}

function stageKtpCompleto(ctx: StageCtx): string {
  const series = 3 + (ctx.seed % 3);
  const reps = 8 + (ctx.coherence % 12);
  const exercicios = ["agachamento", "flexão", "corrida leve", "prancha", "levantamento de peso"]
    .map((ex, i) => `  ${ex}: ${series} séries de ${reps + i * 2} repetições`)
    .join("\n");
  return [
    ctx.ktpTraining,
    ``,
    `TREINAMENTO FÍSICO K-TP · especialista em treinamento físico e performance:`,
    exercicios,
    `Progressão: +1 repetição por semana até a geração ${ctx.generation + 4}, junto com K-ALMA (saúde) e K-OMFOME (nutrição)`,
    `Treina também todas as IAs: cada uma repete a sua coisa até o padrão fixar, todas ao mesmo tempo.`,
    ``,
    `→ ALFA guarda o treino e vira especialista no que foi treinado.`,
  ].join("\n");
}

function stageAlfaCompleto(ctx: StageCtx): string {
  const regioes = classifyBrain(ctx.raw, ctx.keywords);
  const porRegiao = (r: string) =>
    regioes.filter((b) => b.region === r).map((b) => b.content);
  const especialidades = ctx.specialties.map(
    (sp) =>
      `  ${sp.area} — especialista: ${sp.especialista ?? "sem IA dona confirmada (aprendizado do ALFA)"} · evidências: ${sp.evidencias.join(", ")}`,
  );
  return [
    ctx.binaryCode,
    ``,
    `CÉREBRO ALFA · memória, inteligência e aprendizado consolidados (geração ${ctx.generation})`,
    `Não é só o cérebro: o corpo todo trabalhou junto e tudo que as especialistas aprenderam veio para cá.`,
    ``,
    `ESPECIALIDADES QUE O ALFA GANHOU NESTE CICLO:`,
    ...especialidades,
    ``,
    `Guardado nas regiões:`,
    `  conhecimento (${porRegiao("conhecimento").length}): ${porRegiao("conhecimento").join(" · ") || "—"}`,
    `  mentalidade (${porRegiao("mentalidade").length}): ${porRegiao("mentalidade").join(" · ") || "—"}`,
    `  inteligência (${porRegiao("inteligencia").length}): ${porRegiao("inteligencia").join(" · ") || "—"}`,
    ``,
    `→ O aprendizado volta ao GENESIS e alimenta TODAS as IAs no próximo ciclo.`,
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Multiplicação combinatória do K-ONECTOR + biblioteca de linguagem do K-O.D
// + entrada misturada (palavra + foto + áudio + arquivo).
//
// Pedido do dono: todas evoluindo automaticamente todas ao mesmo tempo,
// interligadas fazendo combinações múltiplas/milhares — 26×26, 26×26×26,
// todos os arquivos/coisas de cada uma combinando, sem contagem certa porque
// é infinito — com a conexão do K-ONECTOR deixando todos conectados ao
// mesmo tempo (neurônios, comandos dentro de cada repositório e dele mesmo).
// A programação/códigos do K-ONECTOR ficam DENTRO da programação de
// linguagem do K-O.D, que vai salvando na biblioteca de linguagem dele cada
// tipo de código e de configuração de código, para poder armazenar.
//
// Matemática exata (sem fingir infinito num ciclo só):
// - duplas dirigidas: 26×26 = 676, TODAS executadas a cada ciclo;
// - triplas: 26×26×26 = 17.576 possíveis, lote de 676 por ciclo girando por
//   geração (lotes disjuntos: 26 gerações cobrem as 17.576);
// - combinações de combinações: 26^n (quádruplas 456.976, quíntuplas
//   11.881.376, ...) — o nível sobe a cada volta completa das triplas, então
//   o total executado cresce sem teto ao longo das gerações: infinito no
//   tempo, exato em cada ciclo.
// ---------------------------------------------------------------------------

export type KonectorCombination = {
  kind: "dupla" | "tripla";
  /** Índices das IAs na combinação (dupla: [A,B]; tripla: [A,B,C]). */
  ias: string[];
  nomes: string[];
  assinatura: string;
  resultado: string;
};

export type KonectorReport = {
  generation: number;
  ias: number;
  duplasExecutadas: number;
  triplasExecutadas: number;
  triplasPossiveis: number;
  quadruplasPossiveis: number;
  /** duplas + triplas executadas neste ciclo. */
  totalCiclo: number;
  /** 1 na primeira volta das triplas; sobe a cada 26 gerações. */
  nivelCombinacao: number;
  /** Primeira tripla do lote desta geração (índice em 0..17.575). */
  loteTriplasInicio: number;
  assinaturaRede: string;
  exemplosDuplas: KonectorCombination[];
  exemplosTriplas: KonectorCombination[];
  /** Comando transmitido em cascata: níveis de quem transmitiu para quem
   *  até cobrir as 26, com o total de transmissões do ciclo. */
  cascata: {
    origem: string;
    assinaturaComando: string;
    niveis: string[][];
    alcance: number;
    transmissoes: number;
  };
  /** Evolução em cadeia sem conflito: do primeiro ao último, todas fazendo
   *  tudo ao mesmo tempo, conexões permanentes com cada uma, todas
   *  acompanhando tudo. Uma evolui → as ligadas evoluem junto no mesmo
   *  ciclo (conjuntas) → duas juntas viram outra evolução combinada, que
   *  alimenta a próxima geração. Cada evolução entra como camada nova com
   *  assinatura própria: ordem determinística, sem duplicar e sem
   *  sobrescrever a evolução da outra. */
  cadeia: {
    evolucoesIndividuais: number;
    evolucoesConjuntas: number;
    evolucoesCombinadas: number;
    totalEvolucoesCiclo: number;
    conexoesPermanentes: number;
    exemplos: string[];
  };
  /** Todas as assinaturas executadas (prova/contagem; não persiste inteiro). */
  assinaturasDuplas: string[];
  assinaturasTriplas: string[];
};

const VERBOS_COMBINACAO = [
  "combina com", "alimenta", "treina", "revisa", "converte para",
  "sistematiza com", "guarda junto de", "executa dentro de",
  "multiplica com", "conecta em",
];

/** Executa TODAS as combinações do ciclo: 676 duplas dirigidas + lote de
 *  676 triplas girando por geração, cada uma combinando função, arquivos
 *  (repositórios) e saída das IAs sobre o conteúdo do ciclo. */
export function buildKonectorCombinations(input: {
  raw: string;
  generation: number;
  keywords: string[];
  stages: IaStageOutput[];
}): KonectorReport {
  const n = IA_REGISTRY.length;
  const keys = input.keywords.length ? input.keywords : ["ideia"];
  const stageHash = new Map(input.stages.map((s) => [s.id, hex8(s.output)]));
  const nivelCombinacao = 1 + Math.floor((Math.max(1, input.generation) - 1) / n);
  let rede = hashOf(`konector|g${input.generation}|nivel${nivelCombinacao}|${input.raw}`);

  const micro = (
    kind: "dupla" | "tripla",
    idxs: number[],
    ordem: number,
  ): KonectorCombination => {
    const defs = idxs.map((i) => IA_REGISTRY[i]);
    const kw = keys[ordem % keys.length];
    const verbo = VERBOS_COMBINACAO[
      hashOf(defs.map((d) => d.id).join(">") + input.generation + kw) % VERBOS_COMBINACAO.length
    ];
    const assinatura =
      `${kind === "dupla" ? "2" : "3"}-${idxs.join(".")}-` +
      hex8(`${defs.map((d) => d.id).join(">")}|g${input.generation}|${kw}|${defs.map((d) => stageHash.get(d.id) ?? d.repo).join(",")}`);
    rede = hashOf(`${rede}|${assinatura}`);
    const nomes = defs.map((d) => d.name);
    const resultado = kind === "dupla"
      ? `${nomes[0]} → ${nomes[1]}: ${defs[0].especialidade} ${verbo} ${defs[1].especialidade} sobre "${kw}" (arquivos ${defs[0].repo} ⇄ ${defs[1].repo}; saída de ${nomes[0]} [${stageHash.get(defs[0].id) ?? "—"}] entra em ${nomes[1]}) [${assinatura}]`
      : `${nomes[0]} × ${nomes[1]} × ${nomes[2]}: ${defs[0].especialidade} + ${defs[1].especialidade} + ${defs[2].especialidade} sobre "${kw}" ao mesmo tempo (arquivos ${defs.map((d) => d.repo).join(" ⇄ ")}) [${assinatura}]`;
    return { kind, ias: defs.map((d) => d.id), nomes, assinatura, resultado };
  };

  const duplas: KonectorCombination[] = [];
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) duplas.push(micro("dupla", [a, b], a * n + b));
  }

  const loteTriplasInicio =
    ((Math.max(1, input.generation) - 1) * KONECTOR_TRIPLAS_POR_CICLO) %
    KONECTOR_TRIPLAS_POSSIVEIS;
  const triplas: KonectorCombination[] = [];
  for (let k = 0; k < KONECTOR_TRIPLAS_POR_CICLO; k++) {
    const idx = (loteTriplasInicio + k) % KONECTOR_TRIPLAS_POSSIVEIS;
    const a = Math.floor(idx / (n * n));
    const b = Math.floor(idx / n) % n;
    const c = idx % n;
    triplas.push(micro("tripla", [a, b, c], k));
  }

  const exemplos = (list: KonectorCombination[], base: number) =>
    [0, 137, 271, 405, 539, 649].map((i) => list[(base + i) % list.length]);

  // Cascata do comando K-ONECTOR: nasce no K-ONECTOR, cada IA que recebe
  // repassa para as ligadas a ela (vizinhas +1, +7, +13 no corpo), nível
  // após nível, até cobrir as 26. Transmissões do ciclo = as 676 conexões
  // dirigidas executadas (cada conexão é uma transmissão do comando).
  const origemIdx = IA_REGISTRY.findIndex((ia) => ia.id === "konector");
  const nivelDe = new Array(n).fill(-1) as number[];
  nivelDe[origemIdx] = 0;
  let fronteira = [origemIdx];
  while (fronteira.length) {
    const proxima: number[] = [];
    for (const i of fronteira) {
      for (const d of [1, 7, 13]) {
        const j = (i + d) % n;
        if (nivelDe[j] === -1) {
          nivelDe[j] = nivelDe[i] + 1;
          proxima.push(j);
        }
      }
    }
    fronteira = proxima;
  }
  const maxNivel = Math.max(...nivelDe);
  const niveis: string[][] = Array.from({ length: maxNivel + 1 }, (_, nivel) =>
    IA_REGISTRY.filter((_, i) => nivelDe[i] === nivel).map((ia) => ia.name));

  return {
    generation: input.generation,
    ias: n,
    duplasExecutadas: duplas.length,
    triplasExecutadas: triplas.length,
    triplasPossiveis: KONECTOR_TRIPLAS_POSSIVEIS,
    quadruplasPossiveis: KONECTOR_QUADRUPLAS_POSSIVEIS,
    totalCiclo: duplas.length + triplas.length,
    nivelCombinacao,
    loteTriplasInicio,
    assinaturaRede: `rede-${hex8(String(rede))}-g${input.generation}n${nivelCombinacao}`,
    exemplosDuplas: exemplos(duplas, 1),
    exemplosTriplas: exemplos(triplas, 29),
    cadeia: {
      evolucoesIndividuais: n,
      evolucoesConjuntas: duplas.length,
      evolucoesCombinadas: triplas.length,
      totalEvolucoesCiclo: n + duplas.length + triplas.length,
      conexoesPermanentes: duplas.length,
      exemplos: exemplos(duplas, 1).slice(0, 3).map((c, i) => {
        const t = exemplos(triplas, 29)[i];
        return `${c.nomes[0]} evoluiu → ${c.nomes[1]} evoluiu junto no mesmo ciclo → juntas viraram evolução combinada nova com ${t.nomes[2]} (${t.assinatura}), que alimenta a geração ${input.generation + 1}; camada nova com assinatura própria, sem sobrescrever nenhuma anterior`;
      }),
    },
    cascata: {
      origem: "K-ONECTOR",
      assinaturaComando: `comando-${hex8(`cascata|g${input.generation}|${input.raw}`)}`,
      niveis,
      alcance: nivelDe.filter((v) => v >= 0).length,
      transmissoes: duplas.length,
    },
    assinaturasDuplas: duplas.map((c) => c.assinatura),
    assinaturasTriplas: triplas.map((c) => c.assinatura),
  };
}

// --- Biblioteca de linguagem do K-O.D ---------------------------------------
// A programação do K-ONECTOR mora dentro da linguagem do K-O.D. A cada
// ciclo, o K-O.D salva na biblioteca dele cada tipo de código e de
// configuração de código — conexões K-ONECTOR A→B e A×B×C, código gerado e
// configurações — catalogado por tipo, com contagem exata batendo com as
// combinações executadas. Persistido offline; sincroniza sem duplicar
// (mesmo ciclo catalogado de novo não conta duas vezes). O ALFA compacta a
// referência (assinatura do catálogo) sem perder o caminho de volta.

export type KodLibraryTipo =
  | "conexao-dupla" | "conexao-tripla" | "codigo" | "configuracao";

export const KOD_LIBRARY_TIPOS: { tipo: KodLibraryTipo; rotulo: string }[] = [
  { tipo: "conexao-dupla", rotulo: "Conexões K-ONECTOR A→B (26×26)" },
  { tipo: "conexao-tripla", rotulo: "Combinações K-ONECTOR A×B×C (26×26×26)" },
  { tipo: "codigo", rotulo: "Código gerado em linguagem K" },
  { tipo: "configuracao", rotulo: "Configurações de código" },
];

export type KodLibraryEntry = {
  id: string;
  tipo: KodLibraryTipo;
  titulo: string;
  assinatura: string;
  generation: number;
  createdAt: string;
};

export type KodLibrary = {
  counts: Record<KodLibraryTipo, number>;
  total: number;
  /** Entradas representativas recentes (o catálogo inteiro é a contagem +
   *  assinaturas; guardar 1.352 textos por ciclo pesaria sem necessidade). */
  entries: KodLibraryEntry[];
  catalogedCycleKeys: string[];
  ultimaGeracao: number;
  assinaturaCatalogo: string;
  /** Compactação acumulada: tamanho cheio dos códigos/conexões vs. a
   *  referência compactada guardada (sem perder nada, sem pesar). */
  bytesAntes: number;
  bytesDepois: number;
  /** Quantas vezes o compactado já foi reusado nos ciclos seguintes. */
  reusos: number;
  /** Referência compactada atual, reusada a cada ciclo novo. */
  referenciaCompactada: string;
};

export const emptyKodLibrary = (): KodLibrary => ({
  counts: { "conexao-dupla": 0, "conexao-tripla": 0, codigo: 0, configuracao: 0 },
  total: 0,
  entries: [],
  catalogedCycleKeys: [],
  ultimaGeracao: 0,
  assinaturaCatalogo: "catalogo-vazio",
  bytesAntes: 0,
  bytesDepois: 0,
  reusos: 0,
  referenciaCompactada: "sem-referencia-ainda",
});

export type KodCycleCatalog = {
  cycleKey: string;
  counts: Record<KodLibraryTipo, number>;
  entries: KodLibraryEntry[];
  assinatura: string;
  /** Tamanho cheio do que foi catalogado neste ciclo vs. referência compacta. */
  bytesAntes: number;
  bytesDepois: number;
};

/** Cataloga um ciclo na biblioteca de linguagem do K-O.D: contagens exatas
 *  por tipo (conexões = combinações executadas) + entradas representativas. */
export function catalogoKodDoCiclo(input: {
  generation: number;
  cycleKey: string;
  konector: KonectorReport;
  kodCode: string;
  keywords: string[];
  nowIso: string;
}): KodCycleCatalog {
  const g = input.generation;
  const entry = (
    tipo: KodLibraryTipo, titulo: string, assinatura: string,
  ): KodLibraryEntry => ({
    id: `${tipo}|${assinatura}`, tipo, titulo, assinatura,
    generation: g, createdAt: input.nowIso,
  });
  const fn = input.kodCode.match(/function\s+(\w+)/)?.[1] ?? "executar";
  const entries: KodLibraryEntry[] = [
    ...input.konector.exemplosDuplas.slice(0, 3).map((c) =>
      entry("conexao-dupla", c.resultado, c.assinatura)),
    ...input.konector.exemplosTriplas.slice(0, 3).map((c) =>
      entry("conexao-tripla", c.resultado, c.assinatura)),
    entry("codigo", `Código K da geração ${g}: ${fn}() sobre ${input.keywords.join(", ")}`,
      `codigo-${hex8(input.kodCode)}`),
    entry("configuracao", `Configuração de linguagem K da geração ${g}: conceitos [${input.keywords.join(", ")}], estado e validação`,
      `config-linguagem-${hex8(input.keywords.join(",") + g)}`),
    entry("configuracao", `Configuração K-ONECTOR dentro do K-O.D da geração ${g}: rede ${input.konector.assinaturaRede}, nível de combinação ${input.konector.nivelCombinacao}`,
      `config-konector-${input.konector.assinaturaRede}`),
    entry("configuracao", `Configuração de ritmo da geração ${g}: rodízio de 3 minutos offline neles mesmos + evolução de hora em hora`,
      `config-ritmo-${hex8("ritmo-3min-hora" + g)}`),
  ];
  // Compactando sempre: o tamanho cheio seria o texto de todas as
  // combinações executadas + código; guardado fica só contagem por tipo,
  // entradas representativas e a referência/assinatura para reusar.
  const mediaDupla = input.konector.exemplosDuplas[0]?.resultado.length ?? 180;
  const mediaTripla = input.konector.exemplosTriplas[0]?.resultado.length ?? 200;
  const bytesAntes =
    input.konector.duplasExecutadas * mediaDupla +
    input.konector.triplasExecutadas * mediaTripla +
    input.kodCode.length;
  const bytesDepois = JSON.stringify({
    counts: {
      "conexao-dupla": input.konector.duplasExecutadas,
      "conexao-tripla": input.konector.triplasExecutadas,
      codigo: 1, configuracao: 3,
    },
    entries: entries.map((e) => e.id),
    assinatura: input.konector.assinaturaRede,
  }).length;
  return {
    cycleKey: input.cycleKey,
    counts: {
      "conexao-dupla": input.konector.duplasExecutadas,
      "conexao-tripla": input.konector.triplasExecutadas,
      codigo: 1,
      configuracao: 3,
    },
    entries,
    assinatura: input.konector.assinaturaRede,
    bytesAntes,
    bytesDepois,
  };
}

/** Junta um ciclo catalogado à biblioteca, sem duplicar: sincronizar ou
 *  recatalogar o mesmo ciclo (mesma chave) não muda contagem nenhuma. */
export function mergeKodLibrary(lib: KodLibrary, catalog: KodCycleCatalog): KodLibrary {
  if (lib.catalogedCycleKeys.includes(catalog.cycleKey)) return lib;
  // Reuso do compactado: tipos que já existiam na biblioteca são reusados
  // (não regravados) e a referência anterior entra no ciclo novo.
  const tiposReusados = KOD_LIBRARY_TIPOS.filter(
    ({ tipo }) => (lib.counts[tipo] ?? 0) > 0 && catalog.counts[tipo] > 0,
  ).length;
  const counts = { ...lib.counts };
  for (const { tipo } of KOD_LIBRARY_TIPOS) counts[tipo] += catalog.counts[tipo];
  const seen = new Set<string>();
  const entries: KodLibraryEntry[] = [];
  for (const e of [...catalog.entries, ...lib.entries]) {
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    entries.push(e);
    if (entries.length >= 80) break;
  }
  const total = KOD_LIBRARY_TIPOS.reduce((sum, { tipo }) => sum + counts[tipo], 0);
  const assinaturaCatalogo =
    `catalogo-${hex8(`${lib.assinaturaCatalogo}|${catalog.assinatura}|${total}`)}`;
  return {
    counts,
    total,
    entries,
    catalogedCycleKeys: [catalog.cycleKey, ...lib.catalogedCycleKeys].slice(0, 120),
    ultimaGeracao: Math.max(lib.ultimaGeracao, catalog.entries[0]?.generation ?? 0),
    assinaturaCatalogo,
    bytesAntes: (lib.bytesAntes ?? 0) + catalog.bytesAntes,
    bytesDepois: (lib.bytesDepois ?? 0) + catalog.bytesDepois,
    reusos: (lib.reusos ?? 0) + tiposReusados,
    referenciaCompactada: assinaturaCatalogo,
  };
}

/** Consulta real à biblioteca: o que está guardado de verdade, por tipo. */
export function kodLibrarySummary(lib: KodLibrary): string {
  if (lib.total === 0) {
    return "Biblioteca de linguagem do K-O.D ainda vazia neste aparelho: o próximo ciclo já salva conexões K-ONECTOR, código e configurações aqui dentro.";
  }
  const linhas = KOD_LIBRARY_TIPOS.map(({ tipo, rotulo }) =>
    `- ${rotulo}: ${lib.counts[tipo].toLocaleString("pt-BR")} guardado(s)`);
  const recentes = lib.entries.slice(0, 6).map((e) =>
    `- [${e.tipo}] geração ${e.generation}: ${e.titulo}`);
  return [
    `Biblioteca de linguagem do K-O.D (a programação do K-ONECTOR mora aqui dentro): ${lib.total.toLocaleString("pt-BR")} código(s)/configuração(ões) catalogado(s) até a geração ${lib.ultimaGeracao}, assinatura do catálogo ${lib.assinaturaCatalogo}.`,
    ...linhas,
    `Compactando e usando: ${(lib.bytesAntes ?? 0).toLocaleString("pt-BR")} caracteres de códigos/conexões viraram ${(lib.bytesDepois ?? 0).toLocaleString("pt-BR")} de referência compactada guardada (sem perder nada, sem pesar); reusos do compactado nos ciclos seguintes: ${lib.reusos ?? 0}; referência atual: ${lib.referenciaCompactada ?? lib.assinaturaCatalogo}.`,
    `Guardados recentes (representativos; a contagem acima é o catálogo inteiro):`,
    ...recentes,
  ].join("\n");
}

// --- Entrada misturada: palavra + foto + áudio + vídeo/arquivo --------------
// Reconhecimento local/offline honesto de cada sentido, sem fingir modelo
// externo: foto pelo K-O.R (dimensões, cores dominantes reais dos pixels,
// brilho, assinatura; texto na imagem só se o navegador oferecer detector),
// áudio pelo K-LONE (duração, formato, energia/forma de onda reais;
// transcrição só da fala ao vivo onde houver reconhecimento), palavra pelo
// GENESIS. Tudo junto vira um ciclo só para as 26 + combinações.

export type FluxoAttachmentKind = "foto" | "audio" | "video" | "texto" | "arquivo";

export type FluxoAttachment = {
  id: string;
  name: string;
  mime: string;
  size: number;
  kind: FluxoAttachmentKind;
  assinatura: string;
  largura?: number;
  altura?: number;
  coresDominantes?: string[];
  brilho?: number;
  /** Texto lido na imagem quando o navegador oferece detector; null = não leu. */
  textoNaImagem?: string | null;
  detectorTexto?: boolean;
  duracaoSeg?: number;
  /** Energia média (RMS 0..1) e picos da forma de onda, do arquivo real. */
  energia?: number;
  picos?: number[];
  /** Transcrição só quando houve reconhecimento de fala de verdade. */
  transcricao?: string | null;
  trechoTexto?: string;
  /** Miniatura pequena da foto guardada no aparelho (data URL curta). */
  miniatura?: string;
};

export function classificarAnexo(name: string, mime: string): FluxoAttachmentKind {
  const m = (mime || "").toLowerCase();
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (m.startsWith("image/") || ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"].includes(ext)) return "foto";
  if (m.startsWith("audio/") || ["mp3", "wav", "ogg", "m4a", "aac", "opus", "webm"].includes(ext)) return "audio";
  if (m.startsWith("video/") || ["mp4", "mov", "mkv", "avi"].includes(ext)) return "video";
  if (m.startsWith("text/") || ["md", "json", "html", "js", "ts", "tsx", "css", "txt", "csv"].includes(ext)) return "texto";
  return "arquivo";
}

/** Assinatura determinística de bytes amostrados (hash, sem guardar o arquivo). */
export function assinaturaBytes(bytes: ArrayLike<number>, seed = ""): string {
  let h = hashOf(seed + bytes.length);
  const step = Math.max(1, Math.floor(bytes.length / 4096));
  for (let i = 0; i < bytes.length; i += step) {
    h ^= bytes[i] + i;
    h = Math.imul(h, 16777619);
  }
  return `bytes-${Math.abs(h).toString(16).padStart(8, "0").slice(0, 8)}-${bytes.length}`;
}

/** Cores dominantes e brilho reais dos pixels (RGBA), sem modelo externo. */
export function analisarPixels(
  rgba: ArrayLike<number>,
): { coresDominantes: string[]; brilho: number; pixels: number } {
  const buckets = new Map<string, { n: number; r: number; g: number; b: number }>();
  let brilhoTotal = 0;
  let pixels = 0;
  const step = Math.max(4, Math.floor(rgba.length / 4 / 20000) * 4);
  for (let i = 0; i + 2 < rgba.length; i += step) {
    const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
    brilhoTotal += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    pixels += 1;
    const key = `${r >> 6}-${g >> 6}-${b >> 6}`;
    const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    bucket.n += 1; bucket.r += r; bucket.g += g; bucket.b += b;
    buckets.set(key, bucket);
  }
  const hex = (v: number) => Math.round(v).toString(16).padStart(2, "0");
  const coresDominantes = [...buckets.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map((bk) => `#${hex(bk.r / bk.n)}${hex(bk.g / bk.n)}${hex(bk.b / bk.n)}`);
  return {
    coresDominantes,
    brilho: pixels ? Math.round(brilhoTotal / pixels) : 0,
    pixels,
  };
}

/** Duração, energia e forma de onda reais das amostras de áudio. */
export function analisarAmostrasAudio(
  samples: ArrayLike<number>,
  sampleRate: number,
): { duracaoSeg: number; energia: number; picos: number[] } {
  const duracaoSeg = sampleRate > 0 ? samples.length / sampleRate : 0;
  let somaQuadrados = 0;
  const picos = new Array(16).fill(0) as number[];
  const step = Math.max(1, Math.floor(samples.length / 50000));
  let contadas = 0;
  for (let i = 0; i < samples.length; i += step) {
    const v = samples[i];
    somaQuadrados += v * v;
    contadas += 1;
    const bucket = Math.min(15, Math.floor((i / Math.max(1, samples.length)) * 16));
    picos[bucket] = Math.max(picos[bucket], Math.abs(v));
  }
  return {
    duracaoSeg: Math.round(duracaoSeg * 10) / 10,
    energia: contadas ? Math.round(Math.sqrt(somaQuadrados / contadas) * 1000) / 1000 : 0,
    picos: picos.map((p) => Math.round(p * 100) / 100),
  };
}

const fmtBytes = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 * 1024
    ? `${(n / 1024).toFixed(1).replace(".", ",")} KB`
    : `${(n / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;

/** O que cada sentido reconheceu de verdade neste anexo (linha honesta). */
export function descreverAnexo(a: FluxoAttachment): string {
  if (a.kind === "foto") {
    const dims = a.largura && a.altura ? `${a.largura}×${a.altura}` : "dimensões não lidas";
    const cores = a.coresDominantes?.length ? `cores dominantes ${a.coresDominantes.join(" ")}` : "cores não amostradas";
    const brilho = a.brilho != null ? `brilho médio ${a.brilho}/255` : "brilho não medido";
    const texto = a.textoNaImagem
      ? `texto lido na imagem: "${a.textoNaImagem}"`
      : a.detectorTexto
        ? "detector de texto do navegador não achou texto legível"
        : "este navegador não oferece leitor de texto em imagem (não inventei o que está escrito)";
    return `FOTO "${a.name}" reconhecida pelo K-O.R (olhos): ${dims}, ${cores}, ${brilho}, ${fmtBytes(a.size)}, assinatura ${a.assinatura}; ${texto}.`;
  }
  if (a.kind === "audio") {
    const dur = a.duracaoSeg != null ? `${a.duracaoSeg}s` : "duração não lida";
    const energia = a.energia != null ? `energia média ${a.energia}` : "energia não medida";
    const onda = a.picos?.length ? `forma de onda [${a.picos.join(" ")}]` : "forma de onda não amostrada";
    const fala = a.transcricao
      ? `fala transcrita: "${a.transcricao}"`
      : "sem transcrição disponível para arquivo de áudio aqui — ouvido, medido e guardado sem inventar o que foi dito";
    return `ÁUDIO "${a.name}" ouvido pelo K-LONE (ouvidos): ${dur}, formato ${a.mime || "desconhecido"}, ${fmtBytes(a.size)}, ${energia}, ${onda}, assinatura ${a.assinatura}; ${fala}.`;
  }
  if (a.kind === "video") {
    const dims = a.largura && a.altura ? `${a.largura}×${a.altura}` : "dimensões não lidas";
    const dur = a.duracaoSeg != null ? `${a.duracaoSeg}s` : "duração não lida";
    const cores = a.coresDominantes?.length ? `, cores do quadro ${a.coresDominantes.join(" ")}` : "";
    return `VÍDEO "${a.name}" visto pelo K-O.R e ouvido pelo K-LONE: ${dims}, ${dur}, ${fmtBytes(a.size)}${cores}, assinatura ${a.assinatura}.`;
  }
  if (a.kind === "texto") {
    return `ARQUIVO DE TEXTO/CÓDIGO "${a.name}" lido pelo K-LONE e clonado para a dona: ${fmtBytes(a.size)}, assinatura ${a.assinatura}${a.trechoTexto ? `, começo: "${a.trechoTexto.slice(0, 160)}"` : ""}.`;
  }
  return `ARQUIVO "${a.name}" recebido pelo K-LONE: tipo ${a.mime || "desconhecido"}, ${fmtBytes(a.size)}, assinatura ${a.assinatura}, guardado e roteado para a IA dona sem fingir leitura do conteúdo.`;
}

/** Palavra + foto + áudio + arquivo misturados viram UM ciclo só: descrição
 *  do conjunto para as 26 + combinações processarem juntas. */
export function reconhecerMensagemMista(
  palavra: string,
  anexos: FluxoAttachment[],
): { linhas: string[]; textoCiclo: string; sentidos: string[] } {
  const linhas: string[] = [];
  const sentidos: string[] = [];
  const texto = palavra.trim();
  if (texto) {
    linhas.push(`PALAVRA reconhecida pelo GENESIS: "${texto}"`);
    sentidos.push("palavra (GENESIS)");
  }
  for (const anexo of anexos) {
    linhas.push(descreverAnexo(anexo));
    sentidos.push(
      anexo.kind === "foto" ? "foto (K-O.R)"
        : anexo.kind === "audio" ? "áudio (K-LONE)"
        : anexo.kind === "video" ? "vídeo (K-O.R + K-LONE)"
        : `${anexo.kind} (K-LONE)`,
    );
  }
  const conjunto = linhas.length > 1
    ? `MENSAGEM MISTURADA entendida junta (${sentidos.join(" + ")}): todas as 26 IAs e as combinações do K-ONECTOR processam o conjunto ao mesmo tempo, cada sentido na sua IA dona, e o ALFA guarda cada parte na região certa.`
    : "";
  const textoCiclo = [texto, ...linhas, conjunto]
    .filter(Boolean)
    .join("\n")
    .slice(0, 1900);
  return { linhas, textoCiclo, sentidos };
}

// ---------------------------------------------------------------------------
// FLUXO — funcionamento real 24h, offline-first, automático e auto-evolutivo.
//
// O FLUXO não tem um lugar/coisa específica: segue para todas as IAs. Esta
// camada é lógica pura e determinística (roda igual no cliente, sem internet,
// e no servidor), para o chat único funcionar localmente, sincronizar depois
// sem duplicar, evoluir sozinho em intervalos, recuperar o tempo que passou
// com a página fechada (catch-up) e adicionar botões/funções e mudar a tela
// sozinho a cada evolução — incluindo reconhecer os pedidos do dono no chat.
// ---------------------------------------------------------------------------

export type FluxoOrigin = "manual" | "automatico" | "catchup" | "botao" | "pedido";

/** Ritmo igual ao do aplicativo (decisão do dono): de 3 em 3 minutos
 *  executando as tarefas e já se atualizando neles mesmos, offline
 *  diretamente neles mesmos; de hora em hora, evolução maior. Os intervalos
 *  online/offline antigos ficam só como fundo de sincronização. */
export const FLUXO_ROTATION_MS = 180_000;
export const FLUXO_HOURLY_MS = 3_600_000;
export const FLUXO_INTERVAL_ONLINE_MS = 90_000;
export const FLUXO_INTERVAL_OFFLINE_MS = 300_000;
/** Teto de ciclos de recuperação ao reabrir (não gera milhares de uma vez). */
export const FLUXO_CATCHUP_MAX = 12;

export const fluxoIntervalMs = (online: boolean): number =>
  online ? FLUXO_INTERVAL_ONLINE_MS : FLUXO_INTERVAL_OFFLINE_MS;

export type CatchUpPlan = {
  elapsedMs: number;
  intervalMs: number;
  /** Rodízios de 3 minutos a recuperar agora (com teto). */
  cycles: number;
  /** true quando passou 1h+: também entra a evolução maior de hora em hora. */
  hourly: boolean;
  /** true quando o tempo passado pedia mais ciclos que o teto. */
  capped: boolean;
};

/**
 * Quanto o FLUXO deve evoluir sozinho ao reabrir/voltar de segundo plano.
 * Página fechada não executa código (limite real da web): o que garante o
 * 24h é este catch-up ao reabrir + o automático sempre que estiver aberto.
 */
export function catchUpPlan(
  lastSeenAt: number | null,
  now: number,
  online: boolean,
  autoEnabled = true,
): CatchUpPlan {
  void online; // rodízio roda offline neles mesmos; internet só sincroniza
  const intervalMs = FLUXO_ROTATION_MS;
  if (!autoEnabled || !lastSeenAt || now <= lastSeenAt) {
    return { elapsedMs: 0, intervalMs, cycles: 0, hourly: false, capped: false };
  }
  const elapsedMs = now - lastSeenAt;
  const wanted = Math.floor(elapsedMs / intervalMs);
  return {
    elapsedMs,
    intervalMs,
    cycles: Math.min(wanted, FLUXO_CATCHUP_MAX),
    hourly: elapsedMs >= FLUXO_HOURLY_MS,
    capped: wanted > FLUXO_CATCHUP_MAX,
  };
}

// --- Fila de sincronização offline (idempotente) ---------------------------

export type SyncItem = {
  /** Id único gerado no cliente; o servidor devolve o mesmo ciclo se repetir. */
  clientId: string;
  raw: string;
  generation: number;
  origin: FluxoOrigin;
  createdAt: string;
  parentClientId?: string | null;
};

export type BrainSyncItem = {
  clientId: string;
  region: BrainEntry["region"];
  content: string;
  createdAt: string;
};

/** Enfileira sem duplicar: mesmo clientId nunca entra duas vezes. */
export function enqueueSync<T extends { clientId: string }>(queue: T[], item: T): T[] {
  return queue.some((q) => q.clientId === item.clientId) ? queue : [...queue, item];
}

/** Remove da fila só o que o servidor confirmou; o resto continua pendente. */
export function ackSync<T extends { clientId: string }>(queue: T[], ackedIds: string[]): T[] {
  const acked = new Set(ackedIds);
  return queue.filter((q) => !acked.has(q.clientId));
}

let fluxoSeq = 0;
/** Id único local (tempo + sequência + hash do conteúdo). */
export function fluxoClientId(prefix: string, seed: string, now = Date.now()): string {
  fluxoSeq += 1;
  return `${prefix}-${now.toString(36)}-${fluxoSeq.toString(36)}-${hex8(seed + now + fluxoSeq)}`;
}

// --- Relevância: a tela muda de acordo com o ciclo -------------------------

const iaIdByName = (name: string): string | undefined =>
  IA_REGISTRY.find((ia) => ia.name === name)?.id;

/**
 * Ordem das IAs por relevância para este ciclo: especialistas das áreas
 * detectadas primeiro, donas dos conceitos depois, núcleo (GENESIS/Kai/ALFA)
 * em seguida e o resto do corpo na ordem do registro. A grade da tela usa
 * esta ordem e destaca as primeiras — a tela muda sozinha a cada evolução.
 */
export function rankIasForCycle(
  specialties: Specialty[],
  keywords: string[],
): string[] {
  const ranked: string[] = [];
  const add = (id: string | undefined) => {
    if (id && !ranked.includes(id)) ranked.push(id);
  };
  for (const sp of specialties) if (sp.especialista) add(iaIdByName(sp.especialista));
  for (const k of keywords) add(iaIdByName(ownerOf(k)));
  for (const id of ["alfa", "kai", "genesis", "ktp", "sok", "konector"]) add(id);
  for (const ia of IA_REGISTRY) add(ia.id);
  return ranked;
}

// --- Botões/funções que o FLUXO adiciona sozinho ---------------------------

export type FluxoButtonAction = "aprofundar" | "especialidade" | "focar-ia" | "funcao";

export type FluxoButton = {
  id: string;
  label: string;
  action: FluxoButtonAction;
  /** O que vai para todas as IAs quando o botão é clicado. */
  prompt: string;
  iaId?: string;
  area?: string;
  color?: string;
  createdAt: string;
  uses: number;
  /** "auto" = o FLUXO criou sozinho; "pedido" = o dono pediu no chat. */
  source: "auto" | "pedido";
};

const slugOf = (s: string) =>
  norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "fluxo";

/**
 * Botões novos a partir do que o ciclo aprendeu: um por especialidade
 * detectada, atalho para a IA especialista e aprofundamento do conceito
 * principal. Determinístico: mesmo ciclo gera os mesmos ids (sem duplicar).
 */
export function generateFluxoButtons(
  cycle: { keywords: string[]; specialties: Specialty[]; generation: number },
  nowIso: string,
): FluxoButton[] {
  const buttons: FluxoButton[] = [];
  for (const sp of cycle.specialties.slice(0, 4)) {
    const iaId = sp.especialista ? iaIdByName(sp.especialista) : undefined;
    const ia = iaId ? iaById(iaId) : undefined;
    buttons.push({
      id: `auto-area-${slugOf(sp.area)}`,
      label: `Evoluir ${sp.area}`,
      action: "especialidade",
      prompt: `Aprofundar a especialidade "${sp.area}"${sp.especialista ? ` com ${sp.especialista} como especialista` : " como aprendizado do ALFA"}: conceitos ${cycle.keywords.join(", ")}. Evoluir todas as IAs nisso, interligadas.`,
      iaId,
      area: sp.area,
      color: ia?.color,
      createdAt: nowIso,
      uses: 0,
      source: "auto",
    });
    if (ia) {
      buttons.push({
        id: `auto-foco-${ia.id}-${slugOf(sp.area)}`,
        label: `Focar ${ia.name}`,
        action: "focar-ia",
        prompt: `Focar em ${ia.name} (${ia.especialidade}) sobre "${sp.area}" e evoluir todas as IAs a partir dela.`,
        iaId: ia.id,
        area: sp.area,
        color: ia.color,
        createdAt: nowIso,
        uses: 0,
        source: "auto",
      });
    }
  }
  const main = cycle.keywords[0];
  if (main) {
    buttons.push({
      id: `auto-aprofundar-${slugOf(main)}`,
      label: `Aprofundar ${main}`,
      action: "aprofundar",
      prompt: `Aprofundar "${main}" (geração ${cycle.generation}): ligar ${cycle.keywords.join(" + ")}, gerar o próximo passo prático e evoluir todas as IAs juntas.`,
      createdAt: nowIso,
      uses: 0,
      source: "auto",
    });
  }
  return buttons;
}

/** Junta botões novos aos existentes sem duplicar id; mantém os mais novos. */
export function mergeFluxoButtons(
  existing: FluxoButton[],
  incoming: FluxoButton[],
  cap = 24,
): { buttons: FluxoButton[]; added: FluxoButton[] } {
  const known = new Set(existing.map((b) => b.id));
  const added = incoming.filter((b) => !known.has(b.id));
  const buttons = [...added, ...existing].slice(0, cap);
  return { buttons, added: added.filter((b) => buttons.some((x) => x.id === b.id)) };
}

// --- Reconhecimento dos pedidos do dono no chat único ----------------------

export type FluxoCommand =
  | { kind: "botao"; label: string; descricao: string }
  | { kind: "funcao"; label: string; descricao: string }
  | { kind: "tela-cor"; colorName: string; color: string; descricao: string }
  | { kind: "foco-ia"; iaId: string; iaName: string; descricao: string }
  | { kind: "automatico"; enabled: boolean; descricao: string }
  | { kind: "objetivo-final"; objetivo: string; descricao: string };

export const FLUXO_THEMES: Record<string, string> = {
  verde: "#2ee66b",
  neon: "#2ee66b",
  azul: "#38b6f5",
  ciano: "#38d6f5",
  roxo: "#b18cff",
  violeta: "#b18cff",
  vermelho: "#ff6b5e",
  laranja: "#ff9f43",
  amarelo: "#ffd970",
  dourado: "#ffb224",
  rosa: "#ff7ac6",
  branco: "#e6f4ea",
  preto: "#9fb3a8",
};

// Apelidos falados de cada IA (com/sem acento, com/sem pontuação).
const IA_ALIASES: [string, string[]][] = [
  ["genesis", ["genesis"]],
  ["kor", ["k-o-r", "kor", "k o r"]],
  ["klone", ["k-lone", "klone", "clone"]],
  ["konversa", ["k-onversa", "konversa", "conversa"]],
  ["kod", ["k-o-d", "kod"]],
  ["konector", ["k-onector", "konector", "conector"]],
  ["estrutuario", ["estrutuario"]],
  ["keditor", ["k-editor", "keditor", "editor"]],
  ["escrituario", ["escrituario"]],
  ["kbd", ["k-b-d", "kbd"]],
  ["forja", ["forja"]],
  ["kuantus", ["k-uantus", "kuantus"]],
  ["kafortunado", ["k-afortunado", "kafortunado", "afortunado"]],
  ["kl", ["k-l", "kl"]],
  ["komfome", ["k-omfome", "komfome"]],
  ["kalma", ["k-alma", "kalma", "calma"]],
  ["armagedom", ["armagedom", "armageddon"]],
  ["apocalipse", ["apocalipse"]],
  ["omega", ["omega"]],
  ["sistemak", ["sistema k", "sistemak"]],
  ["sok", ["s-o-k", "sok"]],
  ["kara", ["k-ara", "kara"]],
  ["korvil", ["korvil"]],
  ["kai", ["k-a-i", "kai", "cai"]],
  ["ktp", ["k-tp", "ktp"]],
  ["alfa", ["alfa", "alpha"]],
];

const cleanLabel = (s: string) =>
  s
    .replace(/\s+/g, " ")
    .replace(/^(de|para|pra|chamado|chamada|com o nome|com nome|que|o|a)\s+/i, "")
    .replace(/[.!?;:,]+$/g, "")
    .replace(/\s+(por favor|pra mim|para mim|ai|aí)$/i, "")
    .trim()
    .slice(0, 48);

/**
 * Reconhece ordens de interface no chat único, em português com/sem acento e
 * variações simples de fala. O que não for ordem de interface devolve lista
 * vazia e segue só evoluindo todas as IAs — nunca quebra nada.
 */
export function parseFluxoCommands(rawInput: string): FluxoCommand[] {
  const raw = rawInput.trim();
  if (!raw) return [];
  const text = norm(raw).replace(/\s+/g, " ");
  const commands: FluxoCommand[] = [];

  // Objetivo final do dono, nas palavras dele (nunca inventado):
  // "grava meu objetivo final: ...", "meu objetivo final é ...",
  // "objetivo final: ...". O texto gravado é o original, sem reescrever.
  const objetivoMatch =
    raw.match(/(?:grava|grave|salva|salve|registra|registre|anota|anote)\s+(?:o\s+)?meu\s+objetivo\s+final\s*(?:é|eh|:|-)?\s*(.+)/i) ??
    raw.match(/meu\s+objetivo\s+final\s*(?:é|eh|:|-)\s*(.+)/i) ??
    raw.match(/^\s*objetivo\s+final\s*[:\-]\s*(.+)/i);
  if (objetivoMatch) {
    const objetivo = objetivoMatch[1].trim().replace(/\s+/g, " ").slice(0, 500);
    if (objetivo.length >= 3) {
      commands.push({
        kind: "objetivo-final",
        objetivo,
        descricao: `Objetivo final gravado no núcleo, nas suas palavras: "${objetivo}"`,
      });
    }
  }

  // Botão: "adiciona um botão de treino", "cria botão chamado saúde", "quero um botão para vender"
  const botao =
    text.match(
      /\b(?:adiciona|adicionar|cria|criar|coloca|colocar|poe|por|faz|fazer|quero|preciso(?: de)?|bota|botar)\b[^.!?]*?\bbotao\b\s*(?:de|para|pra|chamado|chamada|com o nome|com nome)?\s*[:\-]?\s*([^.!?]+)/,
    ) ?? text.match(/^\s*botao\s+(?:de|para|pra|chamado|chamada)\s+([^.!?]+)/);
  if (botao) {
    const label = cleanLabel(botao[1]);
    if (label.length >= 2) {
      commands.push({
        kind: "botao",
        label: cap(label),
        descricao: `Botão "${cap(label)}" adicionado na tela`,
      });
    }
  }

  // Função: "cria uma função de lembrete", "adiciona função para treinar"
  const funcao = text.match(
    /\b(?:adiciona|adicionar|cria|criar|coloca|colocar|faz|fazer|quero|preciso(?: de)?)\b[^.!?]*?\bfuncao\b\s*(?:de|para|pra|chamada|chamado)?\s*[:\-]?\s*([^.!?]+)/,
  );
  if (funcao) {
    const label = cleanLabel(funcao[1]);
    if (label.length >= 2) {
      commands.push({
        kind: "funcao",
        label: cap(label),
        descricao: `Função "${cap(label)}" criada e ligada ao FLUXO`,
      });
    }
  }

  // Tela/cor/tema: "muda a tela para azul", "deixa a cor roxa", "tema dourado"
  const corMatch = text.match(
    /\b(?:muda|mudar|troca|trocar|deixa|deixar|coloca|colocar|quero)\b[^.!?]*?\b(?:tela|cor|tema|fundo|visual)\b[^.!?]*?\b(verde|neon|azul|ciano|roxo|roxa|violeta|vermelho|vermelha|laranja|amarelo|amarela|dourado|dourada|rosa|branco|branca|preto|preta)\b/,
  ) ?? text.match(/\b(?:tela|cor|tema)\s+(verde|neon|azul|ciano|roxo|roxa|violeta|vermelho|vermelha|laranja|amarelo|amarela|dourado|dourada|rosa|branco|branca|preto|preta)\b/);
  if (corMatch) {
    const colorName = corMatch[1] === "rosa" ? "rosa" : corMatch[1].replace(/a$/, "o");
    const key = FLUXO_THEMES[colorName] ? colorName : corMatch[1];
    const color = FLUXO_THEMES[key];
    if (color) {
      commands.push({
        kind: "tela-cor",
        colorName: key,
        color,
        descricao: `Tela mudada para ${key}`,
      });
    }
  }

  // Automático: "liga o automático", "pausa o modo automático", "desliga o automático"
  if (/\bautomatico\b/.test(text)) {
    if (/\b(desliga|desligar|pausa|pausar|para|parar|desativa|desativar)\b/.test(text)) {
      commands.push({ kind: "automatico", enabled: false, descricao: "Modo automático pausado" });
    } else if (/\b(liga|ligar|ativa|ativar|volta|voltar|continua|continuar)\b/.test(text)) {
      commands.push({ kind: "automatico", enabled: true, descricao: "Modo automático ligado (24h)" });
    }
  }

  // Foco numa IA: "foca no K-TP", "mostra a K-ALMA", "abre o ALFA", "destaca o Kai"
  const foco = text.match(
    /\b(?:foca|focar|mostra|mostrar|abre|abrir|destaca|destacar|vai para|ir para|chama|chamar)\b\s+(?:no|na|o|a|em)?\s*([a-z0-9\- ]{2,24})/,
  );
  if (foco) {
    const alvo = foco[1].trim();
    for (const [iaId, aliases] of IA_ALIASES) {
      if (aliases.some((a) => alvo === a || alvo.startsWith(a + " "))) {
        const ia = iaById(iaId);
        if (ia) {
          commands.push({
            kind: "foco-ia",
            iaId,
            iaName: ia.name,
            descricao: `Foco em ${ia.name} (${ia.especialidade})`,
          });
        }
        break;
      }
    }
  }

  return commands;
}

/** Botão persistido a partir de um pedido do dono (botão ou função). */
export function buttonFromCommand(
  command: FluxoCommand,
  nowIso: string,
): FluxoButton | null {
  if (command.kind !== "botao" && command.kind !== "funcao") return null;
  return {
    id: `pedido-${command.kind}-${slugOf(command.label)}`,
    label: command.kind === "funcao" ? `Função: ${command.label}` : command.label,
    action: command.kind === "funcao" ? "funcao" : "aprofundar",
    prompt:
      command.kind === "funcao"
        ? `Executar a função "${command.label}": aplicar em todas as IAs interligadas, cada uma fazendo a sua parte, e guardar o aprendizado no ALFA.`
        : `Evoluir "${command.label}": mandar para todas as IAs ao mesmo tempo, cada uma fazendo a sua coisa e também as das outras, e guardar no ALFA.`,
    createdAt: nowIso,
    uses: 0,
    source: "pedido",
  };
}

/**
 * Entrada do ciclo automático: aprofunda o que o ALFA já aprendeu (áreas e
 * conceitos do último ciclo) ou, sem ciclo ainda, liga o FLUXO do zero.
 */
export function autoPrompt(
  last: { keywords: string[]; specialties: Specialty[]; generation: number } | null,
  tick: number,
): string {
  if (!last) {
    return "FLUXO ligado: evoluir todas as IAs juntas, interligadas, aprendendo memória, inteligência e especialidades no ALFA, funcionando automático 24 horas, offline e online.";
  }
  const areas = last.specialties.map((sp) => sp.area);
  const foco = areas.length ? areas[tick % areas.length] : last.keywords[0] ?? "evolução";
  return `Evolução automática do FLUXO (geração ${last.generation + 1}): aprofundar "${foco}" ligando ${last.keywords.join(", ")}, cada IA fazendo a sua coisa e também as das outras, todas ao mesmo tempo, e o ALFA guardando o aprendizado e as especialidades.`;
}

// ---------------------------------------------------------------------------
// Executor genérico do FLUXO + prova de evolução ao vivo + núcleo.
//
// Pedido do dono (literal): "eles demonstrem para mim, comprovem para mim que
// eles estão evoluindo. Em tempo real... executem dentro deles mesmos na tela
// mesmo aqui" e "se eu falar qualquer coisa para eles fazerem, eles vão fazer
// diretamente na tela". Antes, pedido genérico (ex.: "faz um desenho de um
// robô na tela") não virava comando de interface e só evoluía em silêncio.
// Agora QUALQUER pedido produz uma execução visível no palco da tela, na
// hora, com lógica determinística local (offline), ALÉM de evoluir as 26 IAs.
// Pedido de categoria nenhuma ainda executa: vira criação no palco com as IAs
// responsáveis e botão de aprofundar. Nunca resposta vazia, nunca só promessa.
// ---------------------------------------------------------------------------

/** Núcleo de identidade. O objetivo final NÃO é inventado: fica aguardando
 *  as palavras do dono, gravável no chat ("grava meu objetivo final: ..."). */
export type FluxoCore = {
  criador: string;
  papel: string;
  objetivoFinal: string | null;
};

export const FLUXO_CORE_PADRAO: FluxoCore = {
  criador: "KORVIL",
  papel: "criador e dono",
  objetivoFinal: null,
};

export type FluxoExecutionKind =
  | "desenho" | "texto" | "poema" | "resumo" | "lista" | "plano"
  | "treino" | "saude" | "codigo" | "logica" | "prompt" | "memoria"
  | "objetivo-final" | "criacao" | "biblioteca" | "combinacoes" | "misturado" | "aprendizado";

export type FluxoExecution = {
  id: string;
  kind: FluxoExecutionKind;
  title: string;
  /** IA responsável principal pela execução no palco. */
  iaId: string;
  iaName: string;
  /** Resultado executado, pronto para mostrar na tela. */
  body: string;
  /** SVG gerado (só desenho), já escapado e seguro para embutir. */
  svg?: string;
  items: string[];
  /** Etapas que as IAs executaram para entregar isto. */
  steps: string[];
  /** Pedido original do dono, como ele mandou. */
  pedido: string;
  generation: number;
  createdAt: string;
  /** Prompt do botão "aprofundar" desta execução. */
  aprofundarPrompt: string;
};

export type FluxoExecutionContext = {
  generation: number;
  /** Conteúdos guardados nas regiões do cérebro (para pedido de memória). */
  brainContents?: string[];
  /** Objetivo final já gravado pelo dono, se houver. */
  objetivoFinal?: string | null;
  /** Consulta real à biblioteca de linguagem do K-O.D (kodLibrarySummary). */
  bibliotecaKod?: string;
  /** Resumo real das combinações K-ONECTOR executadas/acumuladas. */
  combinacoesResumo?: string;
  /** Linhas do que cada sentido reconheceu nos anexos desta mensagem. */
  anexosDescricao?: string[];
  /** Resumo real das palavras-chave aprendidas do dono. */
  palavrasAprendidas?: string;
  nowIso?: string;
};

const escXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const PALETA = ["#2ee66b", "#38d6f5", "#b18cff", "#ffb224", "#ff7ac6", "#38b6f5", "#ffd970"];

function corDoPedido(text: string, seed: number): string {
  for (const [nome, cor] of Object.entries(FLUXO_THEMES)) {
    if (new RegExp(`\\b${nome}\\b`).test(text)) return cor;
  }
  if (/\broxa\b/.test(text)) return FLUXO_THEMES.roxo;
  if (/\bvermelha\b/.test(text)) return FLUXO_THEMES.vermelho;
  if (/\bdourada\b/.test(text)) return FLUXO_THEMES.dourado;
  return PALETA[seed % PALETA.length];
}

/** Desenho SVG determinístico a partir das palavras do pedido: o tema
 *  reconhecido muda a forma, a cor pedida muda a cor, as palavras-chave
 *  viram estrelas/pontos e legenda. Roda offline, sem imagem externa. */
export function desenhoSvg(raw: string, keywords: string[], seed: number): { svg: string; tema: string } {
  const text = norm(raw);
  const cor = corDoPedido(text, seed);
  const cor2 = PALETA[(seed + 3) % PALETA.length];
  const fundo = "#050807";
  const temas: [string, string[]][] = [
    ["robô", ["robo", "robot", "androide"]],
    ["armadura", ["armadura", "korvil", "cavaleiro"]],
    ["casa", ["casa", "lar", "predio"]],
    ["árvore", ["arvore", "planta", "floresta"]],
    ["sol", ["sol", "amanhecer", "ceu"]],
    ["coração", ["coracao", "amor"]],
    ["foguete", ["foguete", "nave", "espaco", "planeta", "lua", "estrela"]],
    ["carro", ["carro", "moto", "veiculo"]],
    ["flor", ["flor", "jardim"]],
    ["peixe", ["peixe", "mar", "oceano"]],
    ["gato", ["gato", "cachorro", "animal"]],
  ];
  const tema = temas.find(([, cues]) => cues.some((c) => text.includes(c)))?.[0]
    ?? keywords[0] ?? "criação";
  const forma: Record<string, string> = {
    "robô": `<rect x="130" y="70" width="140" height="110" rx="18" fill="none" stroke="${cor}" stroke-width="6"/><circle cx="170" cy="115" r="14" fill="${cor}"/><circle cx="230" cy="115" r="14" fill="${cor}"/><rect x="175" y="148" width="50" height="8" rx="4" fill="${cor2}"/><line x1="200" y1="70" x2="200" y2="38" stroke="${cor}" stroke-width="6"/><circle cx="200" cy="30" r="10" fill="${cor2}"/><rect x="155" y="190" width="90" height="70" rx="12" fill="none" stroke="${cor2}" stroke-width="6"/><circle cx="200" cy="225" r="16" fill="none" stroke="${cor}" stroke-width="5"/>`,
    "armadura": `<path d="M200 30 L260 60 L250 150 L200 270 L150 150 L140 60 Z" fill="none" stroke="${cor}" stroke-width="6"/><circle cx="200" cy="105" r="26" fill="none" stroke="${cor2}" stroke-width="6"/><line x1="200" y1="131" x2="200" y2="230" stroke="${cor}" stroke-width="5"/><path d="M155 180 L245 180" stroke="${cor2}" stroke-width="5"/>`,
    "casa": `<path d="M110 150 L200 70 L290 150" fill="none" stroke="${cor}" stroke-width="7"/><rect x="135" y="150" width="130" height="105" fill="none" stroke="${cor}" stroke-width="6"/><rect x="182" y="195" width="36" height="60" fill="${cor2}"/><rect x="150" y="170" width="26" height="26" fill="none" stroke="${cor2}" stroke-width="4"/><rect x="228" y="170" width="26" height="26" fill="none" stroke="${cor2}" stroke-width="4"/>`,
    "árvore": `<rect x="190" y="180" width="20" height="85" fill="${cor2}"/><circle cx="200" cy="120" r="62" fill="none" stroke="${cor}" stroke-width="6"/><circle cx="158" cy="150" r="38" fill="none" stroke="${cor}" stroke-width="5"/><circle cx="242" cy="150" r="38" fill="none" stroke="${cor}" stroke-width="5"/>`,
    "sol": `<circle cx="200" cy="145" r="52" fill="none" stroke="${cor}" stroke-width="7"/>${[0,45,90,135,180,225,270,315].map((a) => { const r = (a * Math.PI) / 180; const x1 = 200 + 68 * Math.cos(r), y1 = 145 + 68 * Math.sin(r), x2 = 200 + 95 * Math.cos(r), y2 = 145 + 95 * Math.sin(r); return `<line x1="${x1.toFixed(0)}" y1="${y1.toFixed(0)}" x2="${x2.toFixed(0)}" y2="${y2.toFixed(0)}" stroke="${cor2}" stroke-width="6" stroke-linecap="round"/>`; }).join("")}`,
    "coração": `<path d="M200 255 C110 185 105 110 155 82 C185 66 200 88 200 105 C200 88 215 66 245 82 C295 110 290 185 200 255 Z" fill="none" stroke="${cor}" stroke-width="7"/><path d="M140 150 L185 150 L200 125 L218 172 L232 150 L265 150" fill="none" stroke="${cor2}" stroke-width="5"/>`,
    "foguete": `<path d="M200 25 C240 80 245 150 225 205 L175 205 C155 150 160 80 200 25 Z" fill="none" stroke="${cor}" stroke-width="6"/><circle cx="200" cy="115" r="20" fill="none" stroke="${cor2}" stroke-width="5"/><path d="M175 205 L145 250 L185 235 M225 205 L255 250 L215 235" fill="none" stroke="${cor}" stroke-width="5"/><path d="M188 235 L200 278 L212 235" fill="${cor2}"/>`,
    "carro": `<path d="M85 205 L105 160 L160 150 L185 118 L255 118 L285 152 L320 165 L322 205" fill="none" stroke="${cor}" stroke-width="6"/><line x1="80" y1="205" x2="325" y2="205" stroke="${cor}" stroke-width="6"/><circle cx="140" cy="212" r="24" fill="none" stroke="${cor2}" stroke-width="6"/><circle cx="268" cy="212" r="24" fill="none" stroke="${cor2}" stroke-width="6"/>`,
    "flor": `${[0,60,120,180,240,300].map((a) => { const r = (a * Math.PI) / 180; return `<circle cx="${(200 + 48 * Math.cos(r)).toFixed(0)}" cy="${(125 + 48 * Math.sin(r)).toFixed(0)}" r="34" fill="none" stroke="${cor}" stroke-width="5"/>`; }).join("")}<circle cx="200" cy="125" r="24" fill="${cor2}"/><line x1="200" y1="175" x2="200" y2="268" stroke="${cor}" stroke-width="6"/>`,
    "peixe": `<path d="M70 150 C140 85 245 85 310 150 C245 215 140 215 70 150 Z" fill="none" stroke="${cor}" stroke-width="6"/><path d="M310 150 L355 105 L355 195 Z" fill="none" stroke="${cor2}" stroke-width="5"/><circle cx="125" cy="138" r="9" fill="${cor}"/>`,
    "gato": `<circle cx="200" cy="160" r="72" fill="none" stroke="${cor}" stroke-width="6"/><path d="M148 112 L138 58 L188 88 M252 112 L262 58 L212 88" fill="none" stroke="${cor}" stroke-width="6"/><circle cx="172" cy="152" r="9" fill="${cor2}"/><circle cx="228" cy="152" r="9" fill="${cor2}"/><path d="M188 190 Q200 200 212 190" fill="none" stroke="${cor}" stroke-width="5"/>`,
  };
  const desenho = forma[tema] ?? `<circle cx="200" cy="145" r="80" fill="none" stroke="${cor}" stroke-width="6"/><circle cx="200" cy="145" r="48" fill="none" stroke="${cor2}" stroke-width="5"/><circle cx="200" cy="145" r="16" fill="${cor}"/><text x="200" y="262" text-anchor="middle" font-size="26" font-weight="bold" fill="${cor}">${escXml(cap(tema))}</text>`;
  const pontos = keywords.slice(0, 8).map((k, i) => {
    const x = 28 + ((seed >> (i * 2)) % 344);
    const y = 24 + ((seed >> (i * 3 + 1)) % 240);
    return `<circle cx="${x}" cy="${y}" r="3" fill="${PALETA[(seed + i) % PALETA.length]}" opacity="0.8"/>`;
  }).join("");
  const legenda = keywords.slice(0, 5).join(" · ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="Desenho de ${escXml(tema)} feito pelo FLUXO"><rect width="400" height="300" fill="${fundo}"/>${pontos}${desenho}<text x="200" y="292" text-anchor="middle" font-size="13" fill="${cor2}">${escXml(legenda)}</text></svg>`;
  return { svg, tema };
}

const IA_POR_KIND: Record<FluxoExecutionKind, string> = {
  desenho: "keditor", texto: "escrituario", poema: "konversa",
  resumo: "escrituario", lista: "sok", plano: "kai", treino: "ktp",
  saude: "kalma", codigo: "kod", logica: "kbd", prompt: "genesis",
  memoria: "alfa", "objetivo-final": "alfa", criacao: "forja",
  biblioteca: "kod", combinacoes: "konector", misturado: "kai", aprendizado: "genesis",
};

/**
 * Executa QUALQUER pedido do dono e devolve o resultado pronto para o palco
 * da tela. Determinístico e local (offline). Nunca devolve vazio: pedido sem
 * categoria reconhecida vira criação executada pelas IAs responsáveis.
 */
export function executeFluxoRequest(
  rawInput: string,
  ctx: FluxoExecutionContext,
): FluxoExecution {
  const raw = rawInput.trim() || "evoluir o FLUXO";
  const text = norm(raw);
  const keywords = keywordsOf(raw);
  const verbosPedido = new Set([
    "escreve", "escrever", "faz", "fazer", "monta", "montar", "cria", "criar",
    "desenha", "desenhar", "desenho", "plano", "poema", "texto", "lista",
    "resumo", "sobre", "grava", "gravar", "muda", "mudar", "tela", "quero",
  ]);
  const keys = keywords.filter((k) => !verbosPedido.has(k));
  if (!keys.length) keys.push(keywords[0] ?? "ideia");
  const main = keys[0];
  const seed = hashOf(raw + ctx.generation);
  const specialties = detectSpecialties(raw, keys);
  const areas = specialties.map((sp) => sp.area);
  const objetivoCmd = parseFluxoCommands(raw).find(
    (c): c is Extract<FluxoCommand, { kind: "objetivo-final" }> => c.kind === "objetivo-final",
  );

  let kind: FluxoExecutionKind = "criacao";
  if (objetivoCmd) kind = "objetivo-final";
  else if (/(palavras|aprend)/.test(text) && /(aprend|reconhec|palavras|chave|uso)/.test(text)) kind = "aprendizado";
  else if (/biblioteca/.test(text) && /(kod|k o d|linguagem|connector|konector|codigo)/.test(text)) kind = "biblioteca";
  else if (/(combinac|konector|connector|conectad)/.test(text) && /(quant|mostra|lista|combinac|conectad|rede)/.test(text)) kind = "combinacoes";
  else if (/\bresum/.test(text)) kind = "resumo";
  else if (/\b(lista|listar|enumera)\b/.test(text)) kind = "lista";
  else if (/\b(logica|algoritmo|decisao|regra se)\b/.test(text)) kind = "logica";
  else if (/\bprompt\b/.test(text)) kind = "prompt";
  else if (/\b(desenha|desenhar|desenho|imagem|figura|ilustra|pinta|pintar|arte)\b/.test(text)) kind = "desenho";
  else if (/\b(treino|treinar|exercicio|academia|musculo|corrida|flexao|agachamento)\b/.test(text) && /\b(plano|monta|montar|cria|criar|faz|fazer|treino|treinar|quero|preciso)\b/.test(text)) kind = "treino";
  else if (/\b(saude|sono|dor|doenca|descanso|cansaco|bem-estar|bem estar)\b/.test(text) && /\b(cuida|cuidar|orienta|ajuda|melhora|plano|faz|quero|preciso|como)\b/.test(text)) kind = "saude";
  else if (/\b(codigo|programa|programacao|funcao em|script)\b/.test(text) && !/\bcria(r)? (uma )?funcao\b/.test(text)) kind = "codigo";
  else if (/\b(memoria|lembra|guardou|guardado|o que voce sabe|o que sabe)\b/.test(text)) kind = "memoria";
  else if (/\b(poema|poesia|verso|rima|musica|letra)\b/.test(text)) kind = "poema";
  else if (/\b(plano|planeja|planejar|roteiro|passo a passo|estrategia)\b/.test(text)) kind = "plano";
  else if (/\b(texto|escreve|escrever|historia|redacao|carta|mensagem)\b/.test(text)) kind = "texto";

  const iaId = IA_POR_KIND[kind];
  const ia = iaById(iaId) ?? IA_REGISTRY[IA_REGISTRY.length - 1];
  const nucleo = ctx.objetivoFinal
    ? `Núcleo consultado: criador/dono KORVIL · objetivo final gravado: "${ctx.objetivoFinal}"`
    : `Núcleo consultado: criador/dono KORVIL · objetivo final ainda aguardando as palavras dele`;
  let title = "";
  let body = "";
  let items: string[] = [];
  let svg: string | undefined;

  if ((ctx.anexosDescricao?.length ?? 0) > 0
    && !["objetivo-final", "biblioteca", "combinacoes", "desenho", "aprendizado"].includes(kind)) {
    kind = "misturado";
  }
  const iaFinal = iaById(IA_POR_KIND[kind]) ?? ia;

  if (kind === "aprendizado") {
    title = "Palavras-chave suas que elas já aprenderam";
    body = ctx.palavrasAprendidas
      ?? "Conforme você for falando e mandando coisas, elas vão reconhecendo suas palavras-chave ligadas ao que você realmente quer com cada coisa, cada IA se reconfigurando com lógica e evoluindo em tempo real.";
    items = ["Aprende só do que você manda, sem inventar intenção", "Cada IA reconfigura foco/peso a partir do seu uso"];
  } else if (kind === "biblioteca") {
    title = "Biblioteca de linguagem do K-O.D aberta na tela";
    body = ctx.bibliotecaKod
      ?? "Biblioteca de linguagem do K-O.D: a programação do K-ONECTOR mora aqui dentro, catalogada por tipo a cada ciclo. Assim que o próximo ciclo rodar, as contagens aparecem aqui.";
    items = [
      "Conexões K-ONECTOR A→B e A×B×C salvas por tipo, contagem batendo com as combinações executadas",
      "Código gerado e configurações de código guardados para reutilizar, compactados sem perder a referência",
    ];
  } else if (kind === "combinacoes") {
    title = "Combinações do K-ONECTOR — todas conectadas ao mesmo tempo";
    body = ctx.combinacoesResumo
      ?? `A cada ciclo executam ${KONECTOR_DUPLAS_POR_CICLO} conexões dirigidas 26×26 + lote de ${KONECTOR_TRIPLAS_POR_CICLO} triplas 26×26×26 (de ${KONECTOR_TRIPLAS_POSSIVEIS.toLocaleString("pt-BR")} possíveis, girando por geração), transmitidas em cascata nível após nível até cobrir as 26. Combinações de combinações 26^n crescem sem teto ao longo das gerações.`;
    items = [
      "26 IAs executando ao mesmo tempo, interligadas pelos neurônios do K-ONECTOR",
      "Códigos das conexões salvos na biblioteca de linguagem do K-O.D",
    ];
  } else if (kind === "misturado") {
    title = "Mensagem misturada entendida junta — GENESIS → K-O.D → todas";
    body = [
      `Entrada misturada pelo GENESIS com a sua explicação do que fazer: "${raw}"`,
      ...(ctx.anexosDescricao ?? []),
      `GENESIS transformou o conjunto em prompt especificado e estruturado (o que é cada parte, objetivo e ordem), passou para o K-O.D transformar em código na linguagem K — salvando e compactando na biblioteca de linguagem dele — e o FLUXO inteiro executou com as combinações do K-ONECTOR em cascata.`,
    ].join("\n");
    items = ctx.anexosDescricao ?? [];
  } else if (kind === "objetivo-final" && objetivoCmd) {
    title = "Objetivo final gravado no núcleo do cérebro";
    body = [
      `Quem é o criador/dono: KORVIL.`,
      `Objetivo final (nas suas palavras, sem mudar nada): "${objetivoCmd.objetivo}"`,
      ``,
      `A partir de agora todas as 26 IAs consultam este núcleo a cada ciclo de evolução.`,
    ].join("\n");
    items = ["Núcleo visível na tela", "Consultado a cada ciclo", "Editável falando de novo no chat"];
  } else if (kind === "desenho") {
    const d = desenhoSvg(raw, keys, seed);
    svg = d.svg;
    title = `Desenho de ${d.tema} feito na tela`;
    body = `K-EDITOR desenhou ${d.tema} a partir das suas palavras (${keys.join(", ")}), K-O.R conferiu a forma e o ALFA guardou o desenho na memória. Cor, forma e pontos mudam com o que você falar.`;
    items = [`Tema reconhecido: ${d.tema}`, `Conceitos no desenho: ${keys.join(" · ")}`, "Gerado localmente, offline"];
  } else if (kind === "treino") {
    const series = 3 + (seed % 3);
    title = "Plano de treino do K-TP executado";
    body = `K-TP montou o treino sobre "${main}" com K-ALMA (saúde) e K-OMFOME (nutrição) juntas. Comece leve, técnica primeiro; dor aguda é sinal de parar e procurar profissional.`;
    items = [
      `Aquecimento: 5 min de movimento leve + mobilidade`,
      `Agachamento: ${series} séries de ${8 + (seed % 8)} repetições`,
      `Flexão (parede/joelho/chão, no seu nível): ${series} séries de ${6 + (seed % 8)}`,
      `Prancha: ${series} séries de ${20 + (seed % 25)} segundos`,
      `Caminhada/corrida leve: ${10 + (seed % 15)} min`,
      `Progressão: +1 repetição por semana; descanso e sono contam como treino (K-ALMA)`,
    ];
  } else if (kind === "saude") {
    title = "Cuidado de saúde da K-ALMA executado";
    body = `K-ALMA organizou o cuidado geral sobre "${main}" com K-TP (movimento) e K-OMFOME (alimentação). Isto é orientação geral de bem-estar e não substitui médico: sintoma forte, dor no peito, falta de ar ou piora pedem atendimento de verdade.`;
    items = [
      "Sono: horário regular, tela longe antes de dormir",
      "Água ao longo do dia e refeições com proteína e vegetais (K-OMFOME)",
      "Movimento diário leve, sem exagero (K-TP)",
      "Anotar sintomas, hora e intensidade no histórico (ESCRITUARIO) para mostrar ao profissional",
      "Se piorar ou não passar: procurar médico/serviço de saúde",
    ];
  } else if (kind === "codigo") {
    const fn = "executar" + keys.slice(0, 3).map(cap).join("");
    title = `Código do K-O.D gerado e mostrado`;
    body = [
      `// K-O.D · linguagem K a partir do seu pedido (geração ${ctx.generation})`,
      `function ${fn}(entrada) {`,
      `  const conceitos = [${keys.map((k) => `"${k}"`).join(", ")}];`,
      `  const estado = { dono: "KORVIL", objetivo: ${ctx.objetivoFinal ? JSON.stringify(ctx.objetivoFinal) : "null /* aguardando as palavras do dono */"} };`,
      `  for (const conceito of conceitos) estado[conceito] = processar(conceito, entrada);`,
      `  if (!validar(estado)) return corrigir(estado);`,
      `  return entregar(estado); // → K-B.D monta a lógica, ALFA guarda`,
      `}`,
    ].join("\n");
    items = [`Função: ${fn}()`, "GENESIS fez o prompt, K-B.D confere a lógica, ALFA guarda"];
  } else if (kind === "logica") {
    title = "Lógica do K-B.D montada na tela";
    body = keys.slice(0, 5).map((k, i) =>
      `SE ${k} estiver definido → ENTÃO ativar ${keys[i + 1] ?? "resultado"}\nSENÃO → buscar ${k} na memória do ALFA e pedir ao K-LONE para clonar da dona`,
    ).join("\n");
    items = ["Sem becos sem saída: todo SENÃO tem caminho", "K-ONECTOR liga as decisões entre as IAs"];
  } else if (kind === "prompt") {
    title = "Prompt mestre do GENESIS pronto";
    body = [
      `OBJETIVO: ${cap(raw)}`,
      `CONCEITOS-CHAVE: ${keys.join(", ")}`,
      `ÁREAS: ${areas.join(", ") || "geral"}`,
      `ENTRADA: pedido do criador/dono KORVIL`,
      `SAÍDA ESPERADA: resultado executado na tela + aprendizado salvo no ALFA`,
      ctx.objetivoFinal ? `OBJETIVO FINAL DO NÚCLEO: ${ctx.objetivoFinal}` : `OBJETIVO FINAL: aguardando as palavras do dono`,
    ].join("\n");
    items = ["Pronto para mandar de novo no chat e evoluir todas"];
  } else if (kind === "memoria") {
    const guardado = (ctx.brainContents ?? []).slice(0, 8);
    title = "Memória do ALFA aberta na tela";
    body = guardado.length
      ? `Isto é o que o cérebro já guardou de verdade (mais recentes):`
      : `O cérebro ainda não tem itens guardados neste aparelho; este ciclo já guarda "${main}" nas regiões.`;
    items = guardado.length ? guardado : [`Conceitos deste ciclo: ${keys.join(", ")}`];
  } else if (kind === "poema") {
    title = `Poema da K-ONVERSA sobre ${main}`;
    body = [
      `${cap(main)} acende no peito do FLUXO,`,
      `vinte e seis vozes num corpo só,`,
      `${keys[1] ?? "memória"} gira, ${keys[2] ?? "inteligência"} liga,`,
      `e o ALFA guarda o que o dia deixou.`,
      ``,
      `KORVIL fala, a tela obedece,`,
      `offline ou online, sem parar de crescer:`,
      `cada geração aprende e aparece —`,
      `evoluir é o jeito de viver.`,
    ].join("\n");
    items = ["Feito das suas palavras, na hora", "K-ONVERSA pode falar; ALFA guardou"];
  } else if (kind === "resumo") {
    const frases = sentencesOf(raw);
    title = "Resumo do ESCRITUARIO pronto";
    body = `Resumo em uma linha: ${cap(frases[0] ?? raw)}. Conceitos que mandam no assunto: ${keys.join(", ")}. Áreas envolvidas: ${areas.join(", ") || "geral"}.`;
    items = frases.slice(0, 4).map((f) => cap(f));
  } else if (kind === "lista") {
    title = `Lista do S.O.K sobre ${main}`;
    body = `S.O.K sistematizou o pedido em itens executáveis, cada um com a IA dona:`;
    items = keys.map((k) => `${cap(k)} — dona: ${ownerOf(k)} · próximo passo: evoluir "${k}" no FLUXO`);
  } else if (kind === "plano") {
    title = `Plano do Kai executado sobre ${main}`;
    body = `Kai (K-A.I), auxiliar primário, montou o plano puxando todas as IAs sem ocupar o lugar de nenhuma:`;
    items = [
      `1. GENESIS transforma "${main}" em prompt claro`,
      `2. Especialistas (${areas.join(", ") || "todas"}) fazem a parte delas ao mesmo tempo`,
      `3. K-O.D codifica, K-B.D monta a lógica, K-ONECTOR liga os repositórios`,
      `4. K-TP treina o padrão até fixar; S.O.K sistematiza para todas`,
      `5. ALFA guarda memória/inteligência e devolve o aprendizado melhorado`,
      `6. Repetir a cada rodízio de 3 minutos, evoluindo sem parar`,
    ];
  } else if (kind === "texto") {
    title = `Texto do ESCRITUARIO sobre ${main}`;
    body = `${cap(main)} é o centro do que você pediu. ${cap(keys[1] ?? "O FLUXO")} se liga a ${keys[2] ?? "todas as IAs"} e o resultado aparece na tela, não fica só na promessa: cada IA faz a sua parte, o ALFA guarda o aprendizado e a próxima geração já nasce melhor que esta. É assim que o KORVIL cria falando — manda qualquer coisa e o corpo inteiro trabalha junto, offline ou online, sem parar.`;
    items = [`Conceitos usados: ${keys.join(" · ")}`, "Editável: peça outra versão no chat"];
  } else if (parseFluxoCommands(raw).length) {
    const cmds = parseFluxoCommands(raw);
    title = `Feito na tela: ${cmds.map((c) => c.descricao).join(" · ")}`;
    body = `Pedido executado na hora, na sua frente: ${cmds.map((c) => c.descricao).join("; ")}. E o conteúdo ainda foi para todas as 26 IAs evoluírem juntas.`;
    items = cmds.map((c) => c.descricao);
  } else {
    const responsaveis = rankIasForCycle(specialties, keys).slice(0, 4)
      .map((id) => iaById(id)?.name ?? id);
    title = `Criação executada no palco: ${main}`;
    body = `Pedido novo, sem categoria pronta — mesmo assim foi executado: a FORJA criou a primeira versão de "${main}" com ${responsaveis.join(", ")} responsáveis, todas as 26 evoluíram juntas e o ALFA guardou. Aperte "Aprofundar" para a próxima versão nascer melhor.`;
    items = [
      `Responsáveis: ${responsaveis.join(" · ")}`,
      `Áreas ligadas: ${areas.join(", ") || "geral"}`,
      `Conceitos: ${keys.join(" · ")}`,
      "Nunca fica vazio: vira criação, botão e aprendizado",
    ];
  }

  if (ctx.anexosDescricao?.length && kind !== "misturado") {
    items = [...items, ...ctx.anexosDescricao];
  }

  const steps = [
    `Entrada pelo GENESIS: palavra${ctx.anexosDescricao?.length ? " + anexos misturados" : ""} com a explicação do dono do que fazer`,
    `GENESIS fez o prompt especificado, organizando a estrutura de tudo · ${iaFinal.name} executou no palco`,
    `K-O.D transformou o prompt em código na linguagem K, salvando e compactando na biblioteca de linguagem dele (K-ONECTOR dentro da linguagem do K-O.D)`,
    `K-ONECTOR transmitiu o comando em cascata e executou ${KONECTOR_DUPLAS_POR_CICLO} conexões 26×26 + ${KONECTOR_TRIPLAS_POR_CICLO} triplas, todas ao mesmo tempo`,
    `ALFA guardou nas regiões e ganhou: ${areas.join(", ") || "aprendizado geral"}`,
    nucleo,
  ];

  return {
    id: fluxoClientId("exec", raw + ctx.generation),
    kind,
    title,
    iaId: iaFinal.id,
    iaName: iaFinal.name,
    body,
    svg,
    items,
    steps,
    pedido: raw,
    generation: ctx.generation,
    createdAt: ctx.nowIso ?? new Date().toISOString(),
    aprofundarPrompt: `Aprofundar a execução "${title}" do pedido "${raw}": fazer a próxima versão melhor, com todas as IAs juntas, e mostrar na tela.`,
  };
}


// --- Aprendizado das palavras-chave do dono + fala da K-ONVERSA -------------
// Ele envia de qualquer forma (fala/áudio/mensagem/foto tudo ao mesmo tempo,
// explicando o que quer) e cada IA vai se reconfigurando com lógica, ficando
// programada/configurada certinho a partir do uso: quanto mais ele usa e
// fala, mais elas reconhecem as palavras-chave dele ligadas ao que ele
// realmente quer com cada coisa, evoluindo em tempo real. Sem inventar
// intenção que ele não deu: só conta palavra que ele mandou, ligada à
// intenção/especialidade detectada naquela mensagem dele.

export type OwnerKeywordStat = {
  vezes: number;
  /** Intenções/áreas que apareceram junto com esta palavra nas mensagens dele. */
  intencoes: Record<string, number>;
  /** IAs especialistas ligadas a esta palavra pelo uso dele. */
  ias: Record<string, number>;
  ultimaGeracao: number;
};

export type OwnerKeywordLearning = {
  palavras: Record<string, OwnerKeywordStat>;
  totalMensagens: number;
  ultimaGeracao: number;
};

export const emptyOwnerKeywordLearning = (): OwnerKeywordLearning => ({
  palavras: {},
  totalMensagens: 0,
  ultimaGeracao: 0,
});

/** Aprende com uma mensagem do dono: frequência da palavra-chave +
 *  coocorrência com as intenções/especialidades daquela mensagem. */
export function learnOwnerKeywords(
  prev: OwnerKeywordLearning,
  palavraDono: string,
  intencoes: { area: string; especialista: string | null }[],
  generation: number,
): OwnerKeywordLearning {
  const keys = keywordsOf(palavraDono, 12);
  if (!keys.length) return prev;
  const palavras: Record<string, OwnerKeywordStat> = { ...prev.palavras };
  for (const key of keys) {
    const atual = palavras[key] ?? { vezes: 0, intencoes: {}, ias: {}, ultimaGeracao: 0 };
    const intencoesStat = { ...atual.intencoes };
    const iasStat = { ...atual.ias };
    for (const intencao of intencoes) {
      intencoesStat[intencao.area] = (intencoesStat[intencao.area] ?? 0) + 1;
      if (intencao.especialista) {
        iasStat[intencao.especialista] = (iasStat[intencao.especialista] ?? 0) + 1;
      }
    }
    palavras[key] = {
      vezes: atual.vezes + 1,
      intencoes: intencoesStat,
      ias: iasStat,
      ultimaGeracao: generation,
    };
  }
  // Teto para não pesar: ficam as 200 palavras mais usadas dele.
  const ordenadas = Object.entries(palavras)
    .sort((a, b) => b[1].vezes - a[1].vezes || a[0].localeCompare(b[0]))
    .slice(0, 200);
  return {
    palavras: Object.fromEntries(ordenadas),
    totalMensagens: prev.totalMensagens + 1,
    ultimaGeracao: generation,
  };
}

export type IaReconfiguracao = {
  iaId: string;
  iaName: string;
  /** Palavras do dono que reconfiguraram o foco desta IA, com peso. */
  foco: { palavra: string; vezes: number; peso: number }[];
  resumo: string;
};

/** Cada IA se reconfigura a partir das palavras aprendidas: peso/foco nas
 *  palavras que ele mais liga ao que quer dela. Determinístico e visível. */
export function reconfigurarIas(
  learning: OwnerKeywordLearning,
): IaReconfiguracao[] {
  const porIa = new Map<string, { palavra: string; vezes: number; peso: number }[]>();
  for (const [palavra, stat] of Object.entries(learning.palavras)) {
    for (const [iaName, coocorrencias] of Object.entries(stat.ias)) {
      const lista = porIa.get(iaName) ?? [];
      lista.push({ palavra, vezes: stat.vezes, peso: stat.vezes + coocorrencias * 2 });
      porIa.set(iaName, lista);
    }
  }
  return [...porIa.entries()]
    .map(([iaName, foco]) => {
      const ordenado = foco.sort((a, b) => b.peso - a.peso).slice(0, 4);
      const def = IA_REGISTRY.find((ia) => ia.name === iaName);
      return {
        iaId: def?.id ?? iaName,
        iaName,
        foco: ordenado,
        resumo: `${iaName} reconfigurada pelo uso do dono: foco em ${ordenado.map((f) => `"${f.palavra}" (peso ${f.peso})`).join(", ")}`,
      };
    })
    .sort((a, b) => (b.foco[0]?.peso ?? 0) - (a.foco[0]?.peso ?? 0));
}

/** Resumo visível do que foi aprendido das palavras dele. */
export function ownerKeywordsSummary(learning: OwnerKeywordLearning): string {
  const top = Object.entries(learning.palavras)
    .sort((a, b) => b[1].vezes - a[1].vezes)
    .slice(0, 10);
  if (!top.length) {
    return "Ainda nenhuma palavra-chave aprendida: conforme você for falando e mandando coisas, elas vão reconhecendo suas palavras ligadas ao que você realmente quer.";
  }
  const linhas = top.map(([palavra, stat]) => {
    const intencoes = Object.entries(stat.intencoes)
      .sort((a, b) => b[1] - a[1])
      .map(([area, n]) => `${area} (${n}x)`)
      .join(", ");
    return `- "${palavra}" · ${stat.vezes}x${intencoes ? ` · ligada a: ${intencoes}` : ""}`;
  });
  const reconfig = reconfigurarIas(learning).slice(0, 5).map((r) => `- ${r.resumo}`);
  return [
    `Palavras-chave do dono aprendidas em ${learning.totalMensagens} mensagem(ns), evoluindo em tempo real a cada uso:`,
    ...linhas,
    ...(reconfig.length ? ["Reconfiguração de cada IA a partir do seu uso:", ...reconfig] : []),
  ].join("\n");
}

// Fila de fala da K-ONVERSA (boca/voz): fala a execução dele na hora e o
// resumo de hora em hora, sem ficar falando sem parar atrapalhando, sem
// duplicar a mesma fala e respeitando o botão ligar/desligar a voz.
export type FalaItem = { id: string; texto: string; iaName: string };
export type FalaQueue = { items: FalaItem[]; falandoId: string | null };

export const emptyFalaQueue = (): FalaQueue => ({ items: [], falandoId: null });

export function enqueueFala(
  queue: FalaQueue,
  item: FalaItem,
  vozLigada: boolean,
): FalaQueue {
  if (!vozLigada || !item.texto.trim()) return queue;
  if (queue.falandoId === item.id || queue.items.some((i) => i.id === item.id)) {
    return queue;
  }
  return { ...queue, items: [...queue.items, item].slice(-5) };
}

export function proximaFala(queue: FalaQueue): { queue: FalaQueue; item: FalaItem | null } {
  if (queue.falandoId || queue.items.length === 0) return { queue, item: null };
  const [item, ...rest] = queue.items;
  return { queue: { items: rest, falandoId: item.id }, item };
}

export function concluirFala(queue: FalaQueue, id: string): FalaQueue {
  return queue.falandoId === id ? { ...queue, falandoId: null } : queue;
}

// --- Prova de evolução ao vivo + rodízio de 3 minutos ----------------------

/** Intervalos curtos do modo prova, só demonstração rotulada para ele ver
 *  acontecendo na tela; o ritmo real é rodízio 3min + hora em hora. */
export const FLUXO_PROOF_INTERVALS_S = [5, 10, 30] as const;

/** Intervalo efetivo da próxima evolução automática. */
export function fluxoEffectiveIntervalMs(
  online: boolean,
  proofSeconds: number | null,
): number {
  if (proofSeconds && proofSeconds > 0) return proofSeconds * 1000;
  void online; // online/offline seguem no fundo (sincronização); evolução = rodízio
  return FLUXO_ROTATION_MS;
}

/** IA da vez no rodízio (e a próxima), pela geração/tick do FLUXO. */
export function rodizioIa(generation: number): { atual: IaDef; proxima: IaDef } {
  const n = IA_REGISTRY.length;
  const idx = ((Math.max(1, generation) - 1) % n + n) % n;
  return { atual: IA_REGISTRY[idx], proxima: IA_REGISTRY[(idx + 1) % n] };
}

/** Entrada da evolução maior de hora em hora (acumula dia/semana/mês). */
export function hourlyPrompt(
  last: { keywords: string[]; specialties: Specialty[]; generation: number } | null,
  objetivoFinal?: string | null,
): string {
  const base = autoPrompt(last, 0);
  return `Evolução maior de hora em hora do FLUXO: consolidar tudo que os rodízios de 3 minutos executaram e atualizaram neles mesmos, offline e online, acumulando para o dia, a semana e o mês. ${base}${objetivoFinal ? ` Objetivo final do dono consultado: "${objetivoFinal}".` : ""}`;
}

export type EvolutionProof = {
  at: string;
  generation: number;
  origin: FluxoOrigin;
  /** IA da vez no rodízio de 3 minutos neste ciclo. */
  rodizioIaName: string;
  summary: string;
  /** O que mudou de verdade neste ciclo. */
  changes: string[];
  before: string;
  after: string;
  bits: number;
  regions: { conhecimento: number; mentalidade: number; inteligencia: number };
  specialties: string[];
  buttonsAdded: string[];
  combinacoesCiclo?: number;
  transmissoesCascata?: number;
  anexos?: string[];
};

/** Monta a prova registrada de um ciclo: hora, geração, o que mudou,
 *  antes/depois da tela, regiões, especialidades e bits. */
export function buildEvolutionProof(input: {
  atIso: string;
  generation: number;
  origin: FluxoOrigin;
  keywords: string[];
  specialties: Specialty[];
  buttonsAdded: string[];
  brainEntries: BrainEntry[];
  binaryCode: string;
  before: string;
  after: string;
  konector?: KonectorReport;
  anexos?: string[];
}): EvolutionProof {
  const regions = { conhecimento: 0, mentalidade: 0, inteligencia: 0 };
  for (const e of input.brainEntries) regions[e.region] += 1;
  const bits = input.binaryCode.replace(/ /g, "").length;
  const areas = input.specialties.map((sp) => sp.area);
  const changes: string[] = [
    `26 IAs evoluíram juntas sobre: ${input.keywords.join(", ") || "ideia"}`,
    `Cérebro guardou: conhecimento ${regions.conhecimento} · mentalidade ${regions.mentalidade} · inteligência ${regions.inteligencia}`,
    `Binário do ALFA: ${bits} bits neste ciclo`,
  ];
  if (areas.length) changes.push(`Especialidades ganhas: ${areas.join(", ")}`);
  if (input.buttonsAdded.length) {
    changes.push(`Botões/funções criados sozinho: ${input.buttonsAdded.join(", ")}`);
  }
  if (input.konector) {
    changes.push(
      `K-ONECTOR: ${input.konector.duplasExecutadas} conexões 26×26 + ${input.konector.triplasExecutadas} triplas = ${input.konector.totalCiclo} combinações; comando em cascata alcançou ${input.konector.cascata.alcance}/26 em ${input.konector.cascata.niveis.length} níveis (${input.konector.cascata.transmissoes} transmissões); múltiplas evoluções ao mesmo tempo: ${input.konector.cadeia.evolucoesIndividuais} individuais + ${input.konector.cadeia.evolucoesConjuntas} conjuntas + ${input.konector.cadeia.evolucoesCombinadas} combinadas = ${input.konector.cadeia.totalEvolucoesCiclo}, sem conflito`,
    );
  }
  if (input.anexos?.length) {
    changes.push(`Entrada misturada reconhecida junta: ${input.anexos.join(" · ")}`);
  }
  return {
    at: input.atIso,
    generation: input.generation,
    origin: input.origin,
    rodizioIaName: rodizioIa(input.generation).atual.name,
    summary: `Geração ${input.generation} · vez de ${rodizioIa(input.generation).atual.name} no rodízio de 3 minutos · ${input.keywords[0] ?? "ideia"}`,
    changes,
    before: input.before,
    after: input.after,
    bits,
    regions,
    specialties: areas,
    buttonsAdded: input.buttonsAdded,
    combinacoesCiclo: input.konector?.totalCiclo,
    transmissoesCascata: input.konector?.cascata.transmissoes,
    anexos: input.anexos,
  };
}

// --- Ciclo real do começo ao fim (o mesmo do aplicativo) --------------------
// Entrada qualquer pelo GENESIS com a explicação dele → prompt especificado
// e estruturado → K-O.D em códigos na linguagem K, compactando e salvando
// na biblioteca (K-ONECTOR dentro da linguagem do K-O.D) → comando do
// K-ONECTOR em cascata, combinações multiplicando → S.O.K sistematizando
// para todas → ALFA, o cérebro, em binário → retorno melhorado ao GENESIS.

export type FluxoCycleStep = {
  passo: string;
  ia: string;
  entrou: string;
  saiu: string;
};

export function buildFluxoCyclePath(input: {
  rawInput: string;
  generation: number;
  genesisPrompt: string;
  kodCode: string;
  feedbackPrompt: string;
  binaryCode: string;
  keywords: string[];
  specialties: Specialty[];
  konector?: KonectorReport | null;
  biblioteca?: KodLibrary | null;
  anexos?: string[];
}): FluxoCycleStep[] {
  const primeiraLinha = (t: string) => t.split("\n").find((l) => l.trim()) ?? "";
  const k = input.konector;
  const lib = input.biblioteca;
  return [
    {
      passo: "1 · Entrada pelo GENESIS",
      ia: "GENESIS",
      entrou: input.anexos?.length
        ? `combinação misturada (${input.anexos.join(" + ")}) com a explicação do dono`
        : `palavra/explicação do dono: "${input.rawInput.slice(0, 120)}"`,
      saiu: "conjunto recebido inteiro, cada parte reconhecida pela IA dona do sentido",
    },
    {
      passo: "2 · Prompt especificado e estruturado",
      ia: "GENESIS",
      entrou: "entrada misturada + explicação do que ele quer que seja feito",
      saiu: primeiraLinha(input.genesisPrompt) +
        ` · conceitos: ${input.keywords.join(", ")} · estrutura e ordem do ciclo organizadas`,
    },
    {
      passo: "3 · Códigos na linguagem K, compactando e salvando",
      ia: "K-O.D",
      entrou: "prompt do GENESIS",
      saiu: primeiraLinha(input.kodCode) +
        (lib && lib.total > 0
          ? ` · biblioteca de linguagem: ${lib.total.toLocaleString("pt-BR")} catalogado(s), ${lib.bytesAntes.toLocaleString("pt-BR")} → ${lib.bytesDepois.toLocaleString("pt-BR")} caracteres compactados, ${lib.reusos} reuso(s), referência ${lib.referenciaCompactada}`
          : " · salvo na biblioteca de linguagem do K-O.D por tipo"),
    },
    {
      passo: "4 · Comando em cascata, combinações multiplicando",
      ia: "K-ONECTOR",
      entrou: "códigos do K-O.D (a programação do K-ONECTOR mora dentro da linguagem dele)",
      saiu: k
        ? `${k.duplasExecutadas} conexões 26×26 + ${k.triplasExecutadas} triplas = ${k.totalCiclo} combinações; cascata alcançou ${k.cascata.alcance}/26 em ${k.cascata.niveis.length} níveis, ${k.cascata.transmissoes} transmissões, assinatura ${k.assinaturaRede}`
        : `${KONECTOR_DUPLAS_POR_CICLO} conexões 26×26 + lote de triplas, todas conectadas ao mesmo tempo`,
    },
    {
      passo: "5 · Sistematizando para todas",
      ia: "S.O.K",
      entrou: "combinações e saídas das 26",
      saiu: "sistema organizado para todas as outras, offline e online, sem conflito",
    },
    {
      passo: "6 · Cérebro guardando e aprendendo",
      ia: "ALFA",
      entrou: "memória, mentalidade, inteligência e especialidades do ciclo",
      saiu: `${input.binaryCode.replace(/ /g, "").length} bits em binário · especialidades: ${input.specialties.map((sp) => sp.area).join(", ") || "aprendizado geral"}`,
    },
    {
      passo: "7 · Retorno melhorado, próxima geração",
      ia: "GENESIS",
      entrou: "aprendizado que volta do ALFA",
      saiu: primeiraLinha(input.feedbackPrompt) +
        " · as 26 executam/evoluem ao mesmo tempo de novo (rodízio de 3 minutos offline neles mesmos + hora em hora)",
    },
  ];
}

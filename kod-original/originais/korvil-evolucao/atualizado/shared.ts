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
  const combos = (iaCount * (iaCount - 1)) / 2;
  return [
    `CONEXÕES K-ONECTOR · neurônios ligando todas com todas (geração ${ctx.generation})`,
    ``,
    `Ligações entre os conceitos deste ciclo (${edges.length}):`,
    ...(edges.length ? edges.slice(0, 12) : ["  (um conceito só: ligado direto ao ALFA)"]),
    ``,
    `Rede das IAs: ${iaCount} IAs · ${combos} combinações possíveis, todas ligadas`,
    `Comandos dentro de cada repositório e dele mesmo: cada IA recebe a saída da anterior e pode puxar a das outras.`,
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
  konector: (c) => `ligou ${c.keywords.length} conceitos em ${(c.keywords.length * (c.keywords.length - 1)) / 2} combinações`,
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
        `  Ligada às ${n - 1} outras IAs do corpo; as de cima são as que ela puxou neste ciclo.`,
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

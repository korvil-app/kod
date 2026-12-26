import { z } from "zod";
import { defineApi, mutation, query } from "@app/sdk";

/** Saída de uma IA do KORVIL dentro de um ciclo de evolução. */
export type IaStage = {
  id: string;
  name: string;
  output: string;
};

/** Área/especialidade profissional aprendida pelo ALFA num ciclo. */
export type IaSpecialty = {
  area: string;
  /** IA especialista da área, ou null sem dono confirmado. */
  especialista: string | null;
  evidencias: string[];
};

export type Cycle = {
  id: number;
  parentId: number | null;
  generation: number;
  rawInput: string;
  genesisPrompt: string;
  kodCode: string;
  kbdLogic: string;
  ktpTraining: string;
  binaryCode: string;
  feedbackPrompt: string;
  keywords: string[];
  coherence: number;
  compression: number;
  createdAt: string;
  /**
   * Saída de cada IA do KORVIL neste ciclo, na ordem do fluxo
   * (GENESIS → … → K-A.I → K-TP → ALFA). Vazio em ciclos antigos,
   * salvos antes de todas as IAs entrarem no fluxo.
   */
  stages: IaStage[];
  /** Especialidades profissionais que o ALFA ganhou neste ciclo. */
  specialties: IaSpecialty[];
};

export type BrainRegion = "conhecimento" | "mentalidade" | "inteligencia";

export type BrainItem = {
  id: number;
  cycleId: number | null;
  region: BrainRegion;
  content: string;
  binaryCode: string;
  createdAt: string;
};

export const api = defineApi({
  listCycles: query({
    description: "List every evolution cycle saved in the ALFA brain memory, newest first.",
    exposeToAgent: true,
  }).returns<Cycle[]>(),
  evolve: mutation({
    description:
      "Send anything (speech, text, an app idea, any content) into the single KORVIL chat: every IA processes the same input at the same time, interconnected, each doing its own profession/specialty and also using the others' functions (GENESIS prompt, K-O.R vision, K-LONE clones, K-ONVERSA voice, K-O.D code K, K-ONECTOR connections, ESTRUTUARIO structure, K-EDITOR editing, ESCRITUARIO book/history/calendar, K-B.D logic and database, FORJA generation, K-UANTUS flow, K-AFORTUNADO finances, K.L store, K-OMFOME nutrition, K-ALMA health, ARMAGEDOM vigilance, APOCALIPSE movement, OMEGA finalization, SISTEMA K services, S.O.K systematization, K-ARA armor, KORVIL manifest, K-A.I Kai pulling every output as assistant, K-TP physical training and training every IA) so ALFA, the only brain, consolidates memory, intelligence, learning and the professional specialties detected in the content into binary memory and returns an improved prompt that feeds every IA again; pass parentId to evolve an existing memory into the next generation. The returned cycle carries each IA's own output in stages and the specialties ALFA learned in specialties.",
    exposeToAgent: true,
    input: z.object({
      raw: z.string().trim().min(1).max(2000).describe("The raw idea written into GENESIS"),
      parentId: z.number().int().positive().optional().describe("Cycle this evolution descends from"),
    }),
  }).returns<Cycle>(),
  listBrainItems: query({
    description:
      "List everything saved inside the ALFA brain, grouped by its region: conhecimento, mentalidade or inteligencia, newest first.",
    exposeToAgent: true,
  }).returns<BrainItem[]>(),
  addBrainItem: mutation({
    description:
      "Save one thing directly into a region of the ALFA brain: conhecimento for facts and concepts, mentalidade for attitude and discipline, inteligencia for logic and strategy.",
    exposeToAgent: true,
    input: z.object({
      region: z
        .enum(["conhecimento", "mentalidade", "inteligencia"])
        .describe("Brain region where this belongs"),
      content: z.string().trim().min(1).max(500).describe("The thing to save in that region"),
    }),
  }).returns<BrainItem>(),
  organizeBrain: mutation({
    description:
      "Separate older ALFA memories that predate the brain regions into conhecimento, mentalidade and inteligencia, and return everything saved in the brain.",
    exposeToAgent: true,
  }).returns<BrainItem[]>(),
});

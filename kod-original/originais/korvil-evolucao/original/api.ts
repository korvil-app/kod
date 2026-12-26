import { z } from "zod";
import { defineApi, mutation, query } from "@app/sdk";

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
      "Send raw text through the GENESIS, KOD, KBD and KTP flow so ALFA compacts it into binary memory and returns an improved prompt; pass parentId to evolve an existing memory into the next generation.",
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

import { defineHandlers, NotFound, sql } from "@app/server";
import { api, type BrainItem, type BrainRegion, type Cycle } from "./api";
import { binaryOf, classifyBrain, evolveText, keywordsOf } from "./shared";

type CycleRow = {
  id: number;
  parent_id: number | null;
  generation: number;
  raw_input: string;
  genesis_prompt: string;
  kod_code: string;
  kbd_logic: string;
  ktp_training: string;
  binary_code: string;
  feedback_prompt: string;
  keywords: string;
  coherence: number;
  compression: number;
  created_at: string;
};

type BrainRow = {
  id: number;
  cycle_id: number | null;
  region: BrainRegion;
  content: string;
  binary_code: string;
  created_at: string;
};

const toCycle = (row: CycleRow): Cycle => ({
  id: row.id,
  parentId: row.parent_id,
  generation: row.generation,
  rawInput: row.raw_input,
  genesisPrompt: row.genesis_prompt,
  kodCode: row.kod_code,
  kbdLogic: row.kbd_logic,
  ktpTraining: row.ktp_training,
  binaryCode: row.binary_code,
  feedbackPrompt: row.feedback_prompt,
  keywords: JSON.parse(row.keywords) as string[],
  coherence: row.coherence,
  compression: row.compression,
  createdAt: row.created_at,
});

const toBrainItem = (row: BrainRow): BrainItem => ({
  id: row.id,
  cycleId: row.cycle_id,
  region: row.region,
  content: row.content,
  binaryCode: row.binary_code,
  createdAt: row.created_at,
});

const brainBinary = (region: BrainRegion, content: string): string =>
  binaryOf(`${region}|${keywordsOf(content, 5).join(",") || content.slice(0, 24)}`);

export const handlers = defineHandlers(api, {
  async listCycles(_input, { db }) {
    const rows = await db.all<CycleRow>(sql`SELECT * FROM cycles ORDER BY id DESC`);
    return rows.map(toCycle);
  },
  async evolve({ raw, parentId }, { db }) {
    let generation = 1;
    if (parentId != null) {
      const parent = await db.first<{ generation: number }>(
        sql`SELECT generation FROM cycles WHERE id = ${parentId}`,
      );
      if (!parent) throw new NotFound("Essa memória não existe mais no ALFA.");
      generation = parent.generation + 1;
    }
    const evo = evolveText(raw, generation);
    const row = await db.first<CycleRow>(
      sql`INSERT INTO cycles (parent_id, generation, raw_input, genesis_prompt, kod_code, kbd_logic, ktp_training, binary_code, feedback_prompt, keywords, coherence, compression)
          VALUES (${parentId ?? null}, ${generation}, ${raw}, ${evo.genesisPrompt}, ${evo.kodCode}, ${evo.kbdLogic}, ${evo.ktpTraining}, ${evo.binaryCode}, ${evo.feedbackPrompt}, ${JSON.stringify(evo.keywords)}, ${evo.coherence}, ${evo.compression})
          RETURNING *`,
    );
    // Cada coisa do texto é guardada na região certa do cérebro do ALFA.
    const entries = classifyBrain(raw, evo.keywords);
    await db.batch(
      entries.map(
        (entry) =>
          sql`INSERT INTO brain_items (cycle_id, region, content, binary_code)
              VALUES (${row!.id}, ${entry.region}, ${entry.content}, ${brainBinary(entry.region, entry.content)})
              ON CONFLICT (cycle_id, region, content) DO NOTHING`,
      ),
    );
    return toCycle(row!);
  },
  async listBrainItems(_input, { db }) {
    const rows = await db.all<BrainRow>(
      sql`SELECT * FROM brain_items ORDER BY id DESC`,
    );
    return rows.map(toBrainItem);
  },
  async addBrainItem({ region, content }, { db }) {
    const row = await db.first<BrainRow>(
      sql`INSERT INTO brain_items (cycle_id, region, content, binary_code)
          VALUES (${null}, ${region}, ${content}, ${brainBinary(region, content)})
          RETURNING *`,
    );
    return toBrainItem(row!);
  },
  async organizeBrain(_input, { db }) {
    const missing = await db.all<CycleRow>(
      sql`SELECT * FROM cycles
          WHERE id NOT IN (SELECT cycle_id FROM brain_items WHERE cycle_id IS NOT NULL)
          ORDER BY id`,
    );
    if (missing.length) {
      const statements = missing.flatMap((cycle) =>
        classifyBrain(cycle.raw_input, JSON.parse(cycle.keywords) as string[]).map(
          (entry) =>
            sql`INSERT INTO brain_items (cycle_id, region, content, binary_code)
                VALUES (${cycle.id}, ${entry.region}, ${entry.content}, ${brainBinary(entry.region, entry.content)})
                ON CONFLICT (cycle_id, region, content) DO NOTHING`,
        ),
      );
      if (statements.length) await db.batch(statements);
    }
    const rows = await db.all<BrainRow>(
      sql`SELECT * FROM brain_items ORDER BY id DESC`,
    );
    return rows.map(toBrainItem);
  },
});

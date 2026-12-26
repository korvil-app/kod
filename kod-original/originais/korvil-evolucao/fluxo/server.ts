import { defineHandlers, NotFound, sql } from "@app/server";
import { api, type BrainItem, type BrainRegion, type Cycle, type IaSpecialty, type IaStage } from "./api";
import { binaryOf, buildKonectorCombinations, classifyBrain, evolveText, keywordsOf } from "./shared";

type CycleRow = {
  id: number; parent_id: number | null; generation: number; raw_input: string;
  genesis_prompt: string; kod_code: string; kbd_logic: string; ktp_training: string;
  binary_code: string; feedback_prompt: string; keywords: string; coherence: number;
  compression: number; specialties: string; client_id: string | null; origin: string;
  created_at: string;
};
type StageRow = { cycle_id: number; ia_id: string; ia_name: string; position: number; output: string };
type BrainRow = {
  id: number; cycle_id: number | null; client_id: string | null; region: BrainRegion;
  content: string; binary_code: string; created_at: string;
};

const konectorResumo = (row: CycleRow, stages: IaStage[]) => {
  const report = buildKonectorCombinations({
    raw: row.raw_input,
    generation: row.generation,
    keywords: JSON.parse(row.keywords) as string[],
    stages,
  });
  return {
    duplas: report.duplasExecutadas,
    triplas: report.triplasExecutadas,
    totalCiclo: report.totalCiclo,
    transmissoes: report.cascata.transmissoes,
    assinaturaRede: report.assinaturaRede,
  };
};

const toCycle = (row: CycleRow, stages: IaStage[] = []): Cycle => ({
  id: row.id, parentId: row.parent_id, generation: row.generation, rawInput: row.raw_input,
  genesisPrompt: row.genesis_prompt, kodCode: row.kod_code, kbdLogic: row.kbd_logic,
  ktpTraining: row.ktp_training, binaryCode: row.binary_code, feedbackPrompt: row.feedback_prompt,
  keywords: JSON.parse(row.keywords) as string[], coherence: row.coherence,
  compression: row.compression, createdAt: row.created_at, stages,
  specialties: JSON.parse(row.specialties || "[]") as IaSpecialty[],
  clientId: row.client_id, origin: row.origin || "manual",
  konector: konectorResumo(row, stages),
});
const toBrainItem = (row: BrainRow): BrainItem => ({
  id: row.id, cycleId: row.cycle_id, clientId: row.client_id, region: row.region,
  content: row.content, binaryCode: row.binary_code, createdAt: row.created_at,
});
const brainBinary = (region: BrainRegion, content: string): string =>
  binaryOf(`${region}|${keywordsOf(content, 5).join(",") || content.slice(0, 24)}`);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any;

async function stagesOf(db: Db, cycleId: number): Promise<IaStage[]> {
  const rows = await db.all<StageRow>(
    sql`SELECT cycle_id, ia_id, ia_name, position, output FROM cycle_stages WHERE cycle_id = ${cycleId} ORDER BY position`,
  );
  return rows.map((st: StageRow) => ({ id: st.ia_id, name: st.ia_name, output: st.output }));
}
async function cycleByClientId(db: Db, clientId: string): Promise<Cycle | null> {
  const row = await db.first<CycleRow>(sql`SELECT * FROM cycles WHERE client_id = ${clientId}`);
  return row ? toCycle(row, await stagesOf(db, row.id)) : null;
}

type CreateInput = {
  raw: string; parentId?: number; parentClientId?: string | null;
  clientId?: string; origin?: string; generation?: number;
};

/**
 * Cria um ciclo do FLUXO. Idempotente por clientId: sincronizar de novo o
 * mesmo ciclo offline devolve o que já existe, sem duplicar nada.
 */
async function createCycle(db: Db, input: CreateInput): Promise<Cycle> {
  if (input.clientId) {
    const existing = await cycleByClientId(db, input.clientId);
    if (existing) return existing;
  }
  let parentId: number | null = input.parentId ?? null;
  let generation = input.generation ?? 1;
  if (parentId == null && input.parentClientId) {
    const parent = await db.first<{ id: number; generation: number }>(
      sql`SELECT id, generation FROM cycles WHERE client_id = ${input.parentClientId}`,
    );
    if (parent) {
      parentId = parent.id;
      if (input.generation == null) generation = parent.generation + 1;
    }
  } else if (parentId != null) {
    const parent = await db.first<{ generation: number }>(
      sql`SELECT generation FROM cycles WHERE id = ${parentId}`,
    );
    if (!parent) throw new NotFound("Essa memória não existe mais no ALFA.");
    if (input.generation == null) generation = parent.generation + 1;
  }
  const evo = evolveText(input.raw, generation);
  const row = await db.first<CycleRow>(
    sql`INSERT INTO cycles (parent_id, generation, raw_input, genesis_prompt, kod_code, kbd_logic, ktp_training, binary_code, feedback_prompt, keywords, coherence, compression, specialties, client_id, origin)
        VALUES (${parentId}, ${generation}, ${input.raw}, ${evo.genesisPrompt}, ${evo.kodCode}, ${evo.kbdLogic}, ${evo.ktpTraining}, ${evo.binaryCode}, ${evo.feedbackPrompt}, ${JSON.stringify(evo.keywords)}, ${evo.coherence}, ${evo.compression}, ${JSON.stringify(evo.specialties)}, ${input.clientId ?? null}, ${input.origin ?? "manual"})
        ON CONFLICT (client_id) WHERE client_id IS NOT NULL DO NOTHING
        RETURNING *`,
  );
  if (!row) {
    if (input.clientId) {
      const existing = await cycleByClientId(db, input.clientId);
      if (existing) return existing;
    }
    throw new Error("Não foi possível salvar o ciclo do FLUXO.");
  }
  await db.batch(
    evo.stages.map((stage, position) =>
      sql`INSERT INTO cycle_stages (cycle_id, ia_id, ia_name, position, output)
          VALUES (${row.id}, ${stage.id}, ${stage.name}, ${position}, ${stage.output})
          ON CONFLICT (cycle_id, ia_id) DO NOTHING`),
  );
  const entries = classifyBrain(input.raw, evo.keywords);
  await db.batch(
    entries.map((entry) =>
      sql`INSERT INTO brain_items (cycle_id, region, content, binary_code)
          VALUES (${row.id}, ${entry.region}, ${entry.content}, ${brainBinary(entry.region, entry.content)})
          ON CONFLICT (cycle_id, region, content) DO NOTHING`),
  );
  return toCycle(row, evo.stages);
}

export const handlers = defineHandlers(api, {
  async listCycles(_input, { db }) {
    const rows = await db.all<CycleRow>(sql`SELECT * FROM cycles ORDER BY id DESC`);
    const stageRows = await db.all<StageRow>(
      sql`SELECT cycle_id, ia_id, ia_name, position, output FROM cycle_stages ORDER BY cycle_id, position`,
    );
    const byCycle = new Map<number, IaStage[]>();
    for (const st of stageRows) {
      const list = byCycle.get(st.cycle_id) ?? [];
      list.push({ id: st.ia_id, name: st.ia_name, output: st.output });
      byCycle.set(st.cycle_id, list);
    }
    return rows.map((row) => toCycle(row, byCycle.get(row.id) ?? []));
  },
  async evolve({ raw, parentId, clientId, origin, generation, parentClientId }, { db }) {
    return createCycle(db, { raw, parentId, clientId, origin, generation, parentClientId });
  },
  async syncFluxo({ items }, { db }) {
    const saved: Cycle[] = [];
    for (const item of items) {
      saved.push(await createCycle(db, {
        raw: item.raw, clientId: item.clientId, origin: item.origin,
        generation: item.generation, parentClientId: item.parentClientId ?? null,
      }));
    }
    return saved;
  },
  async listBrainItems(_input, { db }) {
    const rows = await db.all<BrainRow>(sql`SELECT * FROM brain_items ORDER BY id DESC`);
    return rows.map(toBrainItem);
  },
  async addBrainItem({ region, content, clientId }, { db }) {
    if (clientId) {
      const existing = await db.first<BrainRow>(
        sql`SELECT * FROM brain_items WHERE client_id = ${clientId}`);
      if (existing) return toBrainItem(existing);
    }
    const row = await db.first<BrainRow>(
      sql`INSERT INTO brain_items (cycle_id, client_id, region, content, binary_code)
          VALUES (${null}, ${clientId ?? null}, ${region}, ${content}, ${brainBinary(region, content)})
          ON CONFLICT (client_id) WHERE client_id IS NOT NULL DO NOTHING
          RETURNING *`,
    );
    if (!row && clientId) {
      const existing = await db.first<BrainRow>(
        sql`SELECT * FROM brain_items WHERE client_id = ${clientId}`);
      if (existing) return toBrainItem(existing);
    }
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
        classifyBrain(cycle.raw_input, JSON.parse(cycle.keywords) as string[]).map((entry) =>
          sql`INSERT INTO brain_items (cycle_id, region, content, binary_code)
              VALUES (${cycle.id}, ${entry.region}, ${entry.content}, ${brainBinary(entry.region, entry.content)})
              ON CONFLICT (cycle_id, region, content) DO NOTHING`),
      );
      if (statements.length) await db.batch(statements);
    }
    const rows = await db.all<BrainRow>(sql`SELECT * FROM brain_items ORDER BY id DESC`);
    return rows.map(toBrainItem);
  },
});

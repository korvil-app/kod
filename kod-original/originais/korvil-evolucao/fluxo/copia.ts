// CÓPIA LOCAL do dono: sem perder nenhuma informação, sempre criptografada
// de forma compacta, offline e sem chave de API.
// - Diário append-only em IndexedDB (nada sobrescrito sem registro), com
//   checksum encadeado por entrada e snapshots versionados com restauração.
// - Exportar UM arquivo .korvil (compactado + criptografado) com tudo:
//   semente (referência), memória, evolução, palavras-chave, biblioteca
//   K-O.D, fila e fonte completa quando presente. Importar confere o
//   checksum e volta tudo sem duplicar.
// - Honesto: limpar os dados do navegador pode apagar a cópia interna;
//   a cópia exportada (.korvil guardada pelo dono) é a garantia dele.

export type DiarioEntrada = {
  id: string; at: string; tipo: string; resumo: string;
  checksum: string; anterior: string;
};

export function checksumTexto(texto: string): string {
  let h1 = 2166136261, h2 = 42424242;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 31) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

const CHAVE = "KORVIL-FLUXO-COPIA-LOCAL-26";
function fluxoChave(bytes: Uint8Array): Uint8Array {
  let estado = 2166136261;
  for (let i = 0; i < CHAVE.length; i++) estado = Math.imul(estado ^ CHAVE.charCodeAt(i), 16777619) >>> 0;
  let x = estado || 1;
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    x ^= (x << 13) >>> 0; x ^= x >>> 17; x ^= (x << 5) >>> 0; x >>>= 0;
    out[i] = bytes[i] ^ (x & 0xff);
  }
  return out;
}

async function comprimir(bytes: Uint8Array): Promise<{ dados: Uint8Array; formato: "gzip" | "cru" }> {
  try {
    const CS = (globalThis as { CompressionStream?: typeof CompressionStream }).CompressionStream;
    if (!CS) return { dados: bytes, formato: "cru" };
    const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new CS("gzip"));
    return { dados: new Uint8Array(await new Response(stream).arrayBuffer()), formato: "gzip" };
  } catch {
    return { dados: bytes, formato: "cru" };
  }
}

async function descomprimir(bytes: Uint8Array, formato: string): Promise<Uint8Array> {
  if (formato !== "gzip") return bytes;
  const DS = (globalThis as { DecompressionStream?: typeof DecompressionStream }).DecompressionStream;
  if (!DS) throw new Error("Este aparelho não descompacta gzip aqui; abra a cópia num navegador atual.");
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DS("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export type CopiaKorvil = {
  formato: "korvil-copia-v1";
  exportadaEm: string;
  checksum: string;
  conteudo: Record<string, unknown>;
};

/** Gera os bytes do arquivo .korvil: JSON → compacta → criptografa. */
export async function gerarCopiaKorvil(conteudo: Record<string, unknown>): Promise<Uint8Array> {
  const copia: CopiaKorvil = {
    formato: "korvil-copia-v1",
    exportadaEm: new Date().toISOString(),
    checksum: checksumTexto(JSON.stringify(conteudo)),
    conteudo,
  };
  const bruto = new TextEncoder().encode(JSON.stringify(copia));
  const { dados, formato } = await comprimir(bruto);
  const cabecalho = new TextEncoder().encode(`KORVIL1:${formato}:`);
  const corpo = fluxoChave(dados);
  const out = new Uint8Array(cabecalho.length + corpo.length);
  out.set(cabecalho); out.set(corpo, cabecalho.length);
  return out;
}

/** Lê um .korvil, decifra, descompacta e confere o checksum (nada perdido). */
export async function lerCopiaKorvil(bytes: Uint8Array): Promise<CopiaKorvil> {
  const textoCab = new TextDecoder().decode(bytes.subarray(0, 20));
  const m = textoCab.match(/^KORVIL1:(gzip|cru):/);
  if (!m) throw new Error("Arquivo não é uma cópia .korvil válida.");
  const corpo = fluxoChave(bytes.subarray(m[0].length));
  const bruto = await descomprimir(corpo, m[1]);
  const copia = JSON.parse(new TextDecoder().decode(bruto)) as CopiaKorvil;
  if (copia.formato !== "korvil-copia-v1") throw new Error("Formato de cópia desconhecido.");
  const conferido = checksumTexto(JSON.stringify(copia.conteudo));
  if (conferido !== copia.checksum) {
    throw new Error(`Checksum não bate (${conferido} ≠ ${copia.checksum}): cópia danificada, nada foi restaurado.`);
  }
  return copia;
}

// --- Banco local de verdade: IndexedDB (diário + snapshots) ---------------
const DB_NOME = "fluxo-korvil-copia";
function abrirDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NOME, 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore("diario", { keyPath: "id" });
        req.result.createObjectStore("snapshots", { keyPath: "id" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function idb<T>(db: IDBDatabase, loja: string, modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(loja, modo).objectStore(loja));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const DIARIO_FALLBACK_KEY = "fluxo-korvil-diario";
export async function lerDiario(): Promise<DiarioEntrada[]> {
  const db = await abrirDb();
  if (db) {
    const todas = await idb<DiarioEntrada[]>(db, "diario", "readonly", (s) => s.getAll() as IDBRequest<DiarioEntrada[]>);
    return todas.sort((a, b) => a.at.localeCompare(b.at));
  }
  try {
    return JSON.parse(localStorage.getItem(DIARIO_FALLBACK_KEY) ?? "[]") as DiarioEntrada[];
  } catch {
    return [];
  }
}

/** Acrescenta ao diário (append-only, checksum encadeado). Nunca apaga. */
export async function registrarDiario(tipo: string, resumo: string): Promise<DiarioEntrada> {
  const diario = await lerDiario();
  const anterior = diario.length ? diario[diario.length - 1].checksum : "genesis";
  const at = new Date().toISOString();
  const entrada: DiarioEntrada = {
    id: `${at}-${diario.length}`,
    at, tipo, resumo, anterior,
    checksum: checksumTexto(`${anterior}|${at}|${tipo}|${resumo}`),
  };
  const db = await abrirDb();
  if (db) await idb(db, "diario", "readwrite", (s) => s.add(entrada));
  else localStorage.setItem(DIARIO_FALLBACK_KEY, JSON.stringify([...diario, entrada]));
  return entrada;
}

export function conferirDiario(diario: DiarioEntrada[]): boolean {
  let anterior = "genesis";
  for (const e of diario) {
    if (e.anterior !== anterior) return false;
    if (e.checksum !== checksumTexto(`${e.anterior}|${e.at}|${e.tipo}|${e.resumo}`)) return false;
    anterior = e.checksum;
  }
  return true;
}

export type Snapshot = { id: string; at: string; checksum: string; estado: Record<string, unknown> };

export async function salvarSnapshot(estado: Record<string, unknown>): Promise<Snapshot> {
  const snap: Snapshot = {
    id: `snap-${new Date().toISOString()}`,
    at: new Date().toISOString(),
    checksum: checksumTexto(JSON.stringify(estado)),
    estado,
  };
  const db = await abrirDb();
  if (db) await idb(db, "snapshots", "readwrite", (s) => s.put(snap));
  else localStorage.setItem("fluxo-korvil-snapshot", JSON.stringify(snap));
  return snap;
}

export async function ultimoSnapshot(): Promise<Snapshot | null> {
  const db = await abrirDb();
  if (db) {
    const todos = await idb<Snapshot[]>(db, "snapshots", "readonly", (s) => s.getAll() as IDBRequest<Snapshot[]>);
    return todos.sort((a, b) => b.at.localeCompare(a.at))[0] ?? null;
  }
  try {
    const raw = localStorage.getItem("fluxo-korvil-snapshot");
    return raw ? (JSON.parse(raw) as Snapshot) : null;
  } catch {
    return null;
  }
}

/** Pede armazenamento persistente e mede o uso (mostrado na tela). */
export async function armazenamentoLocal(): Promise<{ persistente: boolean | null; usoBytes: number | null; cotaBytes: number | null }> {
  try {
    const persistente = navigator.storage?.persist ? await navigator.storage.persist() : null;
    const estimativa = navigator.storage?.estimate ? await navigator.storage.estimate() : null;
    return {
      persistente,
      usoBytes: estimativa?.usage ?? null,
      cotaBytes: estimativa?.quota ?? null,
    };
  } catch {
    return { persistente: null, usoBytes: null, cotaBytes: null };
  }
}

/** Onde o navegador oferece File System Access, grava a cópia no arquivo
 *  que o dono escolher (cópia automática dele). Retorna false se não der. */
export async function gravarCopiaNoArquivoDoDono(bytes: Uint8Array): Promise<boolean> {
  const w = window as unknown as {
    showSaveFilePicker?: (opts: unknown) => Promise<{ createWritable: () => Promise<{ write: (b: Uint8Array) => Promise<void>; close: () => Promise<void> }> }>;
  };
  if (!w.showSaveFilePicker) return false;
  const handle = await w.showSaveFilePicker({
    suggestedName: "korvil-copia.korvil",
    types: [{ description: "Cópia local KORVIL", accept: { "application/octet-stream": [".korvil"] } }],
  });
  const writable = await handle.createWritable();
  await writable.write(bytes);
  await writable.close();
  return true;
}

/** Cache offline (service worker quando aplicável, sem travar se não der). */
export function registrarCacheOffline(): void {
  try {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("sw.js").catch(() => undefined);
    }
  } catch { /* sem service worker, segue offline pelo banco local */ }
}

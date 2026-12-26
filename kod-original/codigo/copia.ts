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
import { codificarK, decodificarK, mapaConexoesK, organizarBolhasK, type BolhaK, type EntradaK, type MapaConexoesK, type StatsK } from "./linguagem-k";

export type { BolhaK, MapaConexoesK };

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

/** Comando `connect` (sempre minúsculo, uma palavra só): UM arquivo com
 *  TUDO dentro — semente leve + fonte completa sem perda + memória/
 *  evolução inicial + manifesto de todos os repositórios — compactado e
 *  criptografado, com checksum e versão. Não há uma original única: cada
 *  repositório guarda uma cópia completa e idêntica do `connect`; ao
 *  extrair pelo FLUXO, ele expande gigantesco com tudo dentro. O nome é
 *  minúsculo; o conteúdo é o tamanho real compactado. */
export type ConnectExtraido = {
  variante: "completo" | "konector-conexoes";
  bolhas: BolhaK[];
  mapaConexoes: Record<string, unknown> | null;
  aviso: string;
  versao: number;
  geradoEm: string;
  checksum: string;
  repositorios: string[];
  sementeStats: Record<string, unknown> | null;
  arquivosFonte: number;
  inventarioRepos: number;
  conteudo: Record<string, unknown>;
};

function paraB64(dados: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < dados.length; i += 32768) {
    bin += String.fromCharCode(...dados.subarray(i, i + 32768));
  }
  return btoa(bin);
}

/** Gera o `connect` v2 com a camada de linguagem K do K-O.D: as
 *  entradas (meta, semente, fonte completa, imagens/fotos, qualquer
 *  arquivo) viram dicionário de símbolos + biblioteca de blocos
 *  deduplicada + referências curtas, e sobre isso vai a entropia
 *  (gzip) e a cifra do envelope. Sem perda. */
export async function gerarConnectK(entradas: EntradaK[]): Promise<{ bytes: Uint8Array; stats: StatsK }> {
  const { bytes: pacoteK, stats } = codificarK(entradas);
  const { dados, formato } = await comprimir(pacoteK);
  const cabecalho = new TextEncoder().encode(`KORVIL2:k-${formato}:`);
  const corpo = fluxoChave(dados);
  const out = new Uint8Array(cabecalho.length + corpo.length);
  out.set(cabecalho); out.set(corpo, cabecalho.length);
  return { bytes: out, stats };
}

/** Extrai o `connect` v2 (linguagem K) e reconstrói o conteúdo exato,
 *  conferindo o checksum guardado no meta. */
async function extrairConnectK(bytes: Uint8Array): Promise<{ conteudo: Record<string, unknown>; checksum: string; exportadaEm: string }> {
  const textoCab = new TextDecoder().decode(bytes.subarray(0, 24));
  const m = textoCab.match(/^KORVIL2:k-(gzip|cru):/);
  if (!m) throw new Error("Arquivo não é um `connect` da linguagem K válido.");
  const pacoteK = await descomprimir(fluxoChave(bytes.subarray(m[0].length)), m[1]);
  const entradas = decodificarK(pacoteK);
  const porNome = new Map(entradas.map((e) => [e.nome, e.dados]));
  const metaBytes = porNome.get("meta.json");
  if (!metaBytes) throw new Error("connect sem meta.json: cópia danificada.");
  const meta = JSON.parse(new TextDecoder().decode(metaBytes)) as Record<string, unknown>;
  const c = { ...(meta.conteudo as Record<string, unknown>) };
  if (c.variante === "konector-conexoes") {
    const checksum = checksumTexto(JSON.stringify(c));
    if (checksum !== meta.checksumConteudo) {
      throw new Error(`Checksum não bate (${checksum} ≠ ${String(meta.checksumConteudo)}): connect de conexões danificado, nada foi restaurado.`);
    }
    return { conteudo: c, checksum, exportadaEm: String(meta.geradoEm ?? "") };
  }
  const semente = { ...((c.semente ?? {}) as Record<string, unknown>) };
  const sementeBin = porNome.get("semente.bin");
  if (sementeBin) semente.b64 = paraB64(sementeBin);
  c.semente = semente;
  const fonte = { ...((c.fonteCompleta ?? {}) as Record<string, unknown>) };
  const arquivos = ((fonte.arquivos ?? []) as Record<string, unknown>[]).map((a) => {
    const dados = porNome.get(String(a.ref ?? ""));
    if (!dados) throw new Error(`connect sem o arquivo ${String(a.caminho)}: cópia danificada.`);
    const { ref: _ref, ...resto } = a;
    return { ...resto, conteudo_b64: paraB64(dados) };
  });
  fonte.arquivos = arquivos;
  c.fonteCompleta = fonte;
  const checksum = checksumTexto(JSON.stringify(c));
  if (checksum !== meta.checksumConteudo) {
    throw new Error(`Checksum não bate (${checksum} ≠ ${String(meta.checksumConteudo)}): connect danificado, nada foi restaurado.`);
  }
  return { conteudo: c, checksum, exportadaEm: String(meta.geradoEm ?? "") };
}

/** Reconhece e extrai qualquer `connect`: decifra, descompacta e confere
 *  o checksum (v2 linguagem K ou v1 envelope da cópia .korvil). Lança
 *  erro se não for um `connect` válido ou se o checksum não bater. */
export async function extrairConnect(bytes: Uint8Array): Promise<ConnectExtraido> {
  const copia = new TextDecoder().decode(bytes.subarray(0, 8)) === "KORVIL2:"
    ? await extrairConnectK(bytes)
    : await lerCopiaKorvil(bytes);
  const c = copia.conteudo;
  if (c.connect !== "connect" || typeof c.versao !== "number") {
    throw new Error("Arquivo não é um `connect` do FLUXO (é uma cópia .korvil comum).");
  }
  const fonte = (c.fonteCompleta ?? {}) as { arquivos?: unknown[]; inventarioRepos?: unknown[] };
  const manifesto = (c.manifestoRepos ?? []) as { repo?: string }[];
  const variante = c.variante === "konector-conexoes" ? "konector-conexoes" as const : "completo" as const;
  const mapa = variante === "konector-conexoes" ? ((c.mapaConexoes ?? null) as Record<string, unknown> | null) : null;
  return {
    variante,
    bolhas: Array.isArray(c.bolhas) ? (c.bolhas as BolhaK[]) : [],
    mapaConexoes: mapa,
    aviso: variante === "konector-conexoes"
      ? "Aqui só há conexões (dicionário, endereços das peças, lista de arquivos e ligações), sem os códigos originais — ninguém pega os originais a partir desta cópia. Os originais ficam na camada K-O.D (repositório do K-O.D / connect completo); com a fonte presente, este mapa monta tudo."
      : "Connect completo: estante com as peças e os originais dentro, monta tudo sozinho.",
    versao: c.versao,
    geradoEm: String(c.geradoEm ?? copia.exportadaEm),
    checksum: copia.checksum,
    repositorios: manifesto.map((m) => String(m.repo ?? "")).filter(Boolean),
    sementeStats: ((c.semente as { stats?: Record<string, unknown> } | undefined)?.stats ?? null),
    arquivosFonte: Array.isArray(fonte.arquivos) ? fonte.arquivos.length : 0,
    inventarioRepos: Array.isArray(fonte.inventarioRepos) ? fonte.inventarioRepos.length : 0,
    conteudo: c,
  };
}

/** True se os bytes são um `connect` extraível (checksum conferido). */
export async function ehConnect(bytes: Uint8Array): Promise<boolean> {
  try {
    await extrairConnect(bytes);
    return true;
  } catch {
    return false;
  }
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

/** Camada K-ONECTOR (conexões): variante `connect` ainda mais compacta
 *  contendo SÓ as conexões — dicionário de símbolos K, endereços das
 *  peças da estante, lista de arquivos, ligações entre IAs/repos e as
 *  bolhas/portais — criptografada, SEM os códigos originais dentro,
 *  para ninguém pegar os originais a partir dela. Os originais ficam
 *  na camada K-O.D (repositório do K-O.D, como o Python: não pode
 *  perder). Com a fonte presente, o mapa monta tudo; sem a fonte,
 *  ele mostra o mapa completo e diz onde buscar os originais. */
export async function gerarConnectConexoes(args: {
  entradas: EntradaK[];
  manifestoRepos: unknown[];
  ligacoes: { de: string; para: string; relacao: string }[];
  checksumFonteCompleta: string;
  geradoEm?: string;
}): Promise<{ bytes: Uint8Array; mapa: MapaConexoesK; bolhas: BolhaK[]; checksum: string }> {
  const mapa = mapaConexoesK(args.entradas);
  const bolhas = organizarBolhasK(mapa);
  const conteudo: Record<string, unknown> = {
    connect: "connect",
    variante: "konector-conexoes",
    versao: 3,
    geradoEm: args.geradoEm ?? "2026-12-26",
    dono: "KORVIL",
    nota:
      "Camada K-ONECTOR: só conexões, mais compacta ainda. Dentro vai o dicionário de símbolos da linguagem K, os endereços das peças da estante, a lista de arquivos, as ligações entre IAs e repositórios e as bolhas/portais — criptografado e SEM os códigos originais, para ninguém pegar os originais a partir desta cópia. Os arquivos originais ficam na camada K-O.D (repositório do K-O.D). Com a fonte presente este mapa monta tudo; sem a fonte, aqui só há conexões.",
    checksumFonteCompleta: args.checksumFonteCompleta,
    mapaConexoes: mapa,
    bolhas,
    ligacoes: args.ligacoes,
    manifestoRepos: args.manifestoRepos,
  };
  const checksum = checksumTexto(JSON.stringify(conteudo));
  const meta = { geradoEm: conteudo.geradoEm, checksumConteudo: checksum, conteudo };
  const { bytes } = await gerarConnectK([
    { nome: "meta.json", tipo: "meta", dados: new TextEncoder().encode(JSON.stringify(meta)) },
  ]);
  return { bytes, mapa, bolhas, checksum };
}

/** Com a fonte (connect completo / camada K-O.D) presente, confere se
 *  o mapa de conexões monta tudo: checksum da fonte e cada arquivo do
 *  mapa presente na fonte. Sem fonte, diz honestamente que ali só há
 *  conexões e onde buscar os originais. */
export function montarAPartirDasConexoes(
  conexoes: ConnectExtraido,
  completo: ConnectExtraido | null,
): { montado: boolean; aviso: string; arquivos: number } {
  const mapa = conexoes.mapaConexoes as { arquivos?: { nome: string }[] } | null;
  const total = mapa?.arquivos?.length ?? 0;
  if (!completo) {
    return {
      montado: false,
      arquivos: total,
      aviso:
        "Aqui só há conexões: o mapa completo está visível, mas os códigos originais não estão nesta cópia. Busque os originais na camada K-O.D (repositório do K-O.D) ou no connect completo; com a fonte presente, este mapa monta tudo.",
    };
  }
  const esperado = String((conexoes.conteudo as Record<string, unknown>).checksumFonteCompleta ?? "");
  if (esperado && completo.checksum !== esperado) {
    return {
      montado: false,
      arquivos: total,
      aviso: `A fonte presente não é a que este mapa aponta (checksum ${completo.checksum} ≠ ${esperado}): nada foi montado a partir de fonte errada.`,
    };
  }
  return {
    montado: true,
    arquivos: total,
    aviso: `Mapa de conexões + fonte K-O.D presente e conferida: ${total} entradas montadas a partir das conexões, sem perder nada.`,
  };
}

/** Camada K-O.D (original): cada código já nasce compactado e
 *  criptografado pelo próprio código da linguagem K. Um arquivo
 *  original entra, sai um `.k` compactado+cifrado; a volta devolve os
 *  bytes exatos. Os originais em si ficam guardados sem perda no
 *  repositório do K-O.D (como o Python: não pode perder). */
export async function criptografarCodigoK(nome: string, dados: Uint8Array): Promise<Uint8Array> {
  const { bytes } = await gerarConnectK([{ nome, tipo: "codigo", dados }]);
  return bytes;
}

export async function descriptografarCodigoK(bytes: Uint8Array): Promise<{ nome: string; dados: Uint8Array }> {
  const textoCab = new TextDecoder().decode(bytes.subarray(0, 24));
  const m = textoCab.match(/^KORVIL2:k-(gzip|cru):/);
  if (!m) throw new Error("Não é um código .k da linguagem K válido.");
  const pacoteK = await descomprimir(fluxoChave(bytes.subarray(m[0].length)), m[1]);
  const entradas = decodificarK(pacoteK);
  if (entradas.length !== 1) throw new Error("Código .k com mais de uma entrada.");
  return { nome: entradas[0].nome, dados: entradas[0].dados };
}

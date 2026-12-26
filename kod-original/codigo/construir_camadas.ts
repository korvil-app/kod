// Constrói as DUAS camadas do desenho do dono, localmente, sem postar:
// 1) Camada K-O.D (original): `kod-original/` com os arquivos originais
//    sem perda (como o Python: não pode perder) + o próprio código de
//    compactação/criptografia da linguagem K, e cada código já nascendo
//    compactado e criptografado por esse código (`.k` por arquivo).
//    Pronto para ele mandar postar no repositório do K-O.D.
// 2) Camada K-ONECTOR (conexões): variante `connect` ainda mais
//    compacta, SÓ com as conexões (dicionário, endereços das peças,
//    lista de arquivos, ligações IA/repos, bolhas/portais), criptografada
//    e SEM os códigos originais — ninguém pega os originais a partir dela.
//    35 cópias idênticas locais, separadas das completas.
// As bolhas/portais da linguagem K vão aumentando cada vez mais: tudo
// que entra misturado ao mesmo tempo (mensagem, orientação, pedido,
// arquivo, áudio, câmera) vira linguagem K organizado no seu portal,
// com compactação em cada portal, sem pesar e sem bagunçar os tipos.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import {
  criptografarCodigoK, checksumTexto, extrairConnect, gerarConnectConexoes,
  lerCopiaKorvil, montarAPartirDasConexoes,
} from "../fluxo/copia";
import type { EntradaK } from "../fluxo/linguagem-k";
import { grafoConhecimento } from "../fluxo/semente";

const WS = `${process.env.HOME}/workspace`;
const BASE = `${WS}/korvil-evolucao/semente`;
const sha256 = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
const fmt = (n: number) => n.toLocaleString("pt-BR");

const inventario = JSON.parse(readFileSync(`${BASE}/inventario.json`, "utf8"));
const sementeJson = JSON.parse(readFileSync(`${BASE}/semente.json`, "utf8"));
const sementeB64 = readFileSync(`${BASE}/semente.b64`, "utf8").trim();
const fonte = await lerCopiaKorvil(new Uint8Array(readFileSync(`${WS}/your_files/KORVIL_Fonte_Completa.korvil`)));
const completoBytes = new Uint8Array(readFileSync(`${WS}/your_files/connect`));
const completo = await extrairConnect(completoBytes);

// Reconstrói as MESMAS entradas do connect completo (mesma ordem =>
// mesmos endereços de peça no mapa de conexões).
const porRepo = new Map<string, { arquivos: number; bytes: number }>();
for (const f of inventario.files as { owner: string; repo: string; size?: number }[]) {
  const chave = `${f.owner}/${f.repo}`;
  const atual = porRepo.get(chave) ?? { arquivos: 0, bytes: 0 };
  atual.arquivos += 1; atual.bytes += f.size ?? 0;
  porRepo.set(chave, atual);
}
const manifestoRepos = (inventario.repos as [string, string, string][]).map(([conta, repo, branch]) => ({
  conta, repo: `${conta}/${repo}`, branch,
  arquivosInventariados: porRepo.get(`${conta}/${repo}`)?.arquivos ?? 0,
  bytesInventariados: porRepo.get(`${conta}/${repo}`)?.bytes ?? 0,
  connect: "connect",
  estado: "pronto para postar / aguardando limite do GitHub e ordem do dono",
}));
const conteudoCompleto = completo.conteudo;
const fonteConteudo = fonte.conteudo as { arquivos: { caminho: string; bytes: number; sha256: string; conteudo_b64: string }[] };
function tipoDe(caminho: string): string {
  const ext = caminho.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "webp", "gif", "svg"].includes(ext)) return "imagem";
  if (["mp3", "wav", "ogg", "m4a"].includes(ext)) return "audio";
  if (["mp4", "webm", "mov"].includes(ext)) return "video";
  if (["apk", "tar", "gz", "zip", "korvil"].includes(ext)) return "pacote-ja-compactado";
  if (["ts", "tsx", "js", "html", "css", "py", "java", "kt", "json"].includes(ext)) return "codigo";
  return "texto";
}
const metaConteudo = {
  ...conteudoCompleto,
  semente: { ...sementeJson },
  fonteCompleta: {
    ...(fonte.conteudo as Record<string, unknown>),
    arquivos: fonteConteudo.arquivos.map((a) => ({
      caminho: a.caminho, bytes: a.bytes, sha256: a.sha256, ref: `fonte/${a.caminho}`,
    })),
  },
};
const entradas: EntradaK[] = [
  { nome: "meta.json", tipo: "meta", dados: new TextEncoder().encode(JSON.stringify({ geradoEm: "2026-12-26", checksumConteudo: completo.checksum, conteudo: metaConteudo })) },
  { nome: "semente.bin", tipo: "semente", dados: new Uint8Array(Buffer.from(sementeB64, "base64")) },
  ...fonteConteudo.arquivos.map((a) => ({
    nome: `fonte/${a.caminho}`, tipo: tipoDe(a.caminho),
    dados: new Uint8Array(Buffer.from(a.conteudo_b64, "base64")),
  })),
];

// Ligações só de conexão: IA ↔ arquivo e repositório ↔ arquivo
// (sem trechos, funções ou comandos dos códigos originais).
const grafo = grafoConhecimento();
const ligacoes = grafo.ligacoes.filter((l) => l.de.startsWith("ia:") && l.para.startsWith("arq:"));
for (const f of inventario.files as { owner: string; repo: string; path: string }[]) {
  ligacoes.push({ de: `repo:${f.owner}/${f.repo}`, para: `arq:${f.owner}/${f.repo}/${f.path}`, relacao: "contém" });
}

// --- Camada K-ONECTOR: só conexões -------------------------------------
const conexoes = await gerarConnectConexoes({
  entradas, manifestoRepos, ligacoes, checksumFonteCompleta: completo.checksum,
});
const shaConexoes = sha256(conexoes.bytes);
const extraidoConexoes = await extrairConnect(conexoes.bytes);
const montagem = montarAPartirDasConexoes(extraidoConexoes, completo);
const semFonte = montarAPartirDasConexoes(extraidoConexoes, null);
if (!montagem.montado || semFonte.montado) throw new Error("montagem a partir das conexões falhou");

for (const m of manifestoRepos) {
  const pasta = `${WS}/korvil-evolucao/connect-conexoes/${m.repo.replace("/", "__")}`;
  mkdirSync(pasta, { recursive: true });
  writeFileSync(`${pasta}/connect`, conexoes.bytes);
}
writeFileSync(`${WS}/your_files/connect-conexoes`, conexoes.bytes);

const indiceConexoes = {
  connect: "connect", variante: "konector-conexoes", versao: 3, geradoEm: "2026-12-26",
  bytes: conexoes.bytes.length, sha256: shaConexoes, checksum: conexoes.checksum,
  connectCompletoBytes: completoBytes.length,
  razaoVsCompleto: +(completoBytes.length / conexoes.bytes.length).toFixed(2),
  simbolos: conexoes.mapa.simbolos.length,
  pecas: conexoes.mapa.pecas.length,
  arquivos: conexoes.mapa.arquivos.length,
  ligacoes: ligacoes.length,
  bolhas: conexoes.bolhas.map((b) => ({ portal: b.portal, assunto: b.assunto, arquivos: b.arquivos.length, pecasUnicas: b.pecasUnicas, nivel: b.nivel })),
  copias: manifestoRepos.map((m) => ({
    conta: m.conta, repo: m.repo,
    caminhoLocal: `workspace/korvil-evolucao/connect-conexoes/${m.repo.replace("/", "__")}/connect`,
    bytes: conexoes.bytes.length, sha256: shaConexoes, estado: m.estado,
  })),
  nota: "Só conexões, sem códigos originais. Nada postado: aguarda ordem do dono e limite do GitHub. A cópia do dono é your_files/connect-conexoes (renomear para connect ao espalhar).",
};
mkdirSync(`${WS}/korvil-evolucao/connect-conexoes`, { recursive: true });
writeFileSync(`${WS}/korvil-evolucao/connect-conexoes/INDICE.json`, JSON.stringify(indiceConexoes, null, 1) + "\n");
writeFileSync(`${WS}/korvil-evolucao/connect-conexoes/INDICE.md`, [
  "# Índice da camada K-ONECTOR — `connect` só de conexões",
  "",
  "Variante ainda mais compacta: dicionário de símbolos K, endereços das peças da estante, lista de arquivos, ligações entre IAs e repositórios e as bolhas/portais — criptografada e **sem os códigos originais dentro**, para ninguém pegar os originais a partir dela. Os originais ficam na camada K-O.D (`kod-original/`, repositório do K-O.D). Com a fonte presente, este mapa monta tudo; sem a fonte, aqui só há conexões.",
  "",
  `- Tamanho de cada cópia: **${fmt(conexoes.bytes.length)} bytes** (connect completo: ${fmt(completoBytes.length)} bytes — ${indiceConexoes.razaoVsCompleto}× menor)`,
  `- SHA-256 igual nas ${manifestoRepos.length} cópias: \`${shaConexoes}\``,
  `- Dicionário: ${fmt(conexoes.mapa.simbolos.length)} símbolos · peças endereçadas: ${fmt(conexoes.mapa.pecas.length)} · arquivos no mapa: ${fmt(conexoes.mapa.arquivos.length)} · ligações: ${fmt(ligacoes.length)}`,
  `- Bolhas/portais: ${conexoes.bolhas.length} (vão aumentando cada vez mais com o uso)`,
  "- Estado: pronto para postar / aguardando limite do GitHub e ordem do dono. Nada postado.",
  "",
  "| Conta | Repositório | Cópia local | Bytes | SHA-256 |",
  "|---|---|---|---:|---|",
  ...indiceConexoes.copias.map((c) => `| ${c.conta} | ${c.repo} | \`${c.caminhoLocal}\` | ${c.bytes} | \`${c.sha256.slice(0, 16)}…\` |`),
  "",
].join("\n"));

// Índice principal atualizado com a variante (idempotente)
const indicePath = `${WS}/korvil-evolucao/connect/INDICE.json`;
const indice = JSON.parse(readFileSync(indicePath, "utf8"));
indice.camadaKonectorConexoes = {
  bytes: conexoes.bytes.length, sha256: shaConexoes, copias: manifestoRepos.length,
  caminho: "workspace/korvil-evolucao/connect-conexoes/<conta>__<repo>/connect",
  indice: "workspace/korvil-evolucao/connect-conexoes/INDICE.md",
};
writeFileSync(indicePath, JSON.stringify(indice, null, 1) + "\n");
const indiceMdPath = `${WS}/korvil-evolucao/connect/INDICE.md`;
const indiceMd = readFileSync(indiceMdPath, "utf8");
if (!indiceMd.includes("Camada K-ONECTOR")) {
  writeFileSync(indiceMdPath, indiceMd + `\n## Camada K-ONECTOR — só conexões\n\nVariante \`connect\` ainda mais compacta (${fmt(conexoes.bytes.length)} bytes, ${indiceConexoes.razaoVsCompleto}× menor que o completo), só com as conexões e sem os códigos originais: 35 cópias idênticas em \`workspace/korvil-evolucao/connect-conexoes/<conta>__<repo>/connect\`, índice próprio em \`connect-conexoes/INDICE.md\`. Os originais ficam na camada K-O.D (\`kod-original/\`). Nada postado.\n`);
}

// --- Camada K-O.D: originais + o próprio código -------------------------
const KOD = `${WS}/korvil-evolucao/kod-original`;
mkdirSync(`${KOD}/originais`, { recursive: true });
mkdirSync(`${KOD}/codigo`, { recursive: true });
mkdirSync(`${KOD}/criptografados`, { recursive: true });

const manifestoKod: { caminho: string; bytes: number; sha256: string; criptografado: string; bytesCriptografado: number }[] = [];
let bytesOriginais = 0, bytesCriptografados = 0;
for (const a of fonteConteudo.arquivos) {
  const dados = new Uint8Array(Buffer.from(a.conteudo_b64, "base64"));
  if (sha256(dados) !== a.sha256) throw new Error(`sha256 não bate em ${a.caminho}`);
  const destino = `${KOD}/originais/${a.caminho}`;
  mkdirSync(destino.slice(0, destino.lastIndexOf("/")), { recursive: true });
  writeFileSync(destino, dados);
  // Cada código já nasce compactado e criptografado pelo código do K-O.D
  const cifrado = await criptografarCodigoK(a.caminho, dados);
  const destinoK = `${KOD}/criptografados/${a.caminho}.k`;
  mkdirSync(destinoK.slice(0, destinoK.lastIndexOf("/")), { recursive: true });
  writeFileSync(destinoK, cifrado);
  bytesOriginais += dados.length; bytesCriptografados += cifrado.length;
  manifestoKod.push({
    caminho: a.caminho, bytes: dados.length, sha256: a.sha256,
    criptografado: `criptografados/${a.caminho}.k`, bytesCriptografado: cifrado.length,
  });
}
// O próprio código de compactação/criptografia da linguagem K
const codigoProprio = [
  ["fluxo/linguagem-k.ts", "codigo/linguagem-k.ts"],
  ["fluxo/copia.ts", "codigo/copia.ts"],
  ["semente/construir_connect.ts", "codigo/construir_connect.ts"],
  ["semente/construir_camadas.ts", "codigo/construir_camadas.ts"],
] as const;
for (const [origem, destinoRel] of codigoProprio) {
  const dados = new Uint8Array(readFileSync(`${WS}/korvil-evolucao/${origem}`));
  writeFileSync(`${KOD}/${destinoRel}`, dados);
  const cifrado = await criptografarCodigoK(destinoRel, dados);
  mkdirSync(`${KOD}/criptografados/codigo`, { recursive: true });
  writeFileSync(`${KOD}/criptografados/${destinoRel}.k`, cifrado);
  bytesCriptografados += cifrado.length;
  manifestoKod.push({
    caminho: destinoRel, bytes: dados.length, sha256: sha256(dados),
    criptografado: `criptografados/${destinoRel}.k`, bytesCriptografado: cifrado.length,
  });
}
// Estante completa também mora aqui (connect completo do dono)
writeFileSync(`${KOD}/connect`, completoBytes);

const manifesto = {
  camada: "K-O.D (original)", geradoEm: "2026-12-26",
  nota: "Arquivos originais sem perda, como o Python: não pode perder. Pronto para o dono mandar postar no repositório do K-O.D; nada postado ainda. Colheita dos repositórios segue parcial por limite de taxa do GitHub (429): originais aqui são os já colhidos/local; o incremental completa e regenera.",
  arquivosOriginais: fonteConteudo.arquivos.length,
  bytesOriginais, bytesCriptografados,
  connectCompletoBytes: completoBytes.length, connectCompletoSha256: sha256(completoBytes),
  connectConexoesBytes: conexoes.bytes.length, connectConexoesSha256: shaConexoes,
  arquivos: manifestoKod,
};
writeFileSync(`${KOD}/MANIFESTO.json`, JSON.stringify(manifesto, null, 1) + "\n");
writeFileSync(`${KOD}/README.md`, [
  "# K-O.D — camada original",
  "",
  "Aqui ficam os **arquivos originais** sem perda, igual ao Python: não pode perder. É esta camada que vai para o repositório do K-O.D quando o dono mandar postar (nada postado ainda).",
  "",
  "- `originais/` — os arquivos originais íntegros, caminho por caminho, com SHA-256 no `MANIFESTO.json`.",
  "- `codigo/` — o próprio código de compactação/criptografia da linguagem K (`linguagem-k.ts`, `copia.ts` e os construtores): é ele que faz cada código já nascer compactado e criptografado.",
  "- `criptografados/` — cada arquivo também na forma `.k`: compactado e criptografado pelo código do K-O.D, um por um, com volta exata aos bytes originais.",
  "- `connect` — a estante completa (peças + originais dentro), cópia idêntica à do dono.",
  "",
  "A outra camada é a do **K-ONECTOR**: o `connect` só de conexões, mais compacto ainda, sem os códigos originais dentro, para ninguém pegar os originais a partir dele. Com esta fonte presente, o mapa de conexões monta tudo; sem ela, lá só há conexões.",
  "",
  "As **bolhas/portais** da linguagem K vão aumentando cada vez mais: mensagem, orientação, pedido, arquivo, áudio e câmera entrando misturados ao mesmo tempo viram linguagem K, cada tipo no seu portal com a sua compactação e as suas conexões, sem pesar e sem bagunçar tipos diferentes.",
  "",
  `Números: ${fonteConteudo.arquivos.length} arquivos originais, ${fmt(bytesOriginais)} bytes; criptografados um a um somam ${fmt(bytesCriptografados)} bytes; connect completo ${fmt(completoBytes.length)} bytes; connect só de conexões ${fmt(conexoes.bytes.length)} bytes.`,
  "",
  "Limite honesto: a colheita dos repositórios foi parcial por limite de taxa do GitHub (HTTP 429); os originais aqui são os já colhidos/locais e o conteúdo integral dos repos completa na atualização incremental pós-limite, regenerando as camadas. Cofre/segredos fora, nunca abertos.",
  "",
].join("\n"));

console.log(JSON.stringify({
  conexoes: { bytes: conexoes.bytes.length, sha256: shaConexoes, checksum: conexoes.checksum, copias: manifestoRepos.length },
  completo: { bytes: completoBytes.length, razao: indiceConexoes.razaoVsCompleto },
  mapa: { simbolos: conexoes.mapa.simbolos.length, pecas: conexoes.mapa.pecas.length, arquivos: conexoes.mapa.arquivos.length, ligacoes: ligacoes.length },
  bolhas: conexoes.bolhas.length,
  kod: { arquivosOriginais: fonteConteudo.arquivos.length, bytesOriginais, bytesCriptografados },
  montagem: montagem.aviso, semFonte: semFonte.aviso,
}, null, 1));

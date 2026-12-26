// Constrói o arquivo `connect` (minúsculo, uma palavra só) v2 com a
// camada de linguagem K do K-O.D: dicionário de símbolos K + biblioteca
// de blocos deduplicada (imagem/foto/qualquer arquivo entra uma vez,
// depois é só referência curta) + delta + entropia (gzip) + cifra.
// Dentro vai TUDO que já temos: semente leve + fonte completa sem
// perda + memória/evolução inicial + manifesto de todos os
// repositórios. Gera cópias IDÊNTICAS para cada um dos 35 repositórios
// (não há uma original única) e a cópia do dono em your_files/connect
// — esse mesmo arquivo é o pacote "todos os repositórios de uma vez"
// para ele baixar e salvar no computador/celular e espalhar.
// Nada é postado nos repositórios: aguarda ordem do dono e o limite
// do GitHub. Mede e imprime os números reais de compactação.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { checksumTexto, extrairConnect, gerarConnectK, gerarCopiaKorvil, lerCopiaKorvil } from "../fluxo/copia";
import { medirDeltaK, type EntradaK } from "../fluxo/linguagem-k";
import { grafoConhecimento, memoriaTresPartes, sementeAprendizado, sementeBrainEntries } from "../fluxo/semente";

const WS = `${process.env.HOME}/workspace`;
const BASE = `${WS}/korvil-evolucao/semente`;

const inventario = JSON.parse(readFileSync(`${BASE}/inventario.json`, "utf8"));
const sementeJson = JSON.parse(readFileSync(`${BASE}/semente.json`, "utf8"));
const sementeB64 = readFileSync(`${BASE}/semente.b64`, "utf8").trim();
const fonteBytes = new Uint8Array(readFileSync(`${WS}/your_files/KORVIL_Fonte_Completa.korvil`));
const fonte = await lerCopiaKorvil(fonteBytes);

const porRepo = new Map<string, { arquivos: number; bytes: number }>();
for (const f of inventario.files as { owner: string; repo: string; size?: number }[]) {
  const chave = `${f.owner}/${f.repo}`;
  const atual = porRepo.get(chave) ?? { arquivos: 0, bytes: 0 };
  atual.arquivos += 1;
  atual.bytes += f.size ?? 0;
  porRepo.set(chave, atual);
}
const manifestoRepos = (inventario.repos as [string, string, string][]).map(([conta, repo, branch]) => ({
  conta,
  repo: `${conta}/${repo}`,
  branch,
  arquivosInventariados: porRepo.get(`${conta}/${repo}`)?.arquivos ?? 0,
  bytesInventariados: porRepo.get(`${conta}/${repo}`)?.bytes ?? 0,
  connect: "connect",
  estado: "pronto para postar / aguardando limite do GitHub e ordem do dono",
}));

// Conteúdo v1 (forma reconstruída na extração, checksum conferido)
const conteudo: Record<string, unknown> = {
  connect: "connect",
  versao: 2,
  geradoEm: "2026-12-26",
  dono: "KORVIL",
  nota:
    "Uma palavra só, minúscula no nome e gigantesca ao extrair: dentro deste connect está tudo que já temos — semente leve, fonte completa sem perda, memória/evolução inicial e o manifesto de todos os repositórios — na linguagem K do K-O.D (dicionário de símbolos + biblioteca de blocos deduplicada + referências curtas + delta), compactado por entropia e criptografado. Não há uma original única: cada repositório guarda uma cópia completa e idêntica, e este mesmo arquivo serve para baixar todos os repositórios de uma vez e salvar no computador/celular. Limite honesto: a colheita dos repositórios foi parcial por limite de taxa do GitHub (HTTP 429); o conteúdo integral dos arquivos dos repos completa na atualização incremental pós-limite e aí o connect é regenerado com tudo. Cofre/segredos fora, nunca abertos. O nome é minúsculo; o conteúdo é o tamanho real compactado — nenhum código comprime sem perda o que já não tem padrão.",
  semente: { ...sementeJson, b64: sementeB64 },
  fonteCompleta: fonte.conteudo,
  memoriaEvolucaoInicial: {
    memoriaTresPartes: memoriaTresPartes(),
    grafo: grafoConhecimento().resumo,
    cerebroInicial: sementeBrainEntries(),
    palavrasChaveDoDono: sementeAprendizado(),
  },
  manifestoRepos,
};
const checksumConteudo = checksumTexto(JSON.stringify(conteudo));

// Entradas da linguagem K: meta + semente binária + cada arquivo da
// fonte como bloco da biblioteca (imagem/foto/qualquer tipo).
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
  ...conteudo,
  semente: { ...sementeJson },
  fonteCompleta: {
    ...(fonte.conteudo as Record<string, unknown>),
    arquivos: fonteConteudo.arquivos.map((a) => ({
      caminho: a.caminho, bytes: a.bytes, sha256: a.sha256, ref: `fonte/${a.caminho}`,
    })),
  },
};
const entradas: EntradaK[] = [
  { nome: "meta.json", tipo: "meta", dados: new TextEncoder().encode(JSON.stringify({ geradoEm: "2026-12-26", checksumConteudo, conteudo: metaConteudo })) },
  { nome: "semente.bin", tipo: "semente", dados: new Uint8Array(Buffer.from(sementeB64, "base64")) },
  ...fonteConteudo.arquivos.map((a) => ({
    nome: `fonte/${a.caminho}`,
    tipo: tipoDe(a.caminho),
    dados: new Uint8Array(Buffer.from(a.conteudo_b64, "base64")),
  })),
];

const { bytes, stats } = await gerarConnectK(entradas);
const sha256 = createHash("sha256").update(bytes).digest("hex");
const extraido = await extrairConnect(bytes);
if (extraido.checksum !== checksumConteudo) throw new Error("checksum da extração não bate");

// Medidas reais, lado a lado, sem inventar:
const bytesIngenuo = stats.bytesOriginais; // binário comum: tudo repetido
const concatIngenuo = Buffer.concat(entradas.map((e) => Buffer.from(e.dados)));
const gzipIngenuo = gzipSync(concatIngenuo, { level: 9 }).length;
const v1 = await gerarCopiaKorvil(conteudo); // formato anterior (JSON+base64+gzip+cifra)
const porTipo = new Map<string, { original: number; gzip: number }>();
for (const e of entradas) {
  const t = porTipo.get(e.tipo) ?? { original: 0, gzip: 0 };
  t.original += e.dados.length;
  t.gzip += gzipSync(Buffer.from(e.dados), { level: 9 }).length;
  porTipo.set(e.tipo, t);
}
// Delta: próxima versão mudando UM arquivo (o relatório) — só o novo entra
const entradasDelta = entradas.map((e) =>
  e.nome.endsWith("RELATORIO-FLUXO.md")
    ? { ...e, dados: new Uint8Array(Buffer.concat([Buffer.from(e.dados), Buffer.from("\nlinha nova da próxima versão\n")])) }
    : e,
);
const delta = medirDeltaK(entradas, entradasDelta);

const medidas = {
  bytesIngenuoBinario: bytesIngenuo,
  gzipDoIngenuo: gzipIngenuo,
  connectV1JsonBase64Gzip: v1.length,
  camadaKAntesDaEntropia: stats.bytesK,
  connectV2LinguagemK: bytes.length,
  simbolosDicionarioK: stats.simbolos,
  blocosTotal: stats.blocosTotal,
  blocosUnicos: stats.blocosUnicos,
  bytesRepetidosEconomizados: stats.bytesRepetidosEconomizados,
  porTipo: Object.fromEntries([...porTipo.entries()].map(([k, v]) => [k, { ...v, razao: +(v.original / Math.max(1, v.gzip)).toFixed(2) }])),
  deltaUmArquivoMudado: delta,
};

const indice = {
  connect: "connect",
  versao: 2,
  linguagem: "K do K-O.D (dicionário de símbolos + biblioteca de blocos deduplicada + referências + delta + entropia gzip + cifra)",
  geradoEm: "2026-12-26",
  bytes: bytes.length,
  sha256,
  checksum: checksumConteudo,
  medidas,
  copias: manifestoRepos.map((m) => ({
    conta: m.conta,
    repo: m.repo,
    caminhoLocal: `workspace/korvil-evolucao/connect/${m.repo.replace("/", "__")}/connect`,
    bytes: bytes.length,
    sha256,
    estado: m.estado,
  })),
  nota:
    "Todas as cópias são idênticas e completas (mesmo hash). O mesmo arquivo connect é o pacote de todos os repositórios de uma vez para baixar e salvar no computador/celular e espalhar. Nada postado nos repositórios: postar a cópia em cada repositório multiplica o armazenamento e depende do limite de taxa/tamanho do GitHub e da ordem do dono.",
};

for (const m of manifestoRepos) {
  const pasta = `${WS}/korvil-evolucao/connect/${m.repo.replace("/", "__")}`;
  mkdirSync(pasta, { recursive: true });
  writeFileSync(`${pasta}/connect`, bytes);
}
writeFileSync(`${WS}/your_files/connect`, bytes);
writeFileSync(`${WS}/korvil-evolucao/connect/INDICE.json`, JSON.stringify(indice, null, 1) + "\n");
const fmt = (n: number) => n.toLocaleString("pt-BR");
const linhas = [
  "# Índice das cópias `connect`",
  "",
  "Uma palavra só, minúscula no nome e gigantesca ao extrair. Cada repositório guarda uma cópia completa e idêntica — não há uma original única. O mesmo arquivo é o pacote de **todos os repositórios de uma vez** para baixar e salvar no computador/celular e espalhar por todos os lugares.",
  "",
  `- Versão: 2 · linguagem K do K-O.D · gerado em 2026-12-26`,
  `- Tamanho de cada cópia: ${fmt(bytes.length)} bytes (tamanho real compactado e criptografado)`,
  `- SHA-256 (igual nas ${manifestoRepos.length} cópias): \`${sha256}\``,
  `- Checksum interno conferido na extração: \`${checksumConteudo}\``,
  `- Estado: pronto para postar / aguardando limite do GitHub e ordem do dono. Nada postado.`,
  "",
  "## Medidas reais da compactação (sem perda)",
  "",
  `| Forma | Bytes |`,
  `|---|---:|`,
  `| Binário ingênuo (tudo repetido, 0 e 1 de cada coisa) | ${fmt(bytesIngenuo)} |`,
  `| gzip direto sobre o ingênuo | ${fmt(gzipIngenuo)} |`,
  `| connect v1 (JSON + base64 + gzip + cifra) | ${fmt(v1.length)} |`,
  `| Camada K antes da entropia (dicionário + biblioteca + referências) | ${fmt(stats.bytesK)} |`,
  `| **connect v2 linguagem K (entropia + cifra)** | **${fmt(bytes.length)}** |`,
  "",
  `Dicionário de símbolos K: ${fmt(stats.simbolos)} tokens. Blocos: ${fmt(stats.blocosTotal)} referências, ${fmt(stats.blocosUnicos)} únicos guardados; repetição economizada antes da entropia: ${fmt(stats.bytesRepetidosEconomizados)} bytes. Delta mudando um arquivo: ${fmt(delta.bytesNovos)} bytes novos, ${fmt(delta.bytesReferenciados)} referenciados da biblioteca.`,
  "",
  "| Conta | Repositório | Cópia local | Bytes | SHA-256 | Estado |",
  "|---|---|---|---:|---|---|",
  ...indice.copias.map(
    (c) => `| ${c.conta} | ${c.repo} | \`${c.caminhoLocal}\` | ${c.bytes} | \`${c.sha256.slice(0, 16)}…\` | ${c.estado} |`,
  ),
  "",
  "Limite honesto: postar a cópia em cada repositório multiplica o armazenamento e depende do limite de taxa/tamanho do GitHub e da ordem do dono. O conteúdo integral dos arquivos dos repositórios ainda completa na atualização incremental pós-429; aí o `connect` é regenerado com tudo e as cópias são refeitas idênticas. Nenhum código comprime sem perda o que já não tem padrão (foto JPEG, APK, .tar.gz quase não encolhem mais).",
  "",
];
writeFileSync(`${WS}/korvil-evolucao/connect/INDICE.md`, linhas.join("\n"));
console.log(JSON.stringify({ bytes: bytes.length, sha256, checksum: checksumConteudo, copias: manifestoRepos.length, medidas }, null, 1));

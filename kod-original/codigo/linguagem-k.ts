// LINGUAGEM K do K-O.D — camada de compactação do comando `connect`.
//
// Como funciona (sem mágica e sem violar limite de informação):
// o binário comum guarda cada coisa repetindo todos os 0 e 1 dela.
// A linguagem K guarda cada coisa UMA vez na biblioteca e depois usa
// só um símbolo/número curto apontando para ela:
//   1. Dicionário de símbolos K: nomes de IAs, comandos, funções,
//      arquivos e trechos de caminho repetidos viram um token curto.
//   2. Biblioteca de blocos: todo conteúdo (texto, código, imagem,
//      foto, qualquer arquivo) é cortado em blocos; bloco repetido
//      entra uma vez só (deduplicação total) e cada uso é só a
//      referência curta ao bloco já guardado.
//   3. Delta: numa versão nova, só os blocos que mudaram são novos;
//      o resto é referência ao que já estava na biblioteca.
//   4. Entropia: sobre os tokens/blocos vai a codificação por
//      entropia (gzip) do envelope da cópia — é ela que espreme os
//      padrões restantes dos 0 e 1.
// Onde ganha: repetição (mesmo arquivo/trecho/imagem em vários
// repositórios, base64, caminhos e comandos repetidos).
// Onde NÃO ganha: conteúdo já compactado ou aleatório (foto JPEG,
// APK, .tar.gz) quase não encolhe mais — nenhum código, nem a
// linguagem K, comprime o que já não tem padrão sem perder informação.
// Tudo sem perda: decodificar devolve os bytes exatos, conferidos
// por checksum no envelope.

export type EntradaK = { nome: string; tipo: string; dados: Uint8Array };

export type StatsK = {
  bytesOriginais: number; // binário ingênuo: soma dos bytes de tudo
  bytesK: number; // camada K antes da entropia (gzip do envelope)
  simbolos: number; // tokens do dicionário de símbolos K
  blocosTotal: number; // referências a blocos
  blocosUnicos: number; // blocos guardados de fato na biblioteca
  bytesBlocosUnicos: number;
  bytesRepetidosEconomizados: number;
};

const TAM_BLOCO = 8192;

function varint(n: number, out: number[]): void {
  let v = n >>> 0;
  // valores acima de 2^32 não ocorrem aqui (tamanhos de arquivo)
  do {
    let b = v % 128;
    v = Math.floor(v / 128);
    if (v > 0) b |= 0x80;
    out.push(b);
  } while (v > 0);
}

class Leitor {
  pos = 0;
  constructor(private bytes: Uint8Array) {}
  varint(): number {
    let v = 0, mult = 1;
    for (;;) {
      const b = this.bytes[this.pos++];
      v += (b & 0x7f) * mult;
      if (!(b & 0x80)) return v;
      mult *= 128;
    }
  }
  fatia(n: number): Uint8Array {
    const s = this.bytes.subarray(this.pos, this.pos + n);
    this.pos += n;
    return s;
  }
}

function hashBloco(dados: Uint8Array): string {
  let h1 = 2166136261, h2 = 42424242;
  for (let i = 0; i < dados.length; i++) {
    h1 = Math.imul(h1 ^ dados[i], 16777619) >>> 0;
    h2 = Math.imul(h2 ^ dados[i], 31) >>> 0;
  }
  return `${dados.length}:${h1.toString(16)}:${h2.toString(16)}`;
}

function iguais(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Quebra um caminho/nome em símbolos reutilizáveis do dicionário K. */
function simbolosDoNome(nome: string): string[] {
  return nome.split(/([/._-])/).filter((s) => s.length > 0);
}

/** Codifica entradas na linguagem K: dicionário + biblioteca + referências. */
export function codificarK(entradas: EntradaK[]): { bytes: Uint8Array; stats: StatsK } {
  const enc = new TextEncoder();
  // 1. Dicionário de símbolos K (IAs, comandos, arquivos, caminhos, tipos)
  const simbolos: string[] = [];
  const simboloId = new Map<string, number>();
  const internar = (s: string): number => {
    let id = simboloId.get(s);
    if (id === undefined) {
      id = simbolos.length;
      simbolos.push(s);
      simboloId.set(s, id);
    }
    return id;
  };
  // 2. Biblioteca de blocos deduplicada (imagem/foto/qualquer arquivo:
  //    entra uma vez, depois é só referência curta)
  const blocos: Uint8Array[] = [];
  const blocoPorHash = new Map<string, number[]>();
  const internarBloco = (dados: Uint8Array): number => {
    const h = hashBloco(dados);
    const candidatos = blocoPorHash.get(h) ?? [];
    for (const id of candidatos) if (iguais(blocos[id], dados)) return id;
    const id = blocos.length;
    blocos.push(dados);
    candidatos.push(id);
    blocoPorHash.set(h, candidatos);
    return id;
  };

  let bytesOriginais = 0, blocosTotal = 0;
  const entradasCod = entradas.map((e) => {
    bytesOriginais += e.dados.length;
    const nomeIds = simbolosDoNome(e.nome).map(internar);
    const tipoId = internar(e.tipo);
    const refs: number[] = [];
    for (let i = 0; i < e.dados.length; i += TAM_BLOCO) {
      refs.push(internarBloco(e.dados.subarray(i, Math.min(i + TAM_BLOCO, e.dados.length))));
      blocosTotal++;
    }
    if (e.dados.length === 0) refs.push(internarBloco(new Uint8Array(0)));
    return { nomeIds, tipoId, tamanho: e.dados.length, refs };
  });

  const out: number[] = [];
  const empurrar = (dados: Uint8Array) => { for (const b of dados) out.push(b); };
  empurrar(enc.encode("K1"));
  varint(simbolos.length, out);
  for (const s of simbolos) {
    const b = enc.encode(s);
    varint(b.length, out);
    empurrar(b);
  }
  varint(blocos.length, out);
  let bytesBlocosUnicos = 0;
  for (const bloco of blocos) {
    bytesBlocosUnicos += bloco.length;
    varint(bloco.length, out);
    empurrar(bloco);
  }
  varint(entradasCod.length, out);
  for (const e of entradasCod) {
    varint(e.nomeIds.length, out);
    for (const id of e.nomeIds) varint(id, out);
    varint(e.tipoId, out);
    varint(e.tamanho, out);
    varint(e.refs.length, out);
    for (const ref of e.refs) varint(ref, out);
  }
  const bytes = new Uint8Array(out);
  return {
    bytes,
    stats: {
      bytesOriginais,
      bytesK: bytes.length,
      simbolos: simbolos.length,
      blocosTotal,
      blocosUnicos: blocos.length,
      bytesBlocosUnicos,
      bytesRepetidosEconomizados: bytesOriginais - bytesBlocosUnicos,
    },
  };
}

/** Decodifica a linguagem K de volta aos bytes exatos de cada entrada. */
export function decodificarK(bytes: Uint8Array): EntradaK[] {
  const dec = new TextDecoder();
  if (dec.decode(bytes.subarray(0, 2)) !== "K1") throw new Error("Não é um pacote da linguagem K.");
  const leitor = new Leitor(bytes);
  leitor.pos = 2;
  const simbolos: string[] = [];
  const nSimbolos = leitor.varint();
  for (let i = 0; i < nSimbolos; i++) simbolos.push(dec.decode(leitor.fatia(leitor.varint())));
  const blocos: Uint8Array[] = [];
  const nBlocos = leitor.varint();
  for (let i = 0; i < nBlocos; i++) blocos.push(leitor.fatia(leitor.varint()));
  const entradas: EntradaK[] = [];
  const nEntradas = leitor.varint();
  for (let i = 0; i < nEntradas; i++) {
    const nNome = leitor.varint();
    let nome = "";
    for (let j = 0; j < nNome; j++) nome += simbolos[leitor.varint()];
    const tipo = simbolos[leitor.varint()];
    const tamanho = leitor.varint();
    const nRefs = leitor.varint();
    const dados = new Uint8Array(tamanho);
    let pos = 0;
    for (let j = 0; j < nRefs; j++) {
      const bloco = blocos[leitor.varint()];
      dados.set(bloco.subarray(0, Math.min(bloco.length, tamanho - pos)), pos);
      pos += bloco.length;
    }
    entradas.push({ nome, tipo, dados });
  }
  return entradas;
}

/** Delta entre duas versões: quantos bytes de blocos NOVOS uma versão
 *  nova precisa guardar (o resto já está na biblioteca e é só
 *  referência). É assim que atualizar o `connect` não repete tudo. */
export function medirDeltaK(anterior: EntradaK[], nova: EntradaK[]): { blocosNovos: number; bytesNovos: number; bytesReferenciados: number } {
  const conhecidos = new Set<string>();
  for (const e of anterior) {
    for (let i = 0; i < e.dados.length; i += TAM_BLOCO) {
      conhecidos.add(hashBloco(e.dados.subarray(i, Math.min(i + TAM_BLOCO, e.dados.length))));
    }
  }
  let blocosNovos = 0, bytesNovos = 0, bytesReferenciados = 0;
  const vistos = new Set<string>();
  for (const e of nova) {
    for (let i = 0; i < e.dados.length; i += TAM_BLOCO) {
      const bloco = e.dados.subarray(i, Math.min(i + TAM_BLOCO, e.dados.length));
      const h = hashBloco(bloco);
      if (conhecidos.has(h) || vistos.has(h)) bytesReferenciados += bloco.length;
      else {
        vistos.add(h);
        blocosNovos++;
        bytesNovos += bloco.length;
      }
    }
  }
  return { blocosNovos, bytesNovos, bytesReferenciados };
}

/** Mapa de conexões da linguagem K (camada K-ONECTOR): só o dicionário
 *  de símbolos, os endereços das peças da estante e a lista de arquivos
 *  com as peças de cada um — SEM nenhum byte dos códigos originais.
 *  Os ids são os mesmos que `codificarK` usa para as mesmas entradas
 *  na mesma ordem, então com a fonte (camada K-O.D) presente o mapa
 *  monta tudo; sem a fonte, ele é só o mapa das ligações. */
export type MapaConexoesK = {
  simbolos: string[];
  pecas: { id: number; bytes: number; hash: string }[];
  arquivos: { nome: string; tipo: string; bytes: number; nomeSimbolos: number[]; pecas: number[] }[];
};

export function mapaConexoesK(entradas: EntradaK[]): MapaConexoesK {
  const simbolos: string[] = [];
  const simboloId = new Map<string, number>();
  const internar = (s: string): number => {
    let id = simboloId.get(s);
    if (id === undefined) { id = simbolos.length; simbolos.push(s); simboloId.set(s, id); }
    return id;
  };
  const pecas: MapaConexoesK["pecas"] = [];
  const pecaPorHash = new Map<string, { id: number; dados: Uint8Array }[]>();
  const internarPeca = (dados: Uint8Array): number => {
    const h = hashBloco(dados);
    const candidatos = pecaPorHash.get(h) ?? [];
    for (const c of candidatos) if (iguais(c.dados, dados)) return c.id;
    const id = pecas.length;
    pecas.push({ id, bytes: dados.length, hash: h });
    candidatos.push({ id, dados });
    pecaPorHash.set(h, candidatos);
    return id;
  };
  const arquivos = entradas.map((e) => {
    const nomeSimbolos = simbolosDoNome(e.nome).map(internar);
    const tipoId = internar(e.tipo);
    void tipoId;
    const refs: number[] = [];
    for (let i = 0; i < e.dados.length; i += TAM_BLOCO) {
      refs.push(internarPeca(e.dados.subarray(i, Math.min(i + TAM_BLOCO, e.dados.length))));
    }
    if (e.dados.length === 0) refs.push(internarPeca(new Uint8Array(0)));
    return { nome: e.nome, tipo: e.tipo, bytes: e.dados.length, nomeSimbolos, pecas: refs };
  });
  return { simbolos, pecas, arquivos };
}

/** Bolhas/portais da linguagem K do K-O.D: tudo que entra misturado ao
 *  mesmo tempo (mensagem, orientação, pedido, arquivo, áudio, câmera,
 *  imagem, código, texto) é transformado em linguagem K e organizado
 *  na sua bolha/portal por tipo/assunto, cada portal com a sua
 *  compactação (peças deduplicadas dentro e entre bolhas) e as suas
 *  conexões — sem pesar e sem bagunçar tipos diferentes. As bolhas
 *  vão aumentando cada vez mais com o uso: o nível de uma bolha é o
 *  tamanho dela em arquivos/peças, e bolha nova nasce quando um tipo/
 *  assunto novo entra. */
export type BolhaK = {
  portal: string; // mensagem | orientacao | pedido | arquivo | audio | camera | imagem | codigo | texto | meta | semente
  assunto: string;
  arquivos: string[];
  pecasUnicas: number;
  referencias: number;
  bytesOriginais: number;
  nivel: number; // cresce com o uso: 1 + arquivos + peças únicas
};

const PORTAL_POR_TIPO: Record<string, string> = {
  audio: "audio", video: "camera", imagem: "imagem", codigo: "codigo",
  texto: "texto", meta: "meta", semente: "semente",
  "pacote-ja-compactado": "arquivo", arquivo: "arquivo",
  mensagem: "mensagem", orientacao: "orientacao", pedido: "pedido",
  camera: "camera", foto: "camera",
};

export function portalDaEntrada(nome: string, tipo: string): { portal: string; assunto: string } {
  const portal = PORTAL_POR_TIPO[tipo] ?? "arquivo";
  const partes = nome.split("/").filter(Boolean);
  const assunto = partes.length > 1 ? partes[partes.length - 2] : portal;
  return { portal, assunto };
}

export function organizarBolhasK(mapa: MapaConexoesK): BolhaK[] {
  const bolhas = new Map<string, BolhaK & { pecasSet: Set<number> }>();
  for (const a of mapa.arquivos) {
    const { portal, assunto } = portalDaEntrada(a.nome, a.tipo);
    const chave = `${portal}/${assunto}`;
    let b = bolhas.get(chave);
    if (!b) {
      b = { portal, assunto, arquivos: [], pecasUnicas: 0, referencias: 0, bytesOriginais: 0, nivel: 1, pecasSet: new Set() };
      bolhas.set(chave, b);
    }
    b.arquivos.push(a.nome);
    b.bytesOriginais += a.bytes;
    b.referencias += a.pecas.length;
    for (const p of a.pecas) b.pecasSet.add(p);
  }
  return [...bolhas.values()]
    .map(({ pecasSet, ...b }) => ({
      ...b,
      pecasUnicas: pecasSet.size,
      nivel: 1 + b.arquivos.length + pecasSet.size,
    }))
    .sort((x, y) => y.nivel - x.nivel || x.portal.localeCompare(y.portal));
}

/** Crescimento das bolhas entre duas versões: bolha que recebeu coisa
 *  nova aumenta de nível; assunto novo faz nascer bolha nova. */
export function crescimentoBolhas(anterior: BolhaK[], nova: BolhaK[]): { cresceram: string[]; nasceram: string[] } {
  const antes = new Map(anterior.map((b) => [`${b.portal}/${b.assunto}`, b.nivel]));
  const cresceram: string[] = [], nasceram: string[] = [];
  for (const b of nova) {
    const chave = `${b.portal}/${b.assunto}`;
    const nivelAntes = antes.get(chave);
    if (nivelAntes === undefined) nasceram.push(chave);
    else if (b.nivel > nivelAntes) cresceram.push(chave);
  }
  return { cresceram, nasceram };
}

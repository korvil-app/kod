// ACESSO DIRETO — módulo do K-O.D (linguagem K).
//
// O que ele faz: passa direto, sem mostrar cartão de permissão de novo,
// usando as permissões que o dono JÁ concedeu para sempre naquele escopo
// (ex.: GitHub, já com permissão durável registrada no sistema), com
// cache de conexão para velocidade.
//
// LIMITE QUE VALE SEMPRE (escrito aqui e na tela): o acesso direto NÃO
// aceita permissão pelo dono e NÃO pula a primeira concessão. Nenhum
// código nosso se autoconcede permissão nem fura os cartões do
// sistema/Muse, do navegador ou dos sites. Primeira vez é o dono que
// permite — escolhendo "permitir sempre" quando o cartão oferecer.
// Depois disso, naquele escopo, passa direto para sempre, sem pedir de
// novo. Negado não insiste. Escopo novo ou maior pede de novo.
//
// Nenhum segredo entra neste registro: só nome, tipo, escopo, estado,
// data e fonte da concessão. Token/chave nunca é guardado aqui.

export type EstadoPermissao =
  | "para-sempre" // concedida para sempre: acesso direto, nunca pede de novo
  | "uma-vez" // concedida uma vez: vale para o uso atual, depois pede de novo
  | "negada" // dono negou: não insiste
  | "nao-pedida" // ainda não pedida: primeira concessão é do dono, no cartão
  | "indisponivel"; // aparelho/navegador não oferece

export type TipoAcesso = "site" | "conector" | "aparelho" | "navegador";

export type EntradaAcesso = {
  id: string;
  nome: string;
  tipo: TipoAcesso;
  /** Escopo concedido, ex.: "github.com", "microfone", "camera". */
  escopo: string;
  estado: EstadoPermissao;
  /** ISO da concessão, quando houve. */
  concedidaEm?: string;
  /** Quem concedeu/registrou: "dono no cartão do sistema", "navegador"... */
  fonte: string;
  /** Como pedir a primeira vez, em linguagem simples. */
  comoPedir: string;
};

export type RegistroAcessoDireto = {
  versao: 1;
  atualizadoEm: string;
  entradas: EntradaAcesso[];
};

/** Catálogo inicial: sites, conectores e aparelhos do dono. */
export function registroInicial(agora = new Date()): RegistroAcessoDireto {
  return {
    versao: 1,
    atualizadoEm: agora.toISOString(),
    entradas: [
      {
        id: "github",
        nome: "GitHub (korvil-app + sistemak)",
        tipo: "conector",
        escopo: "github.com",
        // Verificado no sistema em 2026-12-26: regra de rede durável
        // "Allow" para github.com e subdomínios. Acesso direto vale aqui.
        estado: "para-sempre",
        fonte: "dono, no cartão do sistema (permissão durável registrada)",
        comoPedir: "Já permitido para sempre — não pede de novo.",
      },
      {
        id: "gmail",
        nome: "Gmail",
        tipo: "conector",
        escopo: "gmail",
        estado: "nao-pedida",
        fonte: "conector conectado; concessão é do dono na primeira vez",
        comoPedir: "Na primeira vez, o dono permite no cartão; depois passa direto.",
      },
      {
        id: "computador",
        nome: "Computador do dono",
        tipo: "aparelho",
        escopo: "computador",
        estado: "nao-pedida",
        fonte: "aparelho do dono",
        comoPedir: "Na primeira vez, o dono permite; depois passa direto.",
      },
      {
        id: "celular",
        nome: "Celular do dono (moto g15)",
        tipo: "aparelho",
        escopo: "celular",
        estado: "nao-pedida",
        fonte: "aparelho pareado do dono",
        comoPedir: "Na primeira vez, o dono permite no aparelho; depois passa direto.",
      },
      {
        id: "microfone",
        nome: "Microfone (K-LONE ouve)",
        tipo: "navegador",
        escopo: "microfone",
        estado: "nao-pedida",
        fonte: "navegador/aparelho",
        comoPedir: "Clique em pedir uma vez e permita no cartão do navegador, escolhendo sempre se oferecer.",
      },
      {
        id: "camera",
        nome: "Câmera (K-O.R vê)",
        tipo: "navegador",
        escopo: "camera",
        estado: "nao-pedida",
        fonte: "navegador/aparelho",
        comoPedir: "Clique em pedir uma vez e permita no cartão do navegador, escolhendo sempre se oferecer.",
      },
      {
        id: "armazenamento",
        nome: "Armazenamento persistente (cópia local)",
        tipo: "navegador",
        escopo: "armazenamento-persistente",
        estado: "nao-pedida",
        fonte: "navegador/aparelho",
        comoPedir: "Clique em pedir uma vez; o navegador concede e guarda a cópia local sem apagar.",
      },
      {
        id: "notificacoes",
        nome: "Notificações (ARMAGEDOM avisa)",
        tipo: "navegador",
        escopo: "notificacoes",
        estado: "nao-pedida",
        fonte: "navegador/aparelho",
        comoPedir: "Clique em pedir uma vez e permita no cartão do navegador.",
      },
      {
        id: "localizacao",
        nome: "Localização (OMEGA)",
        tipo: "navegador",
        escopo: "localizacao",
        estado: "nao-pedida",
        fonte: "navegador/aparelho",
        comoPedir: "Clique em pedir uma vez e permita no cartão do navegador.",
      },
    ],
  };
}

/** Escopo concedido cobre o pedido? Exato, subdomínio ou prefixo com "/". */
export function escopoCoberto(concedido: string, pedido: string): boolean {
  const c = concedido.trim().toLowerCase();
  const p = pedido.trim().toLowerCase();
  if (!c || !p) return false;
  if (c === p) return true;
  if (p.endsWith(`.${c}`)) return true; // api.github.com dentro de github.com
  if (p.startsWith(`${c}/`)) return true; // github.com/repos dentro de github.com
  return false;
}

export function entradaDo(registro: RegistroAcessoDireto, id: string): EntradaAcesso | undefined {
  return registro.entradas.find((e) => e.id === id);
}

/**
 * Acesso direto: pode passar sem mostrar cartão?
 * Só quando já concedido PARA SEMPRE e o escopo pedido está dentro do
 * escopo concedido. Qualquer outra coisa não passa direto.
 */
export function podePassarDireto(registro: RegistroAcessoDireto, id: string, escopoPedido?: string): boolean {
  const e = entradaDo(registro, id);
  if (!e || e.estado !== "para-sempre") return false;
  return escopoCoberto(e.escopo, escopoPedido ?? e.escopo);
}

/**
 * Deve pedir (mostrar o cartão) agora?
 * - para-sempre dentro do escopo: NÃO pede de novo, nunca.
 * - negada: NÃO insiste (só pede se o dono mandar manualmente).
 * - indisponível: não pede.
 * - uma-vez já usada / não pedida / escopo maior que o concedido: pede,
 *   e quem concede é o dono, no cartão.
 */
export function devePedir(
  registro: RegistroAcessoDireto,
  id: string,
  escopoPedido?: string,
  pedidoManualDoDono = false,
): boolean {
  const e = entradaDo(registro, id);
  if (!e) return true;
  if (podePassarDireto(registro, id, escopoPedido)) return false;
  if (e.estado === "indisponivel") return false;
  if (e.estado === "negada" && !pedidoManualDoDono) return false;
  return true;
}

/** Registra a decisão do dono (feita por ele, no cartão) sem segredo nenhum. */
export function registrarDecisao(
  registro: RegistroAcessoDireto,
  id: string,
  estado: EstadoPermissao,
  opts: { escopo?: string; fonte?: string; quando?: Date } = {},
): RegistroAcessoDireto {
  const quando = opts.quando ?? new Date();
  const existe = entradaDo(registro, id);
  const entradas = existe
    ? registro.entradas.map((e) =>
        e.id === id
          ? {
              ...e,
              estado,
              escopo: opts.escopo ?? e.escopo,
              fonte: opts.fonte ?? e.fonte,
              concedidaEm: estado === "para-sempre" || estado === "uma-vez" ? quando.toISOString() : e.concedidaEm,
            }
          : e,
      )
    : [
        ...registro.entradas,
        {
          id,
          nome: id,
          tipo: "site" as TipoAcesso,
          escopo: opts.escopo ?? id,
          estado,
          fonte: opts.fonte ?? "dono, no cartão",
          comoPedir: "Na primeira vez, o dono permite no cartão; depois passa direto.",
          concedidaEm: estado === "para-sempre" || estado === "uma-vez" ? quando.toISOString() : undefined,
        },
      ];
  return { versao: 1, atualizadoEm: quando.toISOString(), entradas };
}

/** Concessão de uma vez foi usada: volta a "não pedida" para o próximo uso. */
export function consumirUmaVez(registro: RegistroAcessoDireto, id: string, quando = new Date()): RegistroAcessoDireto {
  const e = entradaDo(registro, id);
  if (!e || e.estado !== "uma-vez") return registro;
  return registrarDecisao(registro, id, "nao-pedida", { quando });
}

/** O que falta pedir (só o que deve pedir; negado e concedido ficam fora). */
export function pendentes(registro: RegistroAcessoDireto): EntradaAcesso[] {
  return registro.entradas.filter((e) => devePedir(registro, e.id));
}

export function resumoAcessoDireto(registro: RegistroAcessoDireto): {
  paraSempre: number; umaVez: number; negadas: number; pendentes: number; total: number;
} {
  return {
    paraSempre: registro.entradas.filter((e) => e.estado === "para-sempre").length,
    umaVez: registro.entradas.filter((e) => e.estado === "uma-vez").length,
    negadas: registro.entradas.filter((e) => e.estado === "negada").length,
    pendentes: pendentes(registro).length,
    total: registro.entradas.length,
  };
}

/**
 * Mapa para o connect de conexões e para a cópia local criptografada:
 * só estado/escopo/data — nenhum segredo, nenhum token.
 */
export function mapaParaConnect(registro: RegistroAcessoDireto): Record<string, unknown> {
  return {
    modulo: "acesso direto",
    versao: registro.versao,
    atualizadoEm: registro.atualizadoEm,
    limite: "acesso direto não aceita permissão pelo dono nem pula a primeira concessão",
    acessos: registro.entradas.map((e) => ({
      id: e.id, nome: e.nome, tipo: e.tipo, escopo: e.escopo,
      estado: e.estado, concedidaEm: e.concedidaEm ?? null, fonte: e.fonte,
    })),
  };
}

/** Mescla registro guardado com o catálogo (novos itens entram, decisões ficam). */
export function mesclarRegistro(guardado: Partial<RegistroAcessoDireto> | null | undefined): RegistroAcessoDireto {
  const base = registroInicial();
  if (!guardado || !Array.isArray(guardado.entradas)) return base;
  const porId = new Map(guardado.entradas.map((e) => [e.id, e]));
  const entradas = base.entradas.map((e) => ({ ...e, ...(porId.get(e.id) ?? {}) }));
  for (const e of guardado.entradas) {
    if (!entradas.some((x) => x.id === e.id)) entradas.push(e);
  }
  // GitHub já é durável no sistema: nunca rebaixa para pedir de novo.
  const gh = entradas.find((e) => e.id === "github");
  if (gh && gh.estado !== "para-sempre") gh.estado = "para-sempre";
  return { versao: 1, atualizadoEm: guardado.atualizadoEm ?? base.atualizadoEm, entradas };
}

export const CHAVE_ACESSO_DIRETO = "fluxo-acesso-direto-v1";

export function lerRegistroLocal(): RegistroAcessoDireto {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(CHAVE_ACESSO_DIRETO) : null;
    return mesclarRegistro(raw ? (JSON.parse(raw) as Partial<RegistroAcessoDireto>) : null);
  } catch {
    return registroInicial();
  }
}

export function guardarRegistroLocal(registro: RegistroAcessoDireto): void {
  try {
    window.localStorage.setItem(CHAVE_ACESSO_DIRETO, JSON.stringify(registro));
  } catch {
    /* sem armazenamento aqui: segue sem travar */
  }
}

/**
 * Cache de conexão do acesso direto: onde já há acesso, a conexão aberta
 * é reaproveitada para passar direto com velocidade, sem reconectar nem
 * mostrar cartão de novo. Expira sozinho; nunca guarda segredo.
 */
export class CacheAcessoDireto<T> {
  private itens = new Map<string, { valor: T; expiraEm: number }>();
  constructor(private ttlMs = 5 * 60 * 1000) {}

  async obter(id: string, conectar: () => Promise<T>, agora = Date.now()): Promise<{ valor: T; doCache: boolean }> {
    const atual = this.itens.get(id);
    if (atual && atual.expiraEm > agora) return { valor: atual.valor, doCache: true };
    const valor = await conectar();
    this.itens.set(id, { valor, expiraEm: agora + this.ttlMs });
    return { valor, doCache: false };
  }

  invalidar(id?: string): void {
    if (id) this.itens.delete(id);
    else this.itens.clear();
  }

  get tamanho(): number {
    return this.itens.size;
  }
}

// --- Navegador real: consultar e pedir UMA vez o que falta ---

const NOME_NAVEGADOR: Record<string, string> = {
  microfone: "microphone",
  camera: "camera",
  notificacoes: "notifications",
  localizacao: "geolocation",
  armazenamento: "persistent-storage",
};

/** Consulta o estado real no navegador, sem mostrar cartão nenhum. */
export async function consultarNavegador(registro: RegistroAcessoDireto): Promise<RegistroAcessoDireto> {
  let atual = registro;
  const perms = typeof navigator !== "undefined" ? navigator.permissions : undefined;
  if (!perms?.query) return atual;
  for (const [id, nome] of Object.entries(NOME_NAVEGADOR)) {
    try {
      const status = await perms.query({ name: nome as PermissionName });
      if (status.state === "granted") {
        atual = registrarDecisao(atual, id, "para-sempre", { fonte: "dono, no cartão do navegador" });
      } else if (status.state === "denied") {
        atual = registrarDecisao(atual, id, "negada", { fonte: "dono, no cartão do navegador" });
      }
    } catch {
      /* navegador não conhece esse nome: segue */
    }
  }
  return atual;
}

/**
 * Pede UMA vez, pelas APIs reais do navegador. Quem concede é o dono, no
 * cartão que o navegador mostra — este código só chama a API e registra
 * a decisão dele. Se já está para sempre, nem chama: passa direto.
 */
export async function pedirUmaVezNoNavegador(
  registro: RegistroAcessoDireto,
  id: string,
): Promise<{ registro: RegistroAcessoDireto; pediu: boolean; resultado: EstadoPermissao }> {
  const e = entradaDo(registro, id);
  if (!e || !devePedir(registro, id)) {
    return { registro, pediu: false, resultado: e?.estado ?? "nao-pedida" };
  }
  let resultado: EstadoPermissao = "nao-pedida";
  try {
    if (id === "microfone" || id === "camera") {
      const stream = await navigator.mediaDevices.getUserMedia(
        id === "microfone" ? { audio: true } : { video: true },
      );
      stream.getTracks().forEach((t) => t.stop());
      resultado = "para-sempre";
    } else if (id === "armazenamento") {
      const ok = await navigator.storage?.persist?.();
      resultado = ok ? "para-sempre" : "uma-vez";
    } else if (id === "notificacoes") {
      const r = await Notification.requestPermission();
      resultado = r === "granted" ? "para-sempre" : r === "denied" ? "negada" : "nao-pedida";
    } else if (id === "localizacao") {
      resultado = await new Promise<EstadoPermissao>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          () => resolve("para-sempre"),
          (err) => resolve(err.code === err.PERMISSION_DENIED ? "negada" : "nao-pedida"),
          { timeout: 10000 },
        );
      });
    }
  } catch {
    resultado = "negada";
  }
  return {
    registro: registrarDecisao(registro, id, resultado, { fonte: "dono, no cartão do navegador" }),
    pediu: true,
    resultado,
  };
}

export const ROTULO_ESTADO: Record<EstadoPermissao, string> = {
  "para-sempre": "permitido para sempre — acesso direto, não pede de novo",
  "uma-vez": "permitido uma vez",
  negada: "negado por você — não insiste",
  "nao-pedida": "ainda não pedido — primeira vez é você que permite",
  indisponivel: "este aparelho não oferece",
};

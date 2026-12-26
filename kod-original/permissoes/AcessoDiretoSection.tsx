import { useCallback, useEffect, useState } from "react";
import { KeyRound, ShieldCheck, Zap } from "lucide-react";
import {
  ROTULO_ESTADO, consultarNavegador, guardarRegistroLocal, lerRegistroLocal,
  pedirUmaVezNoNavegador, pendentes, podePassarDireto, resumoAcessoDireto,
  type RegistroAcessoDireto,
} from "./permissoes";

// ACESSO DIRETO (módulo do K-O.D): passa direto usando as permissões já
// concedidas para sempre, sem mostrar cartão de novo para o que já está
// permitido. Limite, escrito na tela: o acesso direto não aceita
// permissão pelo dono nem pula a primeira concessão — primeira vez é o
// dono que permite, depois passa direto para sempre naquele escopo.
export function AcessoDiretoSection({ onAviso }: { onAviso: (texto: string) => void }) {
  const [registro, setRegistro] = useState<RegistroAcessoDireto>(() => lerRegistroLocal());
  const [pedindo, setPedindo] = useState(false);

  useEffect(() => {
    void consultarNavegador(lerRegistroLocal()).then((atual) => {
      guardarRegistroLocal(atual);
      setRegistro(atual);
    });
  }, []);

  const pedirFaltantes = useCallback(async () => {
    setPedindo(true);
    try {
      let atual = await consultarNavegador(registro);
      const faltam = pendentes(atual).filter((e) => e.tipo === "navegador");
      if (faltam.length === 0) {
        guardarRegistroLocal(atual);
        setRegistro(atual);
        onAviso("Acesso direto: nada faltando pedir aqui — o que já está permitido passa direto, sem cartão de novo.");
        return;
      }
      for (const e of faltam) {
        const r = await pedirUmaVezNoNavegador(atual, e.id);
        atual = r.registro;
      }
      guardarRegistroLocal(atual);
      setRegistro(atual);
      const resumo = resumoAcessoDireto(atual);
      onAviso(
        `Acesso direto atualizado: ${resumo.paraSempre} permitido(s) para sempre passando direto, ` +
        `${resumo.pendentes} ainda pendente(s). Quem concedeu foi você, no cartão; daqui pra frente, ` +
        `no que já está permitido, não mostra cartão de novo.`,
      );
    } finally {
      setPedindo(false);
    }
  }, [registro, onAviso]);

  const resumo = resumoAcessoDireto(registro);

  return (
    <section aria-label="Acesso direto" className="mt-5 border border-[var(--line)] bg-[var(--panel)] p-4">
      <h2 className="flex items-center gap-2 text-base font-black tracking-wider">
        <KeyRound size={17} aria-hidden /> ACESSO DIRETO <span className="text-xs font-bold text-[var(--dim)]">módulo do K-O.D</span>
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
        Passa direto usando as permissões que você <strong className="text-[var(--ink)]">já concedeu para sempre</strong>,
        sem mostrar cartão de novo para o que já está permitido, com cache de conexão para velocidade.
        O GitHub já está permitido para sempre no sistema — esse já passa direto.
      </p>
      <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[var(--phos)]" aria-hidden />
        <span>
          Limite honesto: o acesso direto <strong>não aceita permissão por você nem pula a primeira concessão</strong>.
          Primeira vez é você que permite, no cartão, escolhendo “permitir sempre” quando ele oferecer.
          Depois disso, naquele escopo, passa direto para sempre. Se você negou, ele não insiste.
        </span>
      </p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {registro.entradas.map((e) => (
          <li key={e.id} className="flex flex-wrap items-baseline gap-x-2 border-b border-[var(--line)] pb-1.5">
            <strong>{e.nome}</strong>
            <span className="text-xs text-[var(--dim)]">{e.tipo} · escopo {e.escopo}</span>
            <span className={podePassarDireto(registro, e.id) ? "font-bold text-[var(--phos)]" : "text-[var(--dim)]"}>
              {podePassarDireto(registro, e.id) ? <Zap size={13} className="mr-1 inline" aria-hidden /> : null}
              {ROTULO_ESTADO[e.estado]}
            </span>
            {e.estado === "nao-pedida" ? <span className="w-full text-xs text-[var(--dim)]">{e.comoPedir}</span> : null}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={pedindo}
          onClick={() => void pedirFaltantes()}
          className="flex items-center gap-2 bg-[var(--phos)] px-4 py-2.5 text-sm font-black text-black transition hover:brightness-110 disabled:opacity-50"
        >
          <KeyRound size={15} aria-hidden />
          {pedindo ? "Pedindo uma vez…" : "Pedir uma vez só o que falta"}
        </button>
        <span className="text-xs text-[var(--dim)]">
          {resumo.paraSempre} para sempre · {resumo.pendentes} pendente(s) · {resumo.negadas} negado(s) sem insistir.
          O registro guarda só nome, escopo, estado e data — nenhum segredo.
        </span>
      </div>
    </section>
  );
}

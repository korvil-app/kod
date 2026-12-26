import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Binary,
  BookOpen,
  Brain,
  Code,
  Dumbbell,
  Flame,
  GitBranch,
  Loader2,
  Network,
  Plus,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { createClient, SdkRequestError } from "@app/sdk";
import { api, type BrainItem, type BrainRegion, type Cycle } from "./api";
import "./index.css";

const client = createClient(api);

const STAGES = [
  {
    id: "genesis",
    name: "GENESIS",
    role: "transforma sua escrita solta em prompt estruturado",
    icon: Sparkles,
    content: (c: Cycle) => c.genesisPrompt,
  },
  {
    id: "kod",
    name: "KOD",
    role: "recebe o prompt e cria o código de programação",
    icon: Code,
    content: (c: Cycle) => c.kodCode,
  },
  {
    id: "kbd",
    name: "KBD",
    role: "pega o código e monta as lógicas, decisão por decisão",
    icon: GitBranch,
    content: (c: Cycle) => c.kbdLogic,
  },
  {
    id: "ktp",
    name: "KTP",
    role: "treina o ALFA com a lógica até o padrão fixar",
    icon: Dumbbell,
    content: (c: Cycle) => c.ktpTraining,
  },
  {
    id: "alfa",
    name: "ALFA",
    role: "o cérebro: compacta em binário e guarda cada coisa no seu lugar — conhecimento, mentalidade ou inteligência",
    icon: Brain,
    content: (c: Cycle) => c.binaryCode,
  },
  {
    id: "retorno",
    name: "RETORNO ↺ GENESIS",
    role: "o aprendizado volta, o Genesis melhora o prompt antigo e o fluxo roda de novo",
    icon: RotateCcw,
    content: (c: Cycle) => c.feedbackPrompt,
  },
] as const;

// As três regiões do cérebro do ALFA: cada coisa é salva no lugar dela.
const REGIONS = [
  {
    id: "conhecimento",
    name: "CONHECIMENTO",
    desc: "fatos, conceitos e tudo que o ALFA aprende",
    icon: BookOpen,
    color: "var(--cyan)",
  },
  {
    id: "mentalidade",
    name: "MENTALIDADE",
    desc: "atitude, foco, disciplina e vontade de continuar",
    icon: Flame,
    color: "var(--amber)",
  },
  {
    id: "inteligencia",
    name: "INTELIGÊNCIA",
    desc: "lógica, estratégia e ligações entre as ideias",
    icon: Network,
    color: "var(--violet)",
  },
] as const;

function errText(e: unknown): string {
  if (e instanceof SdkRequestError) return e.message;
  return "Algo falhou no fluxo. Tente de novo.";
}

export default function App() {
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [stage, setStage] = useState(0);
  const [raw, setRaw] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [showFullBinary, setShowFullBinary] = useState(false);
  const [brainItems, setBrainItems] = useState<BrainItem[]>([]);
  const [drafts, setDrafts] = useState<Record<BrainRegion, string>>({
    conhecimento: "",
    mentalidade: "",
    inteligencia: "",
  });
  const [savingRegion, setSavingRegion] = useState<BrainRegion | null>(null);
  const [organizing, setOrganizing] = useState(false);
  const timer = useRef<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [list, items] = await Promise.all([
        client.listCycles(),
        client.listBrainItems(),
      ]);
      setCycles(list);
      setBrainItems(items);
      setSelectedId((prev) => prev ?? list[0]?.id ?? null);
      if (list.length) setStage(4);
    } catch (e) {
      setLoadError(errText(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [load]);

  const selected = useMemo(
    () => cycles.find((c) => c.id === selectedId) ?? cycles[0] ?? null,
    [cycles, selectedId],
  );
  const selectedBrainItems = useMemo(
    () => (selected ? brainItems.filter((item) => item.cycleId === selected.id) : []),
    [brainItems, selected],
  );
  const totalBits = useMemo(
    () => cycles.reduce((sum, c) => sum + c.binaryCode.replace(/ /g, "").length, 0),
    [cycles],
  );
  const maxGen = useMemo(
    () => cycles.reduce((m, c) => Math.max(m, c.generation), 0),
    [cycles],
  );

  const runFlowAnimation = useCallback(() => {
    if (timer.current) window.clearInterval(timer.current);
    let step = 0;
    setStage(0);
    timer.current = window.setInterval(() => {
      step += 1;
      if (step >= STAGES.length) {
        if (timer.current) window.clearInterval(timer.current);
        timer.current = null;
        return;
      }
      setStage(step);
    }, 750);
  }, []);

  const evolve = useCallback(
    async (text: string, parentId?: number) => {
      setBusy(true);
      setNotice(null);
      try {
        const cycle = await client.evolve(
          parentId != null ? { raw: text, parentId } : { raw: text },
        );
        setCycles((prev) => [cycle, ...prev]);
        try {
          setBrainItems(await client.listBrainItems());
        } catch {
          // O ciclo já foi salvo; as regiões recarregam na próxima abertura.
        }
        setSelectedId(cycle.id);
        setShowFullBinary(false);
        setNotice(
          `Geração ${cycle.generation} salva na memória do ALFA · coerência ${cycle.coherence}% · compactado ${cycle.compression}×`,
        );
        runFlowAnimation();
        return true;
      } catch (e) {
        setNotice(errText(e));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [runFlowAnimation],
  );

  const submitRaw = async () => {
    if (!raw.trim()) {
      setNotice("Escreva alguma coisa no Genesis primeiro — qualquer ideia serve.");
      return;
    }
    if (await evolve(raw.trim())) setRaw("");
  };

  const addToRegion = async (region: BrainRegion) => {
    const content = drafts[region].trim();
    const regionName = REGIONS.find((r) => r.id === region)?.name ?? region;
    if (!content) {
      setNotice(`Escreva alguma coisa para guardar em ${regionName} primeiro.`);
      return;
    }
    setSavingRegion(region);
    setNotice(null);
    try {
      const item = await client.addBrainItem({ region, content });
      setBrainItems((prev) => [item, ...prev]);
      setDrafts((prev) => ({ ...prev, [region]: "" }));
      setNotice(`Salvo em ${regionName}, dentro do cérebro do ALFA, já em binário.`);
    } catch (e) {
      setNotice(errText(e));
    } finally {
      setSavingRegion(null);
    }
  };

  const hasUnorganized = cycles.some(
    (c) => !brainItems.some((item) => item.cycleId === c.id),
  );

  const organizeBrain = async () => {
    setOrganizing(true);
    setNotice(null);
    try {
      setBrainItems(await client.organizeBrain());
      setNotice("Memórias antigas separadas: cada coisa foi pro seu lugar no cérebro.");
    } catch (e) {
      setNotice(errText(e));
    } finally {
      setOrganizing(false);
    }
  };

  const stageDef = STAGES[stage];
  const StageIcon = stageDef.icon;
  const fullContent = selected ? stageDef.content(selected) : "";
  const isBinary = stageDef.id === "alfa";
  const shownContent =
    isBinary && !showFullBinary && fullContent.length > 620
      ? fullContent.slice(0, 620) + " …"
      : fullContent;

  return (
    <div
      data-safe-area-inset-root
      className="binary-bg min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)]"
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}
    >
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[var(--line)] pb-4">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[var(--phos)]">
            <Binary size={16} aria-hidden /> CÉREBRO IA · BINÁRIO
          </p>
          <p className="text-xs text-[var(--dim)]">
            {cycles.length} {cycles.length === 1 ? "memória" : "memórias"} ·{" "}
            {brainItems.length} coisas no cérebro ·{" "}
            {totalBits.toLocaleString("pt-BR")} bits salvos · geração máxima {maxGen || "—"}
          </p>
        </header>

        <h1 className="mt-6 text-[clamp(1.9rem,6vw,3.4rem)] font-black leading-none tracking-tight">
          Evolução em ciclo<span className="caret text-[var(--phos)]">_</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
          Escreva qualquer coisa no Genesis. O fluxo transforma em prompt, cria código,
          monta a lógica, treina o ALFA e compacta em binário. Dentro do cérebro, cada
          coisa é guardada no seu lugar: conhecimento, mentalidade ou inteligência — e o
          aprendizado volta melhorado para rodar de novo.
        </p>

        {notice && (
          <p
            role="status"
            className="mt-4 border border-[var(--phos-dim)] bg-[var(--panel-2)] px-4 py-3 text-sm text-[var(--phos)] [overflow-wrap:anywhere]"
          >
            {notice}
          </p>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          {/* Entrada + fluxo */}
          <section aria-label="Genesis e fluxo" className="min-w-0">
            <div className="border border-[var(--line)] bg-[var(--panel)] p-4">
              <label
                htmlFor="genesis-input"
                className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[var(--phos)]"
              >
                <Sparkles size={15} aria-hidden /> GENESIS — ESCREVA AQUI
              </label>
              <textarea
                id="genesis-input"
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                maxLength={2000}
                rows={5}
                placeholder="Ex.: quero um robô que aprende com os erros dele e fica mais esperto a cada dia…"
                className="mt-3 w-full resize-y border border-[var(--line)] bg-[var(--bg)] p-3 text-sm leading-relaxed text-[var(--ink)] outline-none placeholder:text-[var(--faint)] focus:border-[var(--phos)]"
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs text-[var(--faint)]">{raw.length}/2000</span>
                <button
                  type="button"
                  onClick={() => void submitRaw()}
                  disabled={busy}
                  className="flex items-center gap-2 bg-[var(--phos)] px-4 py-2.5 text-sm font-black text-black transition hover:brightness-110 disabled:opacity-50"
                >
                  {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
                  Enviar pelo fluxo
                </button>
              </div>
            </div>

            <ol className="relative mt-6 space-y-1" aria-label="Etapas do fluxo">
              <span
                aria-hidden
                className="absolute bottom-6 left-[27px] top-6 w-px bg-[var(--line)]"
              />
              {STAGES.map((s, i) => {
                const Icon = s.icon;
                const active = i === stage;
                const isAlfa = s.id === "alfa";
                return (
                  <li key={s.id} className="relative">
                    <button
                      type="button"
                      onClick={() => setStage(i)}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-3 px-2 py-2 text-left transition ${
                        active ? "bg-[var(--panel-2)]" : "hover:bg-[var(--panel)]"
                      }`}
                    >
                      <span
                        className={`z-10 flex shrink-0 items-center justify-center rounded-full border ${
                          isAlfa ? "alfa-core h-14 w-14" : "h-11 w-11"
                        } ${
                          active
                            ? "border-[var(--phos)] bg-[var(--phos)] text-black"
                            : "border-[var(--line)] bg-[var(--bg)] text-[var(--phos)]"
                        }`}
                      >
                        <Icon size={isAlfa ? 26 : 19} aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block font-black tracking-wider ${
                            isAlfa ? "text-lg" : "text-sm"
                          } ${active ? "text-[var(--phos)]" : ""}`}
                        >
                          {s.name}
                        </span>
                        <span className="block text-xs leading-snug text-[var(--dim)]">
                          {s.role}
                        </span>
                      </span>
                      <span className="ml-auto shrink-0 text-xs text-[var(--faint)]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Visualizador da etapa */}
          <section
            id="etapa-viewer"
            aria-label={`Etapa ${stageDef.name}`}
            className="flex min-w-0 flex-col border border-[var(--line)] bg-[var(--panel)]"
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--line)] px-5 py-4">
              <StageIcon size={22} className="text-[var(--phos)]" aria-hidden />
              <h2 className="text-xl font-black tracking-wider">{stageDef.name}</h2>
              {selected && (
                <span className="text-xs text-[var(--dim)]">
                  memória #{selected.id} · geração {selected.generation}
                  {selected.parentId != null && ` · evoluiu da #${selected.parentId}`}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1 px-5 py-5">
              {loading ? (
                <p className="flex items-center gap-2 text-sm text-[var(--dim)]">
                  <Loader2 size={16} className="animate-spin" /> Acordando o ALFA…
                </p>
              ) : loadError ? (
                <div>
                  <p className="text-sm text-[var(--danger)] [overflow-wrap:anywhere]">
                    {loadError}
                  </p>
                  <button
                    type="button"
                    onClick={() => void load()}
                    className="mt-3 border border-[var(--phos)] px-4 py-2 text-sm font-bold text-[var(--phos)] hover:bg-[var(--panel-2)]"
                  >
                    Tentar de novo
                  </button>
                </div>
              ) : !selected ? (
                <div>
                  <p className="text-sm leading-relaxed text-[var(--dim)]">
                    <span className="font-bold text-[var(--ink)]">{stageDef.name}</span>{" "}
                    {stageDef.role}.
                  </p>
                  <p className="mt-4 break-all text-sm leading-loose text-[var(--faint)]">
                    00000000 00000000 00000000 00000000 — memória vazia, esperando a
                    primeira ideia.
                  </p>
                </div>
              ) : (
                <>
                  {stage === 0 && (
                    <p className="mb-4 border-l-2 border-[var(--phos)] pl-3 text-sm italic leading-relaxed text-[var(--dim)] [overflow-wrap:anywhere]">
                      “{selected.rawInput}”
                    </p>
                  )}
                  <pre
                    className={`whitespace-pre-wrap text-[13px] leading-relaxed text-[var(--ink)] ${
                      isBinary
                        ? "break-all tracking-wider text-[var(--phos)]"
                        : "[overflow-wrap:anywhere]"
                    }`}
                  >
                    {shownContent}
                  </pre>
                  {isBinary && fullContent.length > 620 && (
                    <button
                      type="button"
                      onClick={() => setShowFullBinary((v) => !v)}
                      className="mt-3 text-sm font-bold text-[var(--phos)] underline underline-offset-4"
                    >
                      {showFullBinary ? "Mostrar menos" : "Mostrar binário inteiro"}
                    </button>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {selected.keywords.map((k) => (
                      <span
                        key={k}
                        className="border border-[var(--line)] bg-[var(--bg)] px-2 py-1 text-xs text-[var(--dim)]"
                      >
                        {k}
                      </span>
                    ))}
                    <span className="border border-[var(--phos-dim)] px-2 py-1 text-xs font-bold text-[var(--phos)]">
                      coerência {selected.coherence}%
                    </span>
                    <span className="border border-[var(--phos-dim)] px-2 py-1 text-xs font-bold text-[var(--phos)]">
                      compactado {selected.compression}×
                    </span>
                  </div>
                  {isBinary && (
                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      {REGIONS.map((region) => {
                        const RegionIcon = region.icon;
                        const items = selectedBrainItems.filter(
                          (item) => item.region === region.id,
                        );
                        return (
                          <div
                            key={region.id}
                            className="min-w-0 border border-[var(--line)] bg-[var(--bg)] p-3"
                            style={{ borderTop: `3px solid ${region.color}` }}
                          >
                            <p
                              className="flex items-center gap-1.5 text-xs font-black tracking-wider"
                              style={{ color: region.color }}
                            >
                              <RegionIcon size={14} aria-hidden /> {region.name}
                            </p>
                            {items.length === 0 ? (
                              <p className="mt-2 text-xs text-[var(--faint)]">
                                Nada guardado aqui neste ciclo.
                              </p>
                            ) : (
                              <ul className="mt-2 space-y-1.5">
                                {items.map((item) => (
                                  <li
                                    key={item.id}
                                    className="text-xs leading-snug text-[var(--dim)] [overflow-wrap:anywhere]"
                                  >
                                    {item.content}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            {selected && !loading && (
              <div className="border-t border-[var(--line)] px-5 py-4">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void evolve(selected.feedbackPrompt, selected.id)}
                  className="flex w-full items-center justify-center gap-2 border border-[var(--phos)] px-4 py-3 text-sm font-black text-[var(--phos)] transition hover:bg-[var(--phos)] hover:text-black disabled:opacity-50 sm:w-auto"
                >
                  {busy ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <RotateCcw size={16} />
                  )}
                  Enviar aprendizado ao Genesis e evoluir de novo
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Cérebro do ALFA: conhecimento, mentalidade e inteligência */}
        <section aria-label="Cérebro do ALFA" className="mt-10">
          <h2 className="flex items-center gap-2 text-lg font-black tracking-wider">
            <Brain size={20} className="text-[var(--phos)]" aria-hidden /> CÉREBRO DO ALFA
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--dim)]">
            Cada coisa que passa pelo fluxo é separada e salva no lugar dela. Você também
            pode guardar direto em cada região.
          </p>
          {hasUnorganized && !loading && (
            <button
              type="button"
              disabled={organizing}
              onClick={() => void organizeBrain()}
              className="mt-3 flex items-center gap-2 border border-[var(--phos)] px-4 py-2.5 text-sm font-black text-[var(--phos)] transition hover:bg-[var(--phos)] hover:text-black disabled:opacity-50"
            >
              {organizing ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Brain size={16} />
              )}
              Separar memórias antigas nas 3 regiões
            </button>
          )}
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {REGIONS.map((region) => {
              const RegionIcon = region.icon;
              const items = brainItems.filter((item) => item.region === region.id);
              const bits = items.reduce(
                (sum, item) => sum + item.binaryCode.replace(/ /g, "").length,
                0,
              );
              return (
                <div
                  key={region.id}
                  className="flex min-w-0 flex-col border border-[var(--line)] bg-[var(--panel)]"
                  style={{ borderTop: `4px solid ${region.color}` }}
                >
                  <div className="border-b border-[var(--line)] px-4 py-3">
                    <h3
                      className="flex items-center gap-2 font-black tracking-wider"
                      style={{ color: region.color }}
                    >
                      <RegionIcon size={18} aria-hidden /> {region.name}
                    </h3>
                    <p className="mt-1 text-xs leading-snug text-[var(--dim)]">
                      {region.desc}
                    </p>
                    <p className="mt-1 text-xs text-[var(--faint)]">
                      {items.length} {items.length === 1 ? "coisa guardada" : "coisas guardadas"} ·{" "}
                      {bits.toLocaleString("pt-BR")} bits
                    </p>
                  </div>
                  <div className="max-h-80 flex-1 space-y-2 overflow-y-auto px-4 py-3">
                    {loading ? (
                      <p className="text-xs text-[var(--dim)]">Abrindo o cérebro…</p>
                    ) : items.length === 0 ? (
                      <p className="text-xs text-[var(--faint)]">
                        Nada guardado aqui ainda.
                      </p>
                    ) : (
                      items.map((item) => {
                        const body = (
                          <>
                            <span className="block text-sm leading-snug [overflow-wrap:anywhere]">
                              {item.content}
                            </span>
                            <span className="mt-1.5 block break-all text-[11px] leading-relaxed text-[var(--faint)]">
                              {item.binaryCode.slice(0, 72)}…
                            </span>
                            <span className="mt-1 block text-[11px] text-[var(--dim)]">
                              {item.cycleId != null
                                ? `veio da memória #${item.cycleId}`
                                : "guardado direto aqui"}{" "}
                              · {new Date(item.createdAt).toLocaleDateString("pt-BR")}
                            </span>
                          </>
                        );
                        return item.cycleId != null ? (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSelectedId(item.cycleId);
                              setStage(4);
                              setShowFullBinary(false);
                              document
                                .getElementById("etapa-viewer")
                                ?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="block w-full border border-[var(--line)] bg-[var(--bg)] p-3 text-left transition hover:border-[var(--faint)]"
                          >
                            {body}
                          </button>
                        ) : (
                          <div
                            key={item.id}
                            className="border border-[var(--line)] bg-[var(--bg)] p-3"
                          >
                            {body}
                          </div>
                        );
                      })
                    )}
                  </div>
                  <div className="flex gap-2 border-t border-[var(--line)] px-4 py-3">
                    <input
                      type="text"
                      value={drafts[region.id]}
                      maxLength={500}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [region.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void addToRegion(region.id);
                      }}
                      placeholder={`Adicionar ${region.name.toLowerCase()}…`}
                      aria-label={`Adicionar em ${region.name}`}
                      className="min-w-0 flex-1 border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
                    />
                    <button
                      type="button"
                      disabled={savingRegion === region.id}
                      onClick={() => void addToRegion(region.id)}
                      className="flex shrink-0 items-center gap-1 px-3 py-2 text-sm font-black text-black transition hover:brightness-110 disabled:opacity-50"
                      style={{ backgroundColor: region.color }}
                    >
                      {savingRegion === region.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Plus size={15} />
                      )}
                      Salvar aqui
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Arquivo de memória */}
        <section aria-label="Memória do ALFA" className="mt-10">
          <h2 className="flex items-center gap-2 text-lg font-black tracking-wider">
            <Brain size={20} className="text-[var(--phos)]" aria-hidden /> MEMÓRIA DO ALFA
          </h2>
          {!loading && cycles.length === 0 && !loadError && (
            <p className="mt-3 text-sm text-[var(--dim)]">
              Nenhuma memória salva ainda — a primeira evolução aparece aqui em binário.
            </p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cycles.map((c) => {
              const active = selected?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(c.id);
                    setStage(4);
                    setShowFullBinary(false);
                  }}
                  aria-pressed={active}
                  className={`min-w-0 border p-4 text-left transition ${
                    active
                      ? "border-[var(--phos)] bg-[var(--panel-2)]"
                      : "border-[var(--line)] bg-[var(--panel)] hover:border-[var(--faint)]"
                  }`}
                >
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-black text-[var(--phos)]">
                      #{c.id} · G{c.generation}
                    </span>
                    <span className="text-xs text-[var(--faint)]">
                      {new Date(c.createdAt).toLocaleDateString("pt-BR")}
                    </span>
                  </span>
                  <span className="mt-2 block text-sm leading-snug [overflow-wrap:anywhere]">
                    {c.keywords.slice(0, 4).join(" · ") || "ideia"}
                  </span>
                  <span className="mt-2 block break-all text-[11px] leading-relaxed text-[var(--faint)]">
                    {c.binaryCode.slice(0, 96)}…
                  </span>
                  <span className="mt-2 block text-xs text-[var(--dim)]">
                    coerência {c.coherence}% · {c.compression}× menor
                    {c.parentId != null && ` · veio da #${c.parentId}`}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

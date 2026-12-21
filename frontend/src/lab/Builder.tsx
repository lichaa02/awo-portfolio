import { useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  FolderOpen,
  FileText,
  RotateCcw,
  X,
  Network,
  Workflow,
  SlidersHorizontal,
  Play,
  Sparkles,
  ShieldCheck,
  Layers,
  FileCheck2,
  Users,
} from "lucide-react";
import { model, initial, update } from "./model";
import { disclaimer } from "./plan";
import { Team, Tools, Project, Skill } from "./Settings";
import WorkspaceMap from "./WorkspaceMap";
import Explorer from "./Explorer";
import Simulation from "./Simulation.tsx";
import Proposal from "./Proposal";
import { emptyRun, startRun, local, outcome, fixtures } from "./simulation.ts";
import type { Lang, Task, Config } from "./types";
type View = "map" | "explorer" | "result";
type Props = { initialLang: Lang; example: boolean; close: () => void };
export default function Builder({ initialLang, example, close }: Props) {
  const [lang, language] = useState(initialLang),
    [c, configure] = useState(() => initial("campaign", example));
  const [chosen, setChosen] = useState(example),
    [step, setStep] = useState(example ? 3 : 0),
    [view, viewAs] = useState<View>("map");
  const [plan, openPlan] = useState(false),
    [canvas, showCanvas] = useState(example);
  const [run, setRun] = useState(emptyRun),
    [stale, mark] = useState(false);
  const reset = useRef<HTMLDialogElement>(null),
    workspace = useRef<HTMLDivElement>(null),
    form = useRef<HTMLDivElement>(null),
    proposal = useRef<HTMLDivElement>(null);
  const base = model(c, lang),
    ready = run.phase === "ready",
    running = run.phase === "running";
  const m =
    c.task === "requests" && ready && run.decision.kind === "assign"
      ? { ...base, approver: fixtures(base, run).signer }
      : base;
  const t = local(lang);
  const steps =
    lang === "es"
      ? ["Tu equipo", "Tus herramientas", "Tu proyecto", "Probá una skill"]
      : ["Your team", "Your tools", "Your project", "Try a skill"];
  const tabs = [
    { id: "map", title: t("Mapa", "Map"), Icon: Network },
    {
      id: "explorer",
      title: t("Dentro del proyecto", "Inside the project"),
      Icon: FolderOpen,
    },
    { id: "result", title: t("Resultado", "Results"), Icon: FileCheck2 },
  ] as const;
  const Panel = [Team, Tools, Project, Skill][step];
  function patch(x: Partial<Config>) {
    const next = update(c, x);
    if (JSON.stringify(next) === JSON.stringify(c)) return;
    configure(next);
    if (c.task !== next.task) mark(false);
    if (
      (ready || running) &&
      (!x.tools ||
        JSON.stringify(model(next, lang).active) !== JSON.stringify(m.active))
    ) {
      mark(c.task === next.task);
      setRun(emptyRun());
      if (view === "result") viewAs("map");
    }
  }
  function choose(task: Task) {
    setChosen(true);
    patch({ task });
  }
  function go(index: number) {
    openPlan(false);
    setStep(index);
    showCanvas(false);
    viewAs(index === 3 && ready ? "result" : "map");
  }
  function show(v: View) {
    viewAs(v);
    showCanvas(true);
  }
  function start() {
    mark(false);
    setRun(startRun());
    show("map");
  }
  function restart() {
    configure(initial());
    setChosen(false);
    setRun(emptyRun());
    mark(false);
    go(0);
    reset.current?.close();
  }
  function open() {
    openPlan(true);
  }
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(
      () => {
        setRun((r) => ({ ...r, phase: "ready" }));
        show("result");
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1240,
    );
    return () => clearTimeout(timer);
  }, [running]);
  useEffect(() => {
    const el = plan
      ? proposal.current
      : canvas
        ? workspace.current
        : form.current;
    if (el) {
      el.scrollTop = 0;
      el.focus({ preventScroll: true });
    }
  }, [step, view, plan, canvas, run.handover]);
  const tip = disclaimer(lang);
  const child = {
    m,
    patch,
    chosen,
    choose,
    step,
    explore: () => show("explorer"),
    stale,
    assigned: ready && run.decision.kind === "assign",
  };
  return (
    <div className="ws" lang={lang} data-canvas={canvas}>
      <div className="ws-header">
        <div className="ws-brand">
          <img
            alt=""
            width={30}
            height={30}
            src={import.meta.env.BASE_URL + "li.svg"}
          />
          <span>AI Workspace Builder</span>
        </div>
        <div className="ws-steps" role="group" aria-label={t("Pasos", "Steps")}>
          {steps.map((s, i) => (
            <button
              title={s}
              aria-current={!plan && i === step ? "step" : undefined}
              key={i}
              onClick={() => go(i)}
              disabled={(!chosen && i > 0) || running}
            >
              <span>{"0" + (i + 1)}</span>
              <b>{s}</b>
            </button>
          ))}
        </div>
        <div className="ws-actions">
          <button
            aria-label={t(
              "ES / EN · Switch to English",
              "EN / ES · Cambiar a español",
            )}
            onClick={() => language(lang === "es" ? "en" : "es")}
          >
            <span className="ws-lang">
              {lang.toUpperCase()} / <b>{t("EN", "ES")}</b>
            </span>
          </button>
          <button
            title={t("Reiniciar", "Reset")}
            aria-label={t("Reiniciar", "Reset")}
            onClick={() => reset.current?.showModal()}
          >
            <RotateCcw size={17} />
          </button>
          <button
            title={t("Cerrar", "Close")}
            aria-label={t("Cerrar", "Close")}
            onClick={close}
          >
            <X size={21} />
          </button>
        </div>
      </div>
      {plan ? (
        <div className="ws-scroll" ref={proposal} tabIndex={-1}>
          <Proposal m={m} run={run} edit={() => go(step)} />
        </div>
      ) : (
        <div className="ws-body">
          <div className="ws-board">
            <div className="ws-toolbar">
              <div className="ws-tabs">
                {tabs
                  .filter((tab) => tab.id !== "result" || ready)
                  .map(({ id, title, Icon }) => (
                    <button
                      key={id}
                      aria-pressed={view === id}
                      disabled={!chosen || running}
                      onClick={() => show(id)}
                    >
                      <Icon size={16} />
                      {title}
                    </button>
                  ))}
              </div>
              <button
                className="ws-summary"
                aria-label={t("Ver propuesta", "View plan")}
                disabled={!chosen || running}
                onClick={open}
              >
                <FileText size={16} />
                {t("Ver propuesta", "View plan")}
                <ArrowRight size={14} />
              </button>
            </div>
            <div
              className="ws-stage"
              ref={workspace}
              tabIndex={-1}
              role="region"
              aria-label={tabs.find((v) => v.id === view)?.title}
            >
              {!chosen ? (
                <div className="ws-welcome">
                  <div className="ws-orbit">
                    <Layers size={42} />
                    <i>
                      <FileText />
                    </i>
                    <i>
                      <Sparkles />
                    </i>
                    <i>
                      <Users />
                    </i>
                  </div>
                  <h2>
                    {t(
                      "¿Qué pasa cuando mañana hace la tarea otra persona?",
                      "What happens when someone else takes over tomorrow?",
                    )}
                  </h2>
                  <p>
                    {t(
                      "Diseño entornos de trabajo con IA para que los equipos compartan información, conviertan tareas frecuentes en procesos reutilizables y mantengan el control sobre las decisiones importantes.",
                      "I design AI workspaces that help teams share information, turn recurring tasks into repeatable workflows and stay in control of key decisions.",
                    )}
                  </p>
                </div>
              ) : (
                <>
                  {view === "map" && (
                    <WorkspaceMap
                      m={m}
                      assigned={ready && run.decision.kind === "assign"}
                      running={running}
                      summary={
                        run.decision.kind === "confirm"
                          ? outcome(m, run) +
                            " · " +
                            fixtures(m, run).offers[2].date
                          : outcome(m, run)
                      }
                      onExplore={() => show("explorer")}
                    />
                  )}
                  <div hidden={view !== "explorer"}>
                    <Explorer
                      key={c.task}
                      m={m}
                      run={run}
                      onTry={() => go(3)}
                    />
                  </div>
                  {view === "result" && ready && (
                    <Simulation m={m} run={run} setRun={setRun} onPlan={open} />
                  )}
                </>
              )}
            </div>
          </div>
          <div className="ws-settings">
            <div
              className="ws-form"
              ref={form}
              tabIndex={-1}
              role="region"
              aria-label={steps[step]}
            >
              <div className="ws-kicker">
                <span>0{step + 1} / 04</span>
                {steps[step]}
              </div>
              {example && c.size === "12" && (
                <div className="ws-sample">
                  {t(
                    "Empresa ficticia · 12 personas",
                    "Fictional company · 12 people",
                  )}
                </div>
              )}
              <Panel {...child} />
            </div>
            <div className="ws-controls">
              {step > 0 && (
                <button
                  className="btn"
                  disabled={running}
                  aria-label={t("Paso anterior", "Previous step")}
                  onClick={() => go(step - 1)}
                >
                  <ArrowLeft size={17} />
                </button>
              )}
              <button
                disabled={!chosen || running || (step === 3 && m.missing)}
                className="btn primary"
                onClick={step === 3 ? start : () => go(step + 1)}
              >
                {step === 3 ? (
                  <>
                    <Play size={16} />
                    {running
                      ? t("Procesando…", "Processing…")
                      : ready
                        ? t("Volver a simular", "Run again")
                        : t("Simular tarea", "Run simulation")}
                  </>
                ) : (
                  <>
                    {t("Continuar", "Continue")}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="ws-mobile">
            <button disabled={running} onClick={() => showCanvas(!canvas)}>
              {canvas ? (
                <>
                  <SlidersHorizontal size={16} />
                  {t("Configurar", "Configure")}
                </>
              ) : (
                <>
                  <Workflow size={16} />
                  {t("Ver entorno", "View workspace")}
                </>
              )}
            </button>
            {canvas &&
            step === 3 &&
            !m.missing &&
            view !== "result" &&
            !ready ? (
              <button disabled={running} onClick={start}>
                <Play size={15} />
                {t("Simular tarea", "Run simulation")}
              </button>
            ) : (
              <button disabled={!chosen || running} onClick={open}>
                <FileText size={15} />
                {t("Ver propuesta", "View plan")}
              </button>
            )}
          </div>
        </div>
      )}
      <div className="ws-notice">
        <ShieldCheck size={15} />
        {tip}
      </div>
      <dialog
        ref={reset}
        className="ws-reset"
        aria-labelledby={example ? "example-reset" : "custom-reset"}
      >
        <h3 id={example ? "example-reset" : "custom-reset"}>
          {t("¿Reiniciar el entorno?", "Reset workspace?")}
        </h3>
        <p>
          {t(
            "Se borrarán las decisiones de este recorrido.",
            "This will clear your choices for this workspace.",
          )}
        </p>
        <div className="actions">
          <button className="btn" onClick={() => reset.current?.close()}>
            {t("Cancelar", "Cancel")}
          </button>
          <button className="btn primary" onClick={restart}>
            {t("Reiniciar", "Reset")}
          </button>
        </div>
      </dialog>
    </div>
  );
}

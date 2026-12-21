import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Inbox,
  Mail,
  Repeat2,
  ScrollText,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import type { Model } from "./types.ts";
import {
  approve,
  canApprove,
  decide,
  expiry,
  fixtures,
  local,
  type Decision,
  type Run,
} from "./simulation.ts";
import "./simulation.css";

type Props = {
  m: Model;
  run: Run;
  setRun: (r: Run) => void;
  onPlan: () => void;
};
type Snapshot = ReturnType<typeof fixtures>;
type State = { m: Model; f: Snapshot; run: Run };

// Original miniature product art for the two social drafts.
function Studio({ table, light }: { table: boolean; light: boolean }) {
  return (
    <svg
      viewBox="0 0 220 98"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="sim-studio"
    >
      <rect width="220" height="98" fill={table ? "#ddd6f2" : "#f6e2c8"} />
      <path
        d="M98 79V51a37 37 0 0 1 74 0v28"
        fill={table ? "#bfaee2" : "#eec49b"}
      />
      <path d="M0 78h220v20H0Z" fill={table ? "#c5b2e6" : "#edc598"} />
      <path d="M0 9L150 98H0Z" fill="white" opacity=".26" />
      <ellipse
        cx="108"
        cy="83"
        rx="50"
        ry="5"
        fill={table ? "#644887" : "#743d19"}
        opacity=".21"
      />
      {table ? (
        <g>
          <path d="M73 51h6l-3 30h-5zm60 0h6l3 30h-5z" fill="#633f4a" />
          <path d="M84 56h5l3 30h-5zm37 0h5l-3 30h-5z" fill="#885846" />
          <ellipse cx="106" cy="52" rx="50" ry="11" fill="#784352" />
          <ellipse cx="106" cy="48" rx="50" ry="11" fill="#ae7055" />
          <ellipse cx="106" cy="46" rx="50" ry="11" fill="#dea17c" />
          <path d="M83 33h14q4 15-7 15t-7-15" fill="#fff6e1" />
          <path
            d="M90 33q-14-5-9-14 11 3 9 14m2-3q-3-14 9-16 0 12-9 16"
            fill="#636841"
          />
          {light && (
            <g className="sim-lamp">
              <circle cx="125" cy="28" r="29" fill="#fffac8" opacity=".29" />
              <path d="M122 26h6l2 20h-10Z" fill="#fef5b8" />
              <path d="M109 29a16 14 0 0 1 32 0Z" fill="#fffcf1" />
              <ellipse cx="125" cy="29" rx="16" ry="3" fill="#ede193" />
            </g>
          )}
        </g>
      ) : (
        <g>
          <path d="M81 36h4l5 45h-5zm49 0h4l-4 45h-5z" fill="#63382c" />
          <path d="M81 55h6l-5 31h-5zm51 0h5l5 31h-5z" fill="#89513c" />
          <rect x="73" y="17" width="68" height="25" rx="11" fill="#683321" />
          <rect x="74" y="15" width="68" height="25" rx="11" fill="#a05131" />
          <path
            d="M79 22q26-7 56-1"
            fill="none"
            stroke="#ba6a47"
            strokeWidth="2"
          />
          <rect x="72" y="49" width="72" height="12" rx="6" fill="#8e3926" />
          <rect x="72" y="46" width="72" height="10" rx="5" fill="#c7714e" />
        </g>
      )}
    </svg>
  );
}

function Deliverables({ m, f, run }: State) {
  const t = local(m.lang);
  if (m.c.task === "campaign")
    return (
      <div className="sim-posts" key={f.version}>
        {f.drafts.map(({ title, text }, i) => (
          <article key={title} className="sim-piece">
            {i < 2 ? (
              <Studio table={i === 1} light={run.decision.kind === "confirm"} />
            ) : null}
            <div>
              <b>
                {i === 2 && <Mail size={15} aria-hidden="true" />}
                {title}
              </b>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </div>
    );
  return (
    <div className="sim-paper">
      {m.c.task === "report" ? (
        <div className="sim-channels">
          {f.channels.map((c) => (
            <div key={c.name}>
              <span>{c.name}</span>
              <span className="sim-graph">
                <i style={{ width: 100 * c.share + "%" }} />
              </span>
              <b>{c.amount}</b>
            </div>
          ))}
        </div>
      ) : (
        <ol className="sim-cases">
          {f.cases.map(({ name, area }, i) => (
            <li key={name}>
              <b>#0{i + 1}</b>
              <span>{name}</span>
              <em className={!area ? "sim-unset" : ""}>
                {area || t("Sin asignar", "Unassigned")}
              </em>
            </li>
          ))}
        </ol>
      )}
      <div key={f.version} className="sim-report">
        <b>{f.drafts[0].title}</b>
        <p>{f.drafts[0].text}</p>
      </div>
    </div>
  );
}

function Handoff({
  m,
  run,
  f,
  back,
  onPlan,
}: State & { back: () => void; onPlan: () => void }) {
  const t = local(m.lang);
  const rows = [
    [t("Objetivo", "Objective"), m.brief],
    [
      t("Última versión", "Latest version"),
      f.version + " · " + f.status + " · " + f.result,
    ],
    [t("Fuentes consultadas", "Sources reviewed"), f.sources],
    [t("Decisión", "Decision"), f.decision],
    [t("Criterio", "Rule"), m.rule],
    [t("Próxima acción", "Next action"), f.next],
  ];
  return (
    <div className="sim-handoff">
      <div className="sim-intro">
        <div className="sim-seal">
          <Repeat2 size={23} aria-hidden="true" />
        </div>
        <div>
          <span>
            {m.solo
              ? t("Próxima semana", "Next week")
              : m.owner + " → " + t("Otro integrante", "Teammate")}
          </span>
          <h3>
            {m.solo
              ? t("Retomá tu proyecto", "Pick up your project")
              : t("Recibiste el proyecto", "The project is yours")}
          </h3>
        </div>
      </div>
      <div className="sim-ledger">
        <div>
          <ScrollText size={17} aria-hidden="true" />
          {m.title}
        </div>
        <dl>
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <button className="sim-button sim-primary" onClick={back}>
          <FileText size={16} aria-hidden="true" />
          {run.approved
            ? t("Abrir versión aprobada", "Open approved version")
            : t("Abrir borrador", "Open draft")}{" "}
          · {f.version}
          <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </div>
      <Plan onPlan={onPlan} m={m} />
    </div>
  );
}

function Plan({ m, onPlan }: Pick<Props, "onPlan" | "m">) {
  return (
    <button className="sim-button sim-plan" onClick={onPlan}>
      {local(m.lang)("Ver propuesta", "View plan")}
      <ArrowRight size={16} aria-hidden="true" />
    </button>
  );
}

function Resolve({ m, run, f, apply }: State & { apply: (r: Run) => void }) {
  const [day, setDay] = useState<14 | 21>(14);
  const t = local(m.lang);
  const choose = (d: Decision) => apply(decide(m, run, d));
  const resolved = canApprove(m, run) || run.approved;
  const ask = run.decision.kind === "ask";
  const held = run.decision.kind === "hold";
  const title =
    m.c.task === "campaign"
      ? ask
        ? t("Solicitud registrada", "Request logged")
        : t("Lámpara Nube · Oferta pendiente", "Nube Lamp · Offer on hold")
      : m.c.task === "report"
        ? held
          ? t("Informe pendiente", "Report on hold")
          : t("Venta duplicada", "Duplicate sale")
        : t(
            "Solicitud #03 · Entrega sin confirmar",
            "Request #03 · Unconfirmed delivery",
          );
  const problem =
    m.c.task === "campaign"
      ? ask
        ? t("Simulá la respuesta de ", "Simulate the reply from ") +
          m.reviewer +
          t(" con una fecha de ejemplo.", " with an example end date.")
        : (m.solo
            ? t("Confirmá la vigencia.", "Confirm the end date.")
            : m.reviewer +
              t(
                " tiene que confirmar la vigencia.",
                " needs to confirm the end date.",
              )) +
          " " +
          t("Quedó fuera de las piezas.", "It was left out of the drafts.")
      : m.c.task === "report"
        ? f.duplicate +
          " · " +
          t("Con duplicado ", "With duplicate ") +
          f.raw +
          t(" / sin duplicado ", " / without duplicate ") +
          f.total +
          "."
        : t(
            "¿Quién revisa el envío y aprueba la respuesta?",
            "Who will investigate the delivery and approve the response?",
          );
  const Icon = run.approved
    ? ShieldCheck
    : resolved
      ? UserRoundCheck
      : AlertCircle;
  return (
    <div className={"sim-alert" + (resolved ? " sim-ok" : "")}>
      <Icon size={20} aria-hidden="true" />
      <div>
        <div role="status">
          <strong>{resolved ? f.status : title}</strong>
          <p>{resolved ? f.decision + " " + f.next : problem}</p>
          {!resolved && !m.c.strict && !ask && !held && (
            <p className="sim-note">
              {run.checked
                ? t("Control manual realizado.", "Manual check complete.")
                : t(
                    "Control manual. La regla automática está desactivada.",
                    "Manual review. The automatic check is off.",
                  )}
            </p>
          )}
        </div>
        {!run.approved && (
          <div className="sim-choices">
            {!m.c.strict && !run.checked ? (
              <button
                className="sim-button sim-primary"
                onClick={() => apply({ ...run, checked: true })}
              >
                {t("Simular control manual", "Simulate manual check")}
              </button>
            ) : resolved ? (
              <>
                <button
                  className="sim-button sim-primary"
                  onClick={() => apply(approve(m, run))}
                >
                  <Check size={16} aria-hidden="true" />
                  {t("Simular aprobación", "Simulate approval")} · {f.signer}
                </button>
                <button
                  className="sim-button"
                  onClick={() => choose({ kind: "open" })}
                >
                  {t("Cambiar decisión", "Change decision")}
                </button>
              </>
            ) : m.c.task === "campaign" ? (
              <>
                {ask && (
                  <>
                    <select
                      className="sim-button"
                      value={day}
                      onChange={(e) =>
                        setDay(e.target.value === "14" ? 14 : 21)
                      }
                      aria-label={t(
                        "Vigencia confirmada hasta",
                        "Confirmed end date",
                      )}
                    >
                      {([14, 21] as const).map((d) => (
                        <option value={d} key={d}>
                          {expiry(m.lang, d)}
                        </option>
                      ))}
                    </select>
                    <button
                      className="sim-button sim-primary"
                      onClick={() => choose({ kind: "confirm", day })}
                    >
                      {t("Confirmar y regenerar", "Confirm and regenerate")}
                    </button>
                  </>
                )}
                <button
                  className={"sim-button" + (ask ? "" : " sim-primary")}
                  onClick={() => choose({ kind: "omit" })}
                >
                  {t("Continuar con 2 ofertas", "Continue with 2 offers")}
                </button>
                {!ask && (
                  <button
                    className="sim-button"
                    onClick={() => choose({ kind: "ask" })}
                  >
                    {m.solo
                      ? t("Revisar vigencia", "Review end date")
                      : t("Pedir revisión a ", "Request review by ") +
                        m.reviewer}
                  </button>
                )}
              </>
            ) : m.c.task === "report" ? (
              <>
                <button
                  className="sim-button sim-primary"
                  onClick={() => choose({ kind: "exclude" })}
                >
                  {t("Excluir duplicado", "Remove duplicate")}
                </button>
                {!held && (
                  <button
                    className="sim-button"
                    onClick={() => choose({ kind: "hold" })}
                  >
                    {t("Dejar pendiente", "Put on hold")}
                  </button>
                )}
              </>
            ) : (
              (m.solo ? [m.c.owner] : m.c.areas).map((area, i) => (
                <button
                  className={"sim-button" + (i === 0 ? " sim-primary" : "")}
                  key={area}
                  onClick={() => choose({ kind: "assign", area })}
                >
                  {m.solo
                    ? t("Asignarme el caso", "Assign to me")
                    : m.area(area)}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Simulation({ m, run, setRun, onPlan }: Props) {
  const top = useRef<HTMLDivElement>(null);
  const t = local(m.lang);
  if (run.phase !== "ready" || m.missing) return null;
  const f = fixtures(m, run);
  function apply(next: Run) {
    setRun(next);
    top.current?.focus({ preventScroll: true });
    top.current
      ?.closest(".ws-stage")
      ?.scrollTo({ top: 0, behavior: "instant" });
  }
  const Icon =
    m.c.task === "campaign"
      ? ClipboardCheck
      : m.c.task === "report"
        ? FileText
        : Inbox;
  return (
    <div
      className="sim-work"
      ref={top}
      tabIndex={-1}
      role="region"
      aria-label={m.skill}
    >
      {run.handover ? (
        <Handoff
          m={m}
          run={run}
          f={f}
          back={() => apply({ ...run, handover: false })}
          onPlan={onPlan}
        />
      ) : (
        <>
          <div className="sim-intro">
            <div className="sim-seal">
              <Icon size={21} aria-hidden="true" />
            </div>
            <div>
              <span>
                {m.title} · {f.version}
              </span>
              <h3>{f.result}</h3>
            </div>
          </div>
          <div className="sim-source">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>
              {f.sources}
              {m.primary.creative && " / " + m.name(m.primary.creative)}
            </span>
          </div>
          <Resolve m={m} run={run} f={f} apply={apply} />
          <div className="sim-caption">
            <b>
              {run.approved
                ? t("Versión aprobada", "Approved version")
                : t("Borradores", "Drafts")}{" "}
              · {m.destination}
            </b>
            <span>{t("Sin envíos", "Nothing sent")}</span>
          </div>
          <Deliverables m={m} run={run} f={f} />
          <div className="sim-footer">
            <button
              className="sim-button sim-switch"
              onClick={() => apply({ ...run, handover: true })}
            >
              <Repeat2 size={18} aria-hidden="true" />
              {m.solo
                ? t("Retomar la próxima semana", "Resume next week")
                : t("Cambiar de responsable", "Hand off to a teammate")}
            </button>
            <Plan m={m} onPlan={onPlan} />
          </div>
        </>
      )}
    </div>
  );
}

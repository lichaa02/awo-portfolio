import { useEffect, useRef, useState } from "react";
import { ChevronDown, Info, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { Area, Language } from "./scenes.ts";
import { calculatorCopy, type estimate, type Inputs } from "./estimate.ts";
import "./calculator.css";

type Props = {
  area: Area;
  lang: Language;
  inputs: Inputs;
  open: boolean;
  custom: boolean;
  calculation: ReturnType<typeof estimate>;
  onChange: (inputs: Inputs) => void;
  onReset: () => void;
  onToggle: (open: boolean) => void;
};

// Announce the final change once the visitor pauses, never the initial example.
function Announcement({ message }: { message: string }) {
  const previous = useRef(message);
  const [spoken, setSpoken] = useState("");
  useEffect(() => {
    if (previous.current === message) return;
    const id = window.setTimeout(() => {
      previous.current = message;
      setSpoken(message);
    }, 650);
    return () => window.clearTimeout(id);
  }, [message]);
  return (
    <span className="sr-only" role="status" aria-atomic="true">
      {spoken === message ? spoken : ""}
    </span>
  );
}

const fields = ["volume", "today", "assisted"] as const;

export function Calculator({
  area,
  lang,
  inputs,
  open,
  custom,
  calculation,
  onChange,
  onReset,
  onToggle,
}: Props) {
  const es = lang === "es";
  const { labels, question, status, note, scope } = calculatorCopy(
    area,
    lang,
    custom,
  );
  const { errors, result } = calculation;
  const incomplete = es
    ? "Revisá los datos para ver la estimación."
    : "Check your numbers to see the estimate.";
  const today = es ? "Hoy" : "Today";
  const assisted = es ? "Con IA y revisión" : "With AI and review";
  const description = result
    ? [
        result.label + " " + result.difference,
        today + " " + result.today,
        assisted + " " + result.assisted,
        result.workdaysLabel + " " + result.workdays,
        result.throughput && result.throughputLabel + " " + result.throughput,
        result.intervention,
      ]
        .filter(Boolean)
        .join(". ")
    : incomplete;

  return (
    <section className="cl-calculator" aria-labelledby="cl-question">
      <div className="wrap">
        <div className="cl-impact">
          <div>
            <div className="eyebrow">{status}</div>
            <h3 id="cl-question">{question}</h3>
            <div className="cl-amount">
              <strong
                className="cl-value"
                data-long={(result?.difference.length ?? 0) > 13}
              >
                {result?.difference ?? "—"}
              </strong>
              <span>{result?.label ?? incomplete}</span>
            </div>
            <div className="cl-details-space">
              {result && (
                <div
                  className="cl-indicators"
                  data-compact={
                    result.workdays.length + (result.throughput?.length ?? 0) >
                    13
                  }
                >
                  <div className="cl-workdays">
                    <strong>{result.workdays}</strong>
                    <span>{result.workdaysLabel}</span>
                  </div>
                  {result.throughput && (
                    <div className="cl-throughput">
                      <strong>{result.throughput}</strong>
                      <span>{result.throughputLabel}</span>
                      <span className="sr-only">
                        {result.capacityDescription}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="cl-compare">
            <p className="cl-basis">{result?.volume ?? labels.volume}</p>
            <dl>
              {(["today", "assisted"] as const).map((id) => (
                <div key={id}>
                  <dt>
                    {id === "today" ? today : assisted}
                    <span>
                      {result?.[id === "today" ? "before" : "after"] ?? "—"}
                    </span>
                  </dt>
                  <dd>{result?.[id] ?? "—"}</dd>
                  <dd className="cl-meter" aria-hidden="true">
                    <span
                      style={{
                        transform:
                          "scaleX(" +
                          (result?.[
                            id === "today" ? "todayRatio" : "assistedRatio"
                          ] ?? 0) +
                          ")",
                      }}
                    />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="cl-scope-note">{scope}</p>
            {result?.intervention && (
              <p className="cl-intervention">{result.intervention}</p>
            )}
          </div>
        </div>
        <div className="cl-boundary">
          <Info size={16} aria-hidden="true" />
          <p>{note}</p>
        </div>
        <Announcement message={description} />
        <div className="cl-calculation-note">
          {result?.application && <p>{result.application}</p>}
          <button
            type="button"
            className="cl-adjust"
            aria-expanded={open}
            aria-controls="cl-inputs"
            onClick={() => onToggle(!open)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            {es ? "Ajustar con mis datos" : "Use my own numbers"}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
        <div id="cl-inputs" hidden={!open}>
          <p id="cl-input-help">
            {es
              ? "Usá el total mensual del equipo. Compará la misma tarea e incluí en el tiempo con IA la preparación, la revisión, las correcciones y la aprobación."
              : "Use your team’s monthly total. Compare the same task and include preparation, review, corrections and approval in the time with AI."}
          </p>
          <div className="cl-fields">
            {fields.map((id) => {
              const fieldId = "cl-" + id;
              const errorId = fieldId + "-error";
              return (
                <div key={id}>
                  <label htmlFor={fieldId}>{labels[id]}</label>
                  <input
                    type="text"
                    name={id}
                    id={fieldId}
                    value={inputs[id]}
                    autoComplete="off"
                    spellCheck={false}
                    inputMode={id === "volume" ? "numeric" : "decimal"}
                    aria-invalid={!!errors[id]}
                    aria-describedby={errors[id] ? errorId : "cl-input-help"}
                    onChange={(event) =>
                      onChange({ ...inputs, [id]: event.currentTarget.value })
                    }
                  />
                  {errors[id] && <span id={errorId}>{errors[id]}</span>}
                </div>
              );
            })}
          </div>
          {custom && (
            <div className="cl-mobile-estimate" aria-hidden="true">
              <span>{result?.label ?? incomplete}</span>
              <strong>{result?.difference ?? "—"}</strong>
            </div>
          )}
          <button
            type="button"
            className="cl-action cl-reset"
            onClick={onReset}
          >
            <RotateCcw size={15} aria-hidden="true" />
            {es ? "Restablecer ejemplo" : "Reset example"}
          </button>
        </div>
      </div>
    </section>
  );
}

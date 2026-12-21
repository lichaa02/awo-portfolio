import { useState } from "react";
import {
  Check,
  ArrowRight,
  Megaphone,
  ChartNoAxesCombined,
  Inbox,
  Search,
  LockKeyhole,
  FolderOpen,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Users,
} from "lucide-react";
import { categories, categoryLabels, tools } from "./catalog";
import { areas, tasks, templates } from "./templates";
import { choices, destinations, relevant } from "./model";
import { local } from "./simulation.ts";
import type { Area, Category, Model, Config, Task } from "./types";
import { ToolIcon } from "./ToolIcon";

type Props = {
  m: Model;
  patch: (x: Partial<Config>) => void;
  choose: (x: Task) => void;
  chosen: boolean;
  step: number;
  explore: () => void;
  stale: boolean;
  assigned: boolean;
};
function toggle<T>(list: T[], x: T) {
  return list.includes(x) ? list.filter((v) => v !== x) : [...list, x];
}
export function Team({ m, patch, choose, chosen }: Props) {
  const { lang, c } = m,
    t = local(lang);
  return (
    <>
      <h3>
        {t(
          "¿Qué tarea te gustaría que tu equipo pudiera repetir sin empezar de cero?",
          "Which task should your team be able to repeat without starting from scratch?",
        )}
      </h3>
      <div className="ws-options">
        {tasks.map((task, i) => {
          const Icon = [Megaphone, ChartNoAxesCombined, Inbox][i];
          return (
            <button
              key={task}
              aria-pressed={chosen && task === c.task}
              onClick={() => choose(task)}
            >
              <Icon size={19} />
              {templates[lang][task].label}
              {chosen && task === c.task && <Check size={16} />}
            </button>
          );
        })}
      </div>
      {chosen && (
        <>
          <h4>
            <Users size={16} />
            {t("Personas en el equipo", "Team size")}{" "}
            <small>{t("Opcional", "Optional")}</small>
          </h4>
          <div className="ws-chips">
            {["1", "2–5", "6–20", "21–50", "51+"].map((size) => (
              <button
                key={size}
                aria-pressed={
                  c.size === size || (c.size === "12" && size === "6–20")
                }
                onClick={() => patch({ size: c.size === size ? "" : size })}
              >
                {size}
              </button>
            ))}
          </div>
          <h4>{t("Áreas involucradas", "Departments involved")}</h4>
          <div className="ws-chips">
            {areas.map((a) => (
              <button
                key={a}
                aria-pressed={c.areas.includes(a)}
                disabled={c.areas.length === 1 && c.areas[0] === a}
                onClick={() => patch({ areas: toggle(c.areas, a) })}
              >
                {c.areas.includes(a) && <Check size={13} />}
                {m.area(a)}
              </button>
            ))}
          </div>
          <p className="ws-hint">{roleAdvice(m)}</p>
        </>
      )}
    </>
  );
}
export function roleAdvice(m: Model) {
  const t = local(m.lang);
  return m.solo
    ? t(
        "Guardá el contexto para retomar la tarea la próxima semana.",
        "Save context so you can pick up the task next week.",
      )
    : ["21–50", "51+"].includes(m.c.size)
      ? t(
          "Definí referentes por área y separá preparación y aprobación.",
          "Assign department leads and separate preparation from approval.",
        )
      : m.c.size === "2–5"
        ? t(
            "Elegí quién revisa y quién lo reemplaza si se ausenta.",
            "Choose a reviewer and a backup.",
          )
        : t(
            "Asigná una persona para preparar y otra para revisar.",
            "Assign one person to prepare and another to review.",
          );
}
export function Tools({ m, patch }: Props) {
  const [filter, search] = useState("");
  const { lang, c } = m,
    t = local(lang),
    labels = categoryLabels[lang];
  const visible = Object.keys(tools).filter((id) =>
    m.name(id).toLowerCase().includes(filter.trim().toLowerCase()),
  );
  return (
    <>
      <h3>{t("¿Dónde trabajan hoy?", "Where does your team work today?")}</h3>
      <label className="ws-search">
        <Search size={16} />
        <input
          type="search"
          aria-label={t("Buscar herramienta", "Find a tool")}
          value={filter}
          onChange={(e) => search(e.target.value)}
          placeholder={t("Buscar herramienta", "Find a tool")}
        />
      </label>
      <button
        className="ws-link"
        aria-pressed={!c.tools.length}
        onClick={() => patch({ tools: [] })}
      >
        {!c.tools.length && <Check size={15} />}
        {t("Todavía no elegimos", "We haven’t chosen yet")}
      </button>
      {!visible.length && (
        <p>
          {t(
            "Sin resultados. Probá con otra herramienta.",
            "No results. Try another tool.",
          )}
        </p>
      )}
      {categories.map((cat, i) => {
        const ids = visible.filter((id) => tools[id].category === cat);
        if (!ids.length) return null;
        return (
          <div key={cat}>
            <h4>{labels[i]}</h4>
            <div className="ws-tools">
              {ids.map((id) => (
                <button
                  key={id}
                  title={m.use(id)}
                  aria-pressed={c.tools.includes(id)}
                  onClick={() => patch({ tools: toggle(c.tools, id) })}
                >
                  <ToolIcon id={id} size={20} />
                  {m.name(id)}
                  {c.tools.includes(id) && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {c.tools.includes("other") && (
        <label className="ws-field">
          {t("¿Qué función cumple?", "What role does it play?")}
          <select
            value={c.other}
            onChange={(e) => patch({ other: e.target.value as Category })}
          >
            {categories.map((k, i) => (
              <option key={k} value={k}>
                {k === "other" ? t("Por definir", "To be defined") : labels[i]}
              </option>
            ))}
          </select>
        </label>
      )}
      <Primary m={m} patch={patch} />
    </>
  );
}
function Primary({ m, patch }: Pick<Props, "m" | "patch">) {
  const { lang, c } = m,
    t = local(lang);
  return (
    <>
      {categories.map((cat, i) => {
        const list = choices(c, cat);
        return list.length > 1 ? (
          <label className="ws-field" key={cat}>
            {categoryLabels[lang][i]} · {t("Principal", "Primary")}
            <select
              value={m.primary[cat]}
              onChange={(e) =>
                patch({ primary: { ...c.primary, [cat]: e.target.value } })
              }
            >
              {list.map((id) => (
                <option key={id} value={id}>
                  {m.name(id)}
                </option>
              ))}
            </select>
          </label>
        ) : null;
      })}
    </>
  );
}
export function Project({ m, patch, explore }: Props) {
  const { lang, c } = m,
    t = local(lang);
  return (
    <>
      <h3>
        {t(
          "¿Qué información necesita el equipo y quién revisa el resultado?",
          "What information does the team need, and who reviews the result?",
        )}
      </h3>
      <button className="ws-folder" onClick={explore}>
        <FolderOpen size={22} />
        <span>
          <b>{m.title}</b>
          {t("Ver carpetas y permisos", "Explore folders and permissions")}
        </span>
        <ArrowRight size={16} />
      </button>
      {m.solo ? (
        <p>{roleAdvice(m)}</p>
      ) : (
        <div className="ws-duo">
          {(["owner", "reviewer"] as const).map((k) => (
            <label key={k} className="ws-field">
              {k === "owner"
                ? t("Responsable", "Owner")
                : t("Revisor", "Reviewer")}
              <select
                value={c[k]}
                onChange={(e) => patch({ [k]: e.target.value as Area })}
              >
                {c.areas.map((a) => (
                  <option key={a} value={a}>
                    {m.area(a)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
      <h4>
        <LockKeyhole size={15} />
        {t("Acceso autorizado", "Approved access")}
      </h4>
      <p>{m.input}</p>
      {c.tools
        .filter((id) => relevant(c, id))
        .map((id) => (
          <label key={id} className="ws-permit">
            <input
              type="checkbox"
              checked={!c.blocked.includes(id)}
              onChange={() => patch({ blocked: toggle(c.blocked, id) })}
            />
            <ToolIcon id={id} size={18} />
            <span>
              {m.name(id)}
              <small>{m.use(id)}</small>
            </span>
          </label>
        ))}
      <Primary m={m} patch={patch} />
      <Manual m={m} patch={patch} />
      <label className="ws-field">
        {t("Destino de borradores", "Draft destination")}
        <select
          value={c.destination}
          onChange={(e) => patch({ destination: e.target.value })}
        >
          <option value="">
            {m.repository} / {t("Borradores", "Drafts")}
          </option>
          {destinations(c)
            .filter((id) => id !== m.primary.docs || c.destination === id)
            .map((id) => (
              <option key={id} value={id}>
                {m.name(id)}
              </option>
            ))}
        </select>
      </label>
      <p className="ws-hint">
        {t(
          "La organización controla las fuentes y los permisos de cada persona.",
          "The organization controls sources and individual access.",
        )}
      </p>
    </>
  );
}
function Manual({ m, patch }: Pick<Props, "m" | "patch">) {
  const t = local(m.lang);
  if (m.primary.data) return null;
  return (
    <div className="ws-manual">
      {m.missing ? (
        <>
          <AlertCircle size={17} />
          {m.data} · {m.input}
        </>
      ) : (
        <>
          <CheckCircle size={17} />
          {m.data}
        </>
      )}
      <button
        className="ws-link"
        onClick={() => patch({ manual: !m.c.manual })}
      >
        {m.missing
          ? t("Usar archivo manual de ejemplo", "Use a manual sample file")
          : t("Quitar ejemplo", "Remove sample")}
      </button>
    </div>
  );
}
export function Skill({ m, patch, stale, assigned }: Props) {
  const { lang, c } = m,
    t = local(lang);
  return (
    <>
      <h3>{m.skill}</h3>
      <p>
        {t(
          "Una skill reúne las instrucciones, los recursos y las comprobaciones que el equipo reutiliza para una tarea frecuente.",
          "A skill gives your team reusable instructions, resources and checks for a recurring task.",
        )}
      </p>
      {stale && (
        <div className="ws-manual" role="status">
          {t(
            "El resultado anterior quedó desactualizado. Volvé a simular con la nueva configuración.",
            "The previous result is out of date. Run the simulation with your new settings.",
          )}
        </div>
      )}
      <div className="ws-brief">
        <Sparkles size={17} />
        {m.brief}
      </div>
      <Manual m={m} patch={patch} />
      <dl className="ws-spec">
        {[
          [t("Insumos", "Inputs"), m.input + " · " + m.data],
          [t("Resultado", "Output"), m.expected],
          [t("Excepción", "Exception"), m.exception],
          [
            t("Aprobación", "Approval"),
            m.c.task === "requests" && !assigned
              ? t("Persona asignada", "Assigned person")
              : m.approver,
          ],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <label className="ws-permit">
        <input
          type="checkbox"
          checked={c.strict}
          onChange={() => patch({ strict: !c.strict })}
        />
        <span>
          {templates[lang][c.task].rule}
          <small>
            {c.strict ? t("Comprobación asistida", "Assisted check") : m.rule}
          </small>
        </span>
      </label>
      <p className="ws-hint">
        {t(
          "Vos confirmás los datos. La skill prepara el borrador. Una ejecución programada requeriría validación técnica.",
          "You confirm the data. The skill drafts the output. Scheduled runs would require technical validation.",
        )}
      </p>
    </>
  );
}

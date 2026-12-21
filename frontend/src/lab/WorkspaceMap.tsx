import { useState, useRef, useEffect } from "react";
import {
  Archive,
  ArrowRight,
  Bot,
  ChevronRight,
  CircleHelp,
  FileCheck2,
  FolderOpen,
  MessagesSquare,
  FileText,
  UserRoundCheck,
  Sparkles,
  Hand,
  X,
  type LucideIcon,
} from "lucide-react";
import { ToolIcon } from "./ToolIcon";
import { local } from "./simulation.ts";
import type { Model } from "./types";
import "./workspace-map.css";
type Node = {
  id: string;
  title: string;
  sub: string;
  x: number;
  y: number;
  icon: LucideIcon;
  tool?: string;
  what: string;
  input: string;
  edit: string;
  role: string;
};
export default function WorkspaceMap({
  m,
  running,
  summary,
  onExplore,
  assigned,
}: {
  m: Model;
  assigned: boolean;
  running: boolean;
  summary: string;
  onExplore: () => void;
}) {
  const [before, toggle] = useState(false);
  const [detail, show] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  const t = local(m.lang),
    shared = running || !before,
    { c, primary: p } = m;
  const person =
    m.c.task === "requests" && !assigned
      ? t("Persona asignada", "Assigned person")
      : m.approver;
  const read = t("Solo lectura", "Read only"),
    draft = t("Solo borradores", "Drafts only"),
    manual = t("Intercambio manual de archivos", "Manual file exchange");
  const versions =
    c.task === "campaign"
      ? t("Ofertas", "Offers")
      : c.task === "report"
        ? t("Ventas", "Sales")
        : t("Casos", "Cases");
  const nodes: Node[] = [];
  function add(
    id: string,
    title: string,
    sub: string,
    x: number,
    y: number,
    icon: LucideIcon,
    what: string,
    input: string,
    edit: string,
    role: string,
    tool?: string,
  ) {
    nodes.push({ id, title, sub, x, y, icon, what, input, edit, role, tool });
  }
  const third = c.task === "requests" ? p.chat : p.creative;
  const linked = third || c.task === "requests";
  const old = t("Copia anterior", "Previous copy"),
    chat = t("Chat personal", "Personal chat");
  const pending = t("Aprobación pendiente", "Approval pending");
  add(
    "guide",
    shared ? m.repository : chat,
    shared
      ? t("Contexto compartido", "Shared context")
      : t("Contexto privado", "Private context"),
    14,
    shared ? 21 : 24,
    shared ? FolderOpen : MessagesSquare,
    shared
      ? t(
          "Conserva las instrucciones comunes.",
          "Keeps team instructions together.",
        )
      : t(
          "Las instrucciones quedan en una conversación individual.",
          "Instructions live in an individual conversation.",
        ),
    m.input,
    read,
    m.owner,
    shared ? p.docs : undefined,
  );
  add(
    "data",
    shared ? m.data : versions + " · v2",
    shared ? versions + (m.missing ? "" : " · " + m.reviewer) : m.data,
    shared ? 14 : 20,
    shared ? 50 : 73,
    m.missing ? CircleHelp : FileText,
    m.missing
      ? t(
          "Elegí una fuente o usá el ejemplo manual en la skill.",
          "Choose a source or use the manual sample on the skill card.",
        )
      : m.rule +
          t(
            " La copia anterior queda archivada.",
            " The previous copy is archived.",
          ),
    m.input,
    read,
    m.reviewer,
    p.data,
  );
  add(
    "extra",
    shared
      ? third
        ? m.name(third)
        : c.task === "requests"
          ? t("Bandeja local", "Sample inbox")
          : old
      : versions + " · v1",
    shared
      ? third || c.task === "requests"
        ? c.task === "requests"
          ? t("Solicitudes", "Requests")
          : t("Diseño", "Design")
        : t("Archivada · v1", "Archived · v1")
      : old,
    shared ? 14 : 56,
    shared ? 79 : 29,
    shared && c.task === "requests" ? MessagesSquare : Archive,
    shared && third
      ? m.use(third)
      : shared && c.task === "requests"
        ? t("Mensajes de ejemplo.", "Sample messages.")
        : t(
            "La versión anterior queda fuera del contexto compartido.",
            "The previous version is excluded from shared context.",
          ),
    versions,
    read,
    m.owner,
    shared ? third : undefined,
  );
  add(
    "project",
    m.title,
    m.owner,
    50,
    39,
    FolderOpen,
    t(
      "Reúne instrucciones, versiones y decisiones. El chat pasa a ser contexto compartido.",
      "Collects instructions, versions and decisions. Chat context is shared with the team.",
    ),
    m.input,
    t("Archivos del proyecto según el rol", "Project files based on role"),
    m.owner,
  );
  add(
    "ai",
    m.ai,
    t("Asistente propuesto", "Proposed assistant"),
    50,
    75,
    Bot,
    t(
      "Prepara materiales con las fuentes autorizadas.",
      "Prepares materials from approved sources.",
    ),
    m.title,
    draft,
    m.owner,
    p.ai,
  );
  add(
    "skill",
    m.skill,
    t("Skill del equipo", "Team skill"),
    86,
    21,
    Sparkles,
    m.brief,
    m.rule,
    draft,
    m.owner,
  );
  add(
    "output",
    summary || m.destination,
    summary ? m.destination : t("Borradores", "Drafts"),
    86,
    50,
    FileCheck2,
    m.expected,
    m.skill,
    draft,
    m.owner,
    c.destination || p.docs,
  );
  add(
    "review",
    shared ? person : pending,
    shared
      ? t("Validación humana", "Human approval")
      : t("Sin asignar", "Unassigned"),
    shared ? 86 : 76,
    shared ? 79 : 70,
    UserRoundCheck,
    t(
      "La distribución depende de una aprobación humana.",
      "Distribution requires human approval.",
    ),
    m.expected,
    t("Decisión y observaciones", "Decision and notes"),
    shared ? person : t("Sin asignar", "Unassigned"),
  );
  const visible = shared
    ? nodes
    : nodes.filter((n) => ["guide", "data", "extra", "review"].includes(n.id));
  const available = m.available.map((id, i) => ({
    id: "unused" + id,
    tool: id,
    title: m.name(id),
    sub: c.blocked.includes(id)
      ? t("Sin permiso", "Not authorized")
      : t("Disponible", "Available"),
    x: 0,
    y: i,
    icon: Hand,
    what: m.use(id),
    input: t("Sin conexión propuesta", "No proposed connection"),
    edit: t("Sin acceso", "No access"),
    role: m.owner,
  }));
  const selected = [...visible, ...available].find((n) => n.id === detail);
  useEffect(() => {
    if (selected && !ref.current?.open) ref.current?.showModal();
  }, [detail]);
  useEffect(() => {
    if (running) toggle(false);
  }, [running]);
  const paths = [
    "M270 105 C330 105 312 195 373 195",
    ...(m.missing ? [] : ["M270 250 C335 250 304 195 373 195"]),
    ...(linked ? ["M270 395 C345 395 300 195 373 195"] : []),
    "M500 246V333",
    "M630 195C698 195 654 105 730 105",
    "M860 148V207",
    "M860 293V352",
  ];
  return (
    <div className={"wm-root" + (running ? " wm-run" : "")}>
      <div className="wm-top">
        <div className="wm-switch">
          {[
            t("Trabajo disperso", "Scattered work"),
            t("Entorno compartido", "Shared workspace"),
          ].map((s, i) => (
            <button
              key={i}
              disabled={running}
              aria-pressed={shared === !!i}
              onClick={() => toggle(!i)}
            >
              {s}
            </button>
          ))}
        </div>
        <span>
          {shared
            ? t("Flujo propuesto", "Proposed flow")
            : t("Escenario ilustrativo", "Illustrative scenario")}
        </span>
      </div>
      <div
        className={
          "wm-field" +
          (!shared ? " wm-scatter" : "") +
          (!linked ? " wm-archived" : "") +
          (m.missing ? " wm-no-data" : "")
        }
      >
        {shared && (
          <>
            <div className="wm-heads">
              <span>{t("Fuentes", "Sources")}</span>
              <span>{t("Proyecto", "Project")}</span>
              <span>{t("Resultados", "Outputs")}</span>
            </div>
            <svg
              className="wm-paths"
              viewBox="0 0 1000 500"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {paths.map((d, i) => (
                <g key={d}>
                  <path d={d} pathLength={1} />
                  {running && (
                    <path
                      className="wm-pulse"
                      d={d}
                      pathLength={1}
                      style={{ animationDelay: i * 95 + "ms" }}
                    />
                  )}
                </g>
              ))}
            </svg>
            <span className="wm-label">{t("Consulta", "Reads")}</span>
            <span className="wm-label wm-prep">{t("Prepara", "Drafts")}</span>
            <span className="wm-label wm-check">{t("Revisa", "Reviews")}</span>
          </>
        )}
        {visible.map((n) => (
          <button
            key={n.id}
            className={"wm-node wm-" + n.id}
            style={{ left: n.x + "%", top: n.y + "%" }}
            onClick={() => show(n.id)}
          >
            <span className="wm-logo" key={n.tool}>
              {n.tool ? (
                <ToolIcon id={n.tool} size={22} />
              ) : (
                <n.icon size={20} />
              )}
            </span>
            <span>
              <strong>{n.title}</strong>
              <small>{n.sub}</small>
            </span>
            <ChevronRight className="wm-go" size={15} />
          </button>
        ))}
      </div>
      <div className="wm-caption">
        {running ? (
          <strong role="status">
            <Sparkles size={15} />
            {m.input} → {m.skill}
          </strong>
        ) : !shared ? (
          <p>
            {t(
              "Dos copias, un chat privado y una aprobación pendiente. ¿Cómo sigue otra persona?",
              "Two copies, a private chat and a pending approval. How can a teammate pick up the work?",
            )}
          </p>
        ) : (
          <>
            {available.length > 0 && (
              <div>
                {t("Disponibles", "Available")}
                {available.map((n) => (
                  <button key={n.id} onClick={() => show(n.id)}>
                    <ToolIcon id={n.tool} size={15} />
                    {n.title}
                  </button>
                ))}
              </div>
            )}
            <p>
              {t(
                "Seleccioná un nodo para explorar su función. Conexiones sujetas a validación técnica.",
                "Select a node to explore its role. Proposed connections require technical validation.",
              )}
            </p>
          </>
        )}
      </div>
      {selected && (
        <dialog
          className="wm-info"
          ref={ref}
          onClose={() => show("")}
          aria-labelledby="wm-title"
        >
          <button
            className="wm-close"
            aria-label={t("Cerrar", "Close")}
            onClick={() => ref.current?.close()}
          >
            <X size={19} />
          </button>
          <span className="wm-logo">
            {selected.tool ? (
              <ToolIcon id={selected.tool} size={27} />
            ) : (
              <selected.icon size={24} />
            )}
          </span>
          <h3 id="wm-title">{selected.title}</h3>
          <p>{selected.what}</p>
          <dl>
            {[
              [t("Recibe", "Receives"), selected.input],
              [t("Puede modificar", "Can change"), selected.edit],
              [t("Responsable", "Owner"), selected.role],
              [
                t("Intercambio", "Exchange"),
                selected.tool ? m.status(selected.tool) : manual,
              ],
            ].map((pair) => (
              <div key={pair[0]}>
                <dt>{pair[0]}</dt>
                <dd>{pair[1]}</dd>
              </div>
            ))}
          </dl>
          {selected.id === "project" && (
            <button
              className="btn primary"
              onClick={() => {
                show("");
                onExplore();
              }}
            >
              {t("Dentro del proyecto", "Inside the project")}
              <ArrowRight size={16} />
            </button>
          )}
        </dialog>
      )}
    </div>
  );
}

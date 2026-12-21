import { useState } from "react";
import {
  Folder,
  FolderOpen,
  FileText,
  LockKeyhole,
  FileSpreadsheet,
  ShieldCheck,
  Sparkles,
  Mail,
  ArrowRight,
} from "lucide-react";
import { projectFiles } from "./files.ts";
import { local, type Run } from "./simulation.ts";
import type { Model } from "./types";
import "./explorer.css";
export default function Explorer({
  m,
  run,
  onTry,
}: {
  m: Model;
  run: Run;
  onTry: () => void;
}) {
  const [folder, open] = useState(0),
    [index, select] = useState(0),
    [skill, asSkill] = useState(false);
  const dirs = projectFiles(m, run),
    dir = dirs[folder],
    i = dir.files[index] ? index : 0,
    f = dir.files[i],
    t = local(m.lang);
  const canRead = !skill || f.context;
  return (
    <div className="ex-root">
      <div className="ex-bar">
        <b>
          {m.title} / {m.repository}
        </b>
        <select
          value={skill ? "skill" : "team"}
          onChange={(e) => asSkill(e.target.value === "skill")}
          aria-label={t("Rol simulado", "Simulated role")}
        >
          <option value="team">{t("Vista del equipo", "Team view")}</option>
          <option value="skill">{t("Vista de la skill", "Skill view")}</option>
        </select>
      </div>
      <div className="ex-layout">
        <div className="ex-folders">
          {dirs.map((d, j) => {
            const Icon = folder === j ? FolderOpen : Folder;
            return (
              <button
                key={j}
                aria-pressed={folder === j}
                onClick={() => {
                  open(j);
                  select(0);
                }}
              >
                <Icon size={17} />0{j} {d.title}
              </button>
            );
          })}
        </div>
        <div className="ex-files">
          <div className="ex-pick">
            {dir.files.map((v, j) => {
              const Icon =
                skill && !v.context
                  ? LockKeyhole
                  : v.kind === "data"
                    ? FileSpreadsheet
                    : v.kind === "mail"
                      ? Mail
                      : v.kind === "skill"
                        ? Sparkles
                        : FileText;
              return (
                <button
                  key={j}
                  aria-pressed={j === i}
                  onClick={() => select(j)}
                >
                  <Icon size={15} />
                  {v.title}
                </button>
              );
            })}
          </div>
          <article key={folder + "-" + i} className="ex-paper">
            {!canRead ? (
              <>
                <LockKeyhole />
                <h3>
                  {t(
                    "Fuera del contexto autorizado",
                    "Outside the authorized context",
                  )}
                </h3>
                <p>
                  {t(
                    "La skill solo puede leer las fuentes habilitadas. Volvé a la vista del equipo para revisar este archivo.",
                    "The skill can only read approved sources. Return to the team view to review this file.",
                  )}
                </p>
              </>
            ) : (
              <>
                <small>
                  {f.status} · {f.source || m.repository}
                </small>
                <h3>{f.title}</h3>
                {f.lead && <p>{f.lead}</p>}
                {f.kind === "archive" && (
                  <p>
                    {t(
                      "Copia obsoleta. La skill solo consulta la versión vigente.",
                      "Outdated copy. The skill can only consult the current version.",
                    )}
                  </p>
                )}
                {f.fields && (
                  <dl>
                    {f.fields.map(([term, value]) => (
                      <div key={term}>
                        <dt>{term}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {f.table && (
                  <table>
                    <thead>
                      <tr>
                        {f.table.columns.map((s) => (
                          <th key={s}>{s}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {f.table.rows.map((r, j) => (
                        <tr
                          key={j}
                          className={j === f.table!.flag ? "ex-flag" : ""}
                        >
                          {r.map((s, k) => (
                            <td key={k}>{s}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {f.note && <p>{f.note}</p>}
                <div className="ex-auth">
                  <ShieldCheck size={16} />
                  {t("Edita", "Editor")} · {f.editor} /{" "}
                  {f.context
                    ? t("Skill con lectura", "Skill can read")
                    : t("Sin acceso de la skill", "No skill access")}
                </div>
                {folder === 5 && i === 0 && (
                  <button className="btn primary" onClick={onTry}>
                    {t("Probar skill", "Try skill")} <ArrowRight size={15} />
                  </button>
                )}
              </>
            )}
          </article>
        </div>
      </div>
      <p>
        {t(
          "Permisos ilustrativos. Cada integrante conserva su identidad y la organización controla las fuentes.",
          "Illustrative permissions. Each teammate keeps their identity and the organization controls the sources.",
        )}
      </p>
    </div>
  );
}

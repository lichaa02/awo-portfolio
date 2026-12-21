import { useState } from "react";
import { Copy, Download, ArrowLeft, MessageCircle } from "lucide-react";
import { plan, asHtml, asText } from "./plan";
import { local, type Run } from "./simulation.ts";
import type { Model } from "./types";
export default function Proposal({
  m,
  run,
  edit,
}: {
  m: Model;
  run: Run;
  edit: () => void;
}) {
  const p = plan(m, run),
    t = local(m.lang);
  const [drafts, setDrafts] = useState<Partial<Record<"es" | "en", string>>>(
    {},
  );
  const draft = drafts[m.lang] ?? null;
  const setDraft = (value: string | null) =>
    setDrafts({ ...drafts, [m.lang]: value ?? undefined });
  const [message, say] = useState(""),
    [fallback, show] = useState("");
  function download() {
    const url = URL.createObjectURL(
      new Blob([asHtml(p, m.lang)], { type: "text/html;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "AWO-" + m.c.task + "-" + m.lang + ".html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      say(t("Copiado", "Copied"));
      show("");
    } catch {
      show(text);
      say(t("Seleccioná el texto para copiarlo", "Select the text to copy it"));
    }
  }
  return (
    <div className="ws-plan">
      <div className="ws-plan-intro">
        <button className="ws-link" onClick={edit}>
          <ArrowLeft size={16} />
          {t("Editar entorno", "Edit workspace")}
        </button>
        <h2>{p.title}</h2>
        <p>{p.intro}</p>
        <div className="ws-plan-buttons">
          <button className="btn primary" onClick={download}>
            <Download size={17} />
            {t("Descargar propuesta", "Download plan")}
          </button>
          <button className="btn" onClick={() => copy(asText(p))}>
            <Copy size={16} />
            {t("Copiar resumen", "Copy summary")}
          </button>
          <button
            className="ws-link"
            aria-expanded={draft !== null}
            onClick={() => setDraft(draft === null ? p.ask : null)}
          >
            <MessageCircle size={17} />
            {t("Quiero implementar este entorno", "Discuss implementation")}
          </button>
        </div>
        {draft !== null && (
          <div>
            <label className="ws-field">
              {t(
                "Borrador editable · Nada se envía",
                "Editable draft · Nothing will be sent",
              )}
              <textarea
                rows={6}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
            </label>
            <button className="ws-link" onClick={() => copy(draft)}>
              <Copy size={15} />
              {t("Copiar consulta", "Copy inquiry")}
            </button>
          </div>
        )}
        <span role="status">{message}</span>
        {fallback && (
          <textarea
            readOnly
            value={fallback}
            aria-label={message}
            onFocus={(e) => e.target.select()}
          />
        )}
      </div>
      <div className="ws-plan-sheet">
        <div className="eyebrow">{p.status}</div>
        <h3>{m.title}</h3>
        {p.groups.map(([title, items]) => (
          <div key={title}>
            <h4>{title}</h4>
            {items.map((item, i) => (
              <p key={i}>{item}</p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

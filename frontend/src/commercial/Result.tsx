import { createRoot } from "react-dom/client";
import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Mail,
  RotateCcw,
  Repeat2,
  UserRoundCheck,
  Info,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { scenes, type Area, type Language } from "./scenes.ts";
import { icons } from "./icons";
import { copy, proposal, pdfFilename } from "./plan.ts";
import { email, mailto } from "../contact.ts";
import { Marketing, Sales } from "./Creative";
import { Finance, Logistics } from "./Operations";
import { Support, Management } from "./Insights";

const visuals = {
  marketing: Marketing,
  sales: Sales,
  finance: Finance,
  logistics: Logistics,
  support: Support,
  management: Management,
};
export type ProposalState = {
  expanded: boolean;
  implementation: boolean;
  writing: boolean;
  draft?: string;
};
type Props = {
  area: Area;
  lang: Language;
  exit: () => void;
  restored?: ProposalState;
};
function Plan({ area, lang, restored }: Omit<Props, "exit">) {
  const scene = scenes[area][lang],
    c = copy(lang),
    { fields, ask, subject, summary } = proposal(scene, lang);
  const [edited, edit] = useState(restored?.draft),
    [writing, toggle] = useState(restored?.writing ?? false);
  const draft = edited ?? ask;
  const [notice, say] = useState(""),
    [fallback, manual] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const output = useRef<HTMLTextAreaElement>(null);
  const downloadButton = useRef<HTMLButtonElement>(null);
  const [pdfUrl, setPdfUrl] = useState("");
  const [generating, setGenerating] = useState(false);
  const autoSize = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + 4 + "px";
  };
  useLayoutEffect(() => {
    const el = textarea.current;
    if (!writing || !el) return;
    autoSize(el);
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const resize = () => autoSize(el);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [writing]);
  useLayoutEffect(() => {
    if (fallback && output.current) {
      autoSize(output.current);
      output.current.focus();
      output.current.select();
    }
  }, [fallback]);
  async function write(value: string, action: string) {
    try {
      await navigator.clipboard.writeText(value);
      manual("");
      say(action + " · " + c.copied);
    } catch {
      say(c.fallback);
      manual(value);
    }
  }
  // Keep the preview available to browsers that use a native PDF viewer.
  useLayoutEffect(
    () => () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    },
    [pdfUrl],
  );
  async function download() {
    say("");
    manual("");
    setGenerating(true);
    try {
      let url = pdfUrl;
      if (!url) {
        const { createProposalPdf } = await import("./pdf.ts");
        const bytes = await createProposalPdf(scene, lang);
        if (!downloadButton.current) return; // The visitor changed teams.
        url = URL.createObjectURL(
          new Blob([bytes], { type: "application/pdf" }),
        );
        setPdfUrl(url);
      }
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFilename(scene, lang);
      document.body.append(a);
      a.click();
      a.remove();
    } catch {
      say(c.failed);
    } finally {
      setGenerating(false);
    }
  }
  return (
    <div className="cl-offer">
      <div className="wrap cl-plan">
        <div className="cl-introduction">
          <div className="eyebrow">{c.status}</div>
          <h3>{c.heading}</h3>
          <p>{c.intro}</p>
        </div>
        <div className="cl-right">
          <p className="cl-flow">{scene.flow}</p>
          <details className="cl-scope" open={restored?.expanded}>
            <summary>
              <span>{c.expand}</span>
              <span>{c.collapse}</span>
              <ChevronDown size={18} />
            </summary>
            <dl>
              {fields.map(([title, value]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="cl-note">{c.validation}</p>
          </details>
          <details
            className="cl-implementation"
            open={restored?.implementation}
          >
            <summary>
              {c.implementation}
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <ol>
              {c.steps.map(([stage, description], index) => (
                <li key={stage}>
                  <span aria-hidden="true">0{index + 1}</span>
                  <div>
                    <strong>{stage}</strong> {description}
                  </div>
                </li>
              ))}
            </ol>
          </details>
          <button
            type="button"
            className="btn primary cl-discuss"
            aria-expanded={writing}
            aria-controls="lab-draft"
            onClick={() => {
              toggle(!writing);
              say("");
              manual("");
            }}
          >
            {c.discuss}
            <ArrowRight size={18} />
          </button>
          <div id="lab-draft" hidden={!writing}>
            <label htmlFor="cl-mail">
              <MessageSquareText size={16} />
              {c.label}
            </label>
            <textarea
              ref={textarea}
              id="cl-mail"
              data-edited={edited !== undefined ? "" : undefined}
              value={draft}
              onChange={(e) => {
                edit(e.currentTarget.value);
                autoSize(e.currentTarget);
                say("");
                manual("");
              }}
            />
            <span className="cl-address">{email}</span>
            <div className="cl-mail-actions">
              <a className="cl-action" href={mailto(subject, draft)}>
                <Mail size={16} aria-hidden="true" />
                {c.openEmail}
              </a>
              <button
                className="cl-action"
                disabled={!draft.trim()}
                onClick={() => write(draft, c.inquiry)}
              >
                <Copy size={16} />
                {c.inquiry}
              </button>
            </div>
          </div>
          <div className="cl-secondary">
            <button
              ref={downloadButton}
              className="cl-action"
              onClick={download}
              disabled={generating}
              aria-busy={generating}
            >
              <Download size={16} />
              {generating ? c.generating : c.download}
            </button>
            <button
              className="cl-action"
              onClick={() => write(summary, c.summary)}
            >
              <Copy size={16} />
              {c.summary}
            </button>
          </div>
          {pdfUrl && (
            <a
              className="cl-action cl-preview"
              href={pdfUrl}
              target="_blank"
              rel="noopener"
            >
              {c.openPdf}
            </a>
          )}
          <div role="status">
            {notice && (
              <>
                {!fallback && notice !== c.failed && <Check size={16} />}
                {notice}
              </>
            )}
          </div>
          {fallback && (
            <textarea
              ref={output}
              aria-label={c.fallback}
              readOnly
              value={fallback}
              onFocus={(e) => e.target.select()}
            />
          )}
        </div>
      </div>
    </div>
  );
}
function Result({ area, lang, exit, restored }: Props) {
  const es = lang === "es",
    c = copy(lang),
    item = scenes[area][lang],
    Illustration = visuals[area],
    Icon = icons[area];
  const title = useRef<HTMLHeadingElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const [iteration, replay] = useState(0);
  useLayoutEffect(() => {
    if (restored?.writing) return; // The editor restores its own focus.
    title.current?.focus({ preventScroll: true });
    document
      .getElementById("lab")
      ?.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);
  function restart() {
    const box = picture.current?.getBoundingClientRect();
    if (box && (box.top < 130 || box.bottom > innerHeight))
      picture.current?.scrollIntoView({ block: "center", behavior: "instant" });
    replay((i) => i + 1);
  }
  return (
    <>
      <div className="cl-band">
        <div className="wrap cl-band-in">
          <div>
            <Icon size={20} />
            {item.area}
          </div>
          <button className="cl-action" onClick={exit}>
            <Repeat2 size={17} />
            {c.change}
          </button>
        </div>
      </div>
      <div className="wrap cl-demo">
        <div className="cl-lead">
          <div className="cl-eyeline">
            <Sparkles size={15} />
            Interactive Lab
          </div>
          <h2 tabIndex={-1} ref={title}>
            {item.title}
          </h2>
          <p>{item.action}</p>
        </div>
        <div className="cl-media">
          <div className="cl-picture" aria-hidden="true" ref={picture}>
            <Illustration key={iteration} es={es} />
          </div>
          <div className="cl-under">
            <span className="cl-notice">
              <Info size={14} />
              {c.notice}
            </span>
            <button className="cl-action" onClick={restart}>
              <RotateCcw size={15} />
              {c.replay}
            </button>
          </div>
        </div>
        <div className="cl-verdict">
          <p className="cl-sample">{item.sample}</p>
          <div>
            <UserRoundCheck size={21} />
            <div>
              <strong>{c.decision}</strong>
              <p>{item.human}</p>
            </div>
          </div>
        </div>
      </div>
      <Plan area={area} lang={lang} restored={restored} />
    </>
  );
}
export function show(host: HTMLElement, props: Props) {
  const root = createRoot(host);
  root.render(
    <Result
      {...props}
      exit={() => {
        root.unmount();
        props.exit();
      }}
    />,
  );
}

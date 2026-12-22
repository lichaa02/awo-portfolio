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
  Share2,
} from "lucide-react";
import { scenes, type Area, type Language } from "./scenes.ts";
import { icons } from "./icons";
import { Calculator } from "./Calculator";
import { estimate, defaults, type Estimate } from "./estimate.ts";
import {
  editInputs,
  initialScenario,
  resetInputs,
  type Scenario,
  type Panel,
} from "./visit.ts";
import { demoUrl } from "./links.ts";
import {
  copy,
  proposal,
  pdfFilename,
  inquiryText,
  withEstimate,
} from "./plan.ts";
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
type Demo = { area: Area; lang: Language };
type Props = Demo & {
  exit: () => void;
  initial?: Scenario;
  panel?: Panel;
  save: (state: Scenario) => void;
};

function Share({ area, lang }: Demo) {
  const c = copy(lang);
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const url = demoUrl(area, lang);
  useLayoutEffect(() => {
    if (manual) {
      input.current?.focus();
      input.current?.select();
    }
  }, [manual]);
  async function share() {
    setCopied(false);
    if (navigator.share) {
      try {
        await navigator.share({ url });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setManual(false);
      setCopied(true);
    } catch {
      setManual(true);
      input.current?.select();
    }
  }
  return (
    <>
      <button type="button" className="cl-action cl-share" onClick={share}>
        <Share2 size={15} aria-hidden="true" />
        {c.share}
      </button>
      <span className="cl-share-status" role="status">
        {copied && c.linkCopied}
      </span>
      {manual && (
        <input
          className="cl-share-link"
          ref={input}
          readOnly
          aria-label={c.linkLabel}
          onFocus={(e) => e.currentTarget.select()}
          value={url}
        />
      )}
    </>
  );
}

// The keyed instance owns one exact export configuration. Changing the
// numbers or consent unmounts it, disposing the URL and any pending export.
function Downloads({
  area,
  lang,
  result,
  copySummary,
  clear,
  failed,
}: Demo & {
  result: Estimate | null;
  copySummary: () => void;
  clear: () => void;
  failed: () => void;
}) {
  const c = copy(lang);
  const downloadButton = useRef<HTMLButtonElement>(null);
  const [pdfUrl, setPdfUrl] = useState("");
  const [generating, setGenerating] = useState(false);
  // Keep the preview available to browsers that use a native PDF viewer.
  useLayoutEffect(
    () => () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    },
    [pdfUrl],
  );
  async function download() {
    clear();
    setGenerating(true);
    try {
      let url = pdfUrl;
      if (!url) {
        const { createProposalPdf } = await import("./pdf.ts");
        const bytes = await createProposalPdf(area, lang, result);
        if (!downloadButton.current) return;
        url = URL.createObjectURL(
          new Blob([bytes], { type: "application/pdf" }),
        );
        setPdfUrl(url);
      }
      const a = document.createElement("a");
      a.href = url;
      a.download = pdfFilename(scenes[area][lang], lang);
      document.body.append(a);
      a.click();
      a.remove();
    } catch {
      if (downloadButton.current) failed();
    } finally {
      if (downloadButton.current) setGenerating(false);
    }
  }

  return (
    <>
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
        <button className="cl-action" onClick={copySummary}>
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
    </>
  );
}

type PlanProps = Demo & {
  state: Scenario;
  result: Estimate | null;
  patch: (changes: Partial<Scenario>) => void;
};
function Plan({ area, lang, state, result, patch }: PlanProps) {
  const scene = scenes[area][lang],
    c = copy(lang),
    { fields, ask, subject, summary } = proposal(scene, lang);
  const { writing, includePlan, includeInquiry } = state;
  const draft = state.draft ?? ask;
  const attachment = includeInquiry ? result : null;
  const inquiry = inquiryText(draft, attachment);
  const selected = includePlan ? result : null;
  const [notice, say] = useState(""),
    [fallback, manual] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const output = useRef<HTMLTextAreaElement>(null);
  const focusEditor = useRef(false);
  const clear = () => {
    say("");
    manual("");
  };
  useLayoutEffect(clear, [
    state.inputs,
    includePlan,
    includeInquiry,
    draft,
    writing,
  ]);
  const autoSize = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + 4 + "px";
  };
  useLayoutEffect(() => {
    const el = textarea.current;
    if (!writing || !el) return;
    autoSize(el);
    if (focusEditor.current) {
      focusEditor.current = false;
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "center", behavior: "instant" });
    }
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
          <details
            className="cl-scope"
            open={state.expanded}
            onToggle={(e) => patch({ expanded: e.currentTarget.open })}
          >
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
            open={state.implementation}
            onToggle={(e) => patch({ implementation: e.currentTarget.open })}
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
              focusEditor.current = !writing;
              patch({ writing: !writing });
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
              value={draft}
              onChange={(e) => {
                patch({ draft: e.currentTarget.value });
                autoSize(e.currentTarget);
                say("");
                manual("");
              }}
            />
            <label className="cl-consent">
              <input
                type="checkbox"
                id="cl-include-inquiry"
                checked={!!attachment}
                disabled={!result}
                onChange={(e) => patch({ includeInquiry: e.target.checked })}
              />
              {c.includeInquiry}
            </label>
            {attachment && <p className="cl-annex">{attachment.annex}</p>}
            <span className="cl-address">{email}</span>
            <div className="cl-mail-actions">
              <a className="cl-action" href={mailto(subject, inquiry)}>
                <Mail size={16} aria-hidden="true" />
                {c.openEmail}
              </a>
              <button
                className="cl-action"
                disabled={!inquiry.trim()}
                onClick={() => write(inquiry, c.inquiry)}
              >
                <Copy size={16} />
                {c.inquiry}
              </button>
            </div>
          </div>
          <label className="cl-consent">
            <input
              type="checkbox"
              id="cl-include-plan"
              checked={!!selected}
              disabled={!result}
              onChange={(e) => patch({ includePlan: e.target.checked })}
            />
            {c.includePlan}
          </label>
          {!result && <p className="cl-note">{c.unavailable}</p>}
          <Downloads
            key={JSON.stringify([
              area,
              lang,
              state.inputs,
              state.custom,
              includePlan,
            ])}
            area={area}
            lang={lang}
            result={selected}
            clear={clear}
            failed={() => say(c.failed)}
            copySummary={() =>
              write(withEstimate(summary, selected, lang), c.summary)
            }
          />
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
function Result({ area, lang, exit, initial, save, panel }: Props) {
  const es = lang === "es",
    c = copy(lang),
    item = scenes[area][lang],
    Illustration = visuals[area],
    Icon = icons[area];
  const title = useRef<HTMLHeadingElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const [iteration, replay] = useState(0);
  const [state, setState] = useState(
    () => initial ?? initialScenario(defaults(area)),
  );
  const patch = (changes: Partial<Scenario>) =>
    setState((current) => ({ ...current, ...changes }));
  const calculation = estimate(area, lang, state.inputs, state.custom);
  useLayoutEffect(() => save(state), [state, save]);
  useLayoutEffect(() => {
    const lab = document.getElementById("lab")!;
    const target =
      panel === "draft" && state.writing
        ? "#lab-draft"
        : panel === "plan"
          ? ".cl-offer"
          : panel === "calculator"
            ? ".cl-calculator"
            : "";
    if (!target) title.current?.focus({ preventScroll: true });
    const position = () => {
      const el = (target && lab.querySelector<HTMLElement>(target)) || lab;
      el.scrollIntoView({ block: "start", behavior: "instant" });
      lab.dispatchEvent(new Event("labchange"));
    };
    position();
    const frame = requestAnimationFrame(position);
    return () => cancelAnimationFrame(frame);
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
            <div className="cl-utilities">
              <button className="cl-action" onClick={restart}>
                <RotateCcw size={15} />
                {c.replay}
              </button>
              <Share area={area} lang={lang} />
            </div>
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
      <Calculator
        area={area}
        lang={lang}
        inputs={state.inputs}
        custom={state.custom}
        open={state.adjust}
        calculation={calculation}
        onToggle={(adjust) => patch({ adjust })}
        onChange={(inputs) =>
          setState((current) => editInputs(current, inputs))
        }
        onReset={() =>
          setState((current) => resetInputs(current, defaults(area)))
        }
      />
      <Plan
        area={area}
        lang={lang}
        state={state}
        patch={patch}
        result={calculation.result}
      />
    </>
  );
}
export function show(host: HTMLElement, props: Props) {
  const root = createRoot(host);
  root.render(<Result {...props} />);
  return () => root.unmount();
}

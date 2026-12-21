import { useId, type CSSProperties } from "react";
import {
  ChartNoAxesCombined,
  CircleHelp,
  Inbox,
  ReceiptText,
  UserRoundCheck,
} from "lucide-react";
import "./insights.css";

type Props = { es: boolean };

function Messages({ review }: { review: boolean }) {
  // Each envelope is a single request. Start interleaved, then sort into two queues.
  return (
    <div className="ins-mail">
      {Array.from({ length: review ? 3 : 12 }, (_, i) => (
        <svg
          key={i}
          style={
            {
              "--ins-x": review
                ? -130 - i * 125 + "%"
                : (((i * 7) % 12) - i) * 48 + 95 + "%",
              "--ins-y": (((i * 5) % 7) - 3) * 22 + "%",
              "--ins-r": ((i % 5) - 2) * 9 + "deg",
              "--ins-delay":
                (review ? 830 + i * 100 : 180 + ((i * 7) % 12) * 53) + "ms",
            } as CSSProperties
          }
          viewBox="0 0 34 28"
          fill="none"
        >
          <rect
            x="2"
            y="3"
            width="26"
            height="20"
            rx="4"
            fill="white"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="m3 6 10 8q2 1.5 4 0l10-8"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <g className="ins-stamp">
            <circle
              cx="26"
              cy="20"
              r="7"
              fill="currentColor"
              stroke="white"
              strokeWidth="1.5"
            />
            <path
              d={review ? "M26 17v3m0 2.5v.1" : "m23.5 20 1.7 1.8 3.5-3.5"}
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      ))}
    </div>
  );
}

export function Support({ es }: Props) {
  return (
    <div className="ins-sheet">
      <div className="ins-panel">
        <div className="ins-title">
          <Inbox size={21} />
          {es ? "Bandeja compartida" : "Shared inbox"}
          <span>{es ? "15 consultas" : "15 requests"}</span>
        </div>
        <div className="ins-inbox">
          <div className="ins-stack">
            <div className="ins-count">
              <b>12</b>
              {es ? "Borradores listos" : "Drafts ready"}
            </div>
            <Messages review={false} />
          </div>
          <div className="ins-stack ins-review">
            <div className="ins-count">
              <b>3</b>
              {es ? "Revisión" : "Review"}
            </div>
            <Messages review />
          </div>
        </div>
        <div className="ins-ticket">
          <div>
            <ReceiptText size={21} />
            <span>{es ? "Pedido de reintegro" : "Refund request"}</span>
          </div>
          <svg
            viewBox="0 0 110 16"
            preserveAspectRatio="none"
            className="ins-route"
          >
            <path d="M1 8H105" stroke="#ddd7f1" strokeWidth="2" />
            <path
              d="M1 8H105"
              stroke="currentColor"
              pathLength="1"
              strokeWidth="2"
              className="ins-line"
            />
            <path d="m98 2 8 6-8 6" stroke="currentColor" strokeWidth="2.5" />
          </svg>
          <div className="ins-assignee">
            <UserRoundCheck size={21} />
            <span>{es ? "Responsable" : "Supervisor"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Trend({ margin, es }: Props & { margin?: boolean }) {
  const id = useId();
  // Only the comparison endpoints are known. No intermediate observations.
  const start = margin ? 12 : 58;
  const end = margin ? 58 : 12;
  const line = `M10 ${start} L190 ${end}`;
  return (
    <div className={margin ? "ins-trend ins-margin" : "ins-trend"}>
      <span>
        {margin ? (es ? "Margen" : "Margin") : es ? "Ventas" : "Sales"}
      </span>
      <b>
        {margin ? (es ? "24 % → 21 %" : "24% → 21%") : es ? "+12 %" : "+12%"}
      </b>
      <svg viewBox="0 0 200 78" fill="none" className="ins-plot">
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".24" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".025" />
          </linearGradient>
        </defs>
        <path
          stroke="#dddfef"
          strokeDasharray="4 4"
          d="M10 12H190M10 35H190M10 58H190"
        />
        <path
          className="ins-shade"
          fill={`url(#${id})`}
          d={line + " V76 H10Z"}
        />
        <path
          className="ins-line"
          d={line}
          pathLength="1"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <circle
          cx="10"
          cy={start}
          r="5"
          strokeWidth="3"
          stroke="currentColor"
          fill="white"
        />
        <g className="ins-point" fill="currentColor">
          <circle cx="190" cy={end} r="10" opacity=".14" />
          <circle cx="190" cy={end} r="5.5" />
        </g>
      </svg>
      <div className="ins-axis">
        <span>{es ? "Anterior" : "Previous"}</span>
        <span>{es ? "Actual" : "Current"}</span>
      </div>
    </div>
  );
}

export function Management({ es }: Props) {
  return (
    <div className="ins-sheet">
      <div className="ins-panel">
        <div className="ins-title">
          <ChartNoAxesCombined size={21} />
          {es ? "Indicadores semanales" : "Weekly metrics"}
        </div>
        <div className="ins-trends">
          <Trend es={es} />
          <Trend es={es} margin />
        </div>
        <div className="ins-callout">
          <CircleHelp size={21} />
          <div>
            <b>{es ? "Para la reunión" : "Meeting agenda"}</b>
            <span>
              {es ? "Revisar el margen por canal" : "Review margin by channel"}
            </span>
          </div>
          <strong>−3 pp</strong>
        </div>
      </div>
    </div>
  );
}

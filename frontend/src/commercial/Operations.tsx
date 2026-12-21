import {
  Check,
  Copy,
  FileQuestion,
  ReceiptText,
  Rows3,
  Timer,
} from "lucide-react";
import "./operations.css";

type Props = { es: boolean };

function Ledger({ receipts, es }: Props & { receipts?: boolean }) {
  const Icon = receipts ? ReceiptText : Rows3;
  const label = receipts
    ? es
      ? "Comprobantes"
      : "Receipts"
    : es
      ? "Movimientos"
      : "Transactions";
  return (
    <div className="op-book">
      <div>
        <Icon size={16} />
        {label}
      </div>
      <svg
        viewBox="0 0 140 35"
        preserveAspectRatio="none"
        width="100%"
        height="35"
      >
        {[5, 17, 29].map((y, i) => (
          <g key={y}>
            <rect
              x="0"
              y={y - 4}
              width="8"
              height="8"
              rx="2"
              fill={["#a496f2", "#c2b9f8", "#f7b774"][i]}
            />
            <path
              d={`M15 ${y} H${[75, 90, 66][i]} M${[110, 115, 104][i]} ${y} H138`}
              stroke="#d5d5e7"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        ))}
        <rect className="op-scan" width="140" height="2" fill="#805be9" />
      </svg>
    </div>
  );
}

export function Finance({ es }: Props) {
  const records = [
    { count: 21, label: es ? "Conciliados" : "Matched", Icon: Check },
    {
      count: 2,
      label: es ? "Sin comprobante" : "Missing receipts",
      Icon: FileQuestion,
    },
    {
      count: 1,
      label: es ? "Posible duplicado" : "Possible duplicate",
      Icon: Copy,
    },
  ];
  const total = records.reduce((sum, r) => sum + r.count, 0);
  return (
    <div className="op-scene">
      <div className="op-page">
        <div className="op-ledgers">
          <Ledger es={es} />
          <Ledger receipts es={es} />
        </div>
        <div className="op-merge">
          <svg viewBox="0 0 400 45" preserveAspectRatio="none">
            {[94, 306].map((x) => (
              <g key={x}>
                <path
                  d={`M${x} 0 Q${x} 22 ${x + (x < 200 ? 24 : -24)} 22 H200 V45`}
                />
                <path
                  pathLength={1}
                  d={`M${x} 0 Q${x} 22 ${x + (x < 200 ? 24 : -24)} 22 H200 V45`}
                  className="op-match"
                />
              </g>
            ))}
          </svg>
          <i>
            <Check size={16} strokeWidth={3} />
          </i>
        </div>
        <div className="op-balance">
          <div className="op-total">
            <svg viewBox="0 0 120 120">
              <circle cx={60} cy={60} r={53} stroke="#e2e0ec" />
              {records.map(({ count }, i) => {
                const start = records
                  .slice(0, i)
                  .reduce((sum, r) => sum + r.count, 0);
                const arc = count * 10 - 1.6;
                return (
                  <circle
                    key={i}
                    className={"op-arc op-tone" + i}
                    cx={60}
                    cy={60}
                    r={53}
                    pathLength={total * 10}
                    strokeDasharray={arc + " " + (total * 10 - arc)}
                    strokeDashoffset={-start * 10}
                    transform="rotate(-90 60 60)"
                  />
                );
              })}
            </svg>
            <b>{total}</b>
            <span>{es ? "Movimientos" : "Transactions"}</span>
          </div>
          <div className="op-legend">
            {records.map(({ count, label, Icon }, i) => (
              <div className={"op-tone" + i} key={i}>
                <i>
                  <Icon size={15} strokeWidth={2.4} />
                </i>
                <span>{label}</span>
                <b>{count}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Van() {
  return (
    <svg className="op-van" viewBox="0 0 88 56" width="88" height="56">
      <path d="M5 43h55V9a5 5 0 0 0-5-5H10a5 5 0 0 0-5 5Z" fill="#7553df" />
      <path d="M5 38h55v6H5z" fill="#5430c9" />
      <path d="M60 15h10a6 6 0 0 1 5 3l8 12v13H60Z" fill="#37315d" />
      <path d="M64 19h6l7 10H64Z" fill="#d3edff" />
      <path d="M79 35h5v4h-5Z" fill="#ffca77" />
      <path
        d="M15 17h19m-12 5h18m-12 5h17"
        stroke="#ece6ff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {[20, 69].map((x) => (
        <g key={x}>
          <circle cx={x} cy="43" r="9" fill="#242142" />
          <circle cx={x} cy="43" r="4" fill="#d2d3e4" />
        </g>
      ))}
    </svg>
  );
}

export function Logistics({ es }: Props) {
  const labels = es
    ? ["Programadas", "En horario", "En riesgo"]
    : ["Scheduled", "On time", "At risk"];
  const times = es
    ? ["13.00", "13.30", "14.00", "14.30", "15.00"]
    : ["1 PM", "1:30 PM", "2 PM", "2:30 PM", "3 PM"];
  return (
    <div className="op-scene">
      <div className="op-page">
        <div className="op-metrics">
          {labels.map((label, i) => (
            <div key={i}>
              <b>{[18, 16, 2][i]}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <div className="op-timeline">
          <div className="op-plot">
            {times.map((time, i) => (
              <div key={i} className="op-tick" style={{ left: 25 * i + "%" }}>
                <b>{time}</b>
              </div>
            ))}
            <div className="op-window">{es ? "Recepción" : "Receiving"}</div>
            <div className="op-late" />
            <div className="op-drive">
              <Van />
              <i />
            </div>
          </div>
        </div>
        <div className="op-alert">
          <i>
            <Timer size={20} />
          </i>
          <div>
            <b>{es ? "30 min fuera de horario" : "30 min past the cutoff"}</b>
            <span>
              {es
                ? "Recepción hasta las 14.00. Llegada prevista a las 14.30."
                : "Receiving ends at 2 p.m. Expected arrival at 2:30 p.m."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

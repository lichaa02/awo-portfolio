import { useState } from "react";
import { ChartNoAxesCombined, ChevronDown, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const daily = [
  28, 30, 36, 32, 29, 38, 39, 35, 37, 40, 43, 38, 34, 42, 44, 49, 45, 44, 48,
  50, 46, 42, 49, 51, 54, 48, 52, 57, 53, 51, 24, 31, 29, 38, 35, 43, 48, 41,
  39, 44, 49, 53, 48, 51, 61, 65, 58, 53, 56, 63, 60, 69, 76, 70, 64, 68, 75,
  73, 81, 86,
];
export default function Sales({ en }: { en: boolean }) {
  const [days, setDays] = useState(30);
  const [metric, select] = useState(0);
  const names = en
    ? ["Sales", "Orders", "Contribution"]
    : ["Ventas", "Pedidos", "Contribución"];
  const rows = daily.map((amount, i) => {
    const orders = amount + ((i * 7) % 11) - 4;
    const sales = amount * 10000;
    return {
      day: i - 29,
      values: [sales, orders, sales * 0.86 - orders * 5800],
    };
  });
  const sum = (end: number) =>
    rows.slice(end - days, end).reduce((s, r) => s + r.values[metric], 0);
  const total = sum(60),
    change = 100 * (total / sum(60 - days) - 1);
  const format = (n: number) =>
    (metric === 1 ? "" : "$ ") + n.toLocaleString(en ? "en-US" : "es-AR");
  const data = rows
    .slice(-days)
    .map((r) => ({ day: r.day, value: r.values[metric] }));
  const date = (v: number) => (en ? "Jun " + v : v + " jun");
  return (
    <div className="sales panel">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold">
          <ChartNoAxesCombined color="var(--accent)" size={21} />
          {en ? "Sales overview" : "Panel comercial"}
        </div>
        <label className="period">
          <select
            aria-label={en ? "Period" : "Período"}
            value={days}
            onChange={(e) => setDays(+e.target.value)}
          >
            {[7, 14, 30].map((n) => (
              <option key={n} value={n}>
                {en ? "Last " + n + " days" : "Últimos " + n + " días"}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      <div className="metrics">
        {names.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === metric}
            onClick={() => select(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3" aria-live="polite">
        <h2>{format(total)}</h2>
        <span
          className={"gain " + (change < 0 ? "loss" : "")}
          title={en ? "vs previous period" : "vs. período anterior"}
        >
          <TrendingUp size={15} />
          {change > 0 ? "＋" : ""}
          {change.toFixed(1).replace(".", en ? "." : ",")}%
        </span>
      </div>
      <div
        className="graph"
        aria-label={names[metric] + " " + date(data[0].day) + " – " + date(30)}
      >
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart
            data={data}
            margin={{ left: 0, right: 19, top: 12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7653ff" stopOpacity=".29" />
                <stop offset="100%" stopColor="#7653ff" stopOpacity=".01" />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="#e5e4f1"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="day"
              tickFormatter={date}
              ticks={[0, 0.2, 0.4, 0.6, 0.8, 1].map(
                (x) => 31 - days + Math.round(x * (days - 1)),
              )}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              minTickGap={12}
            />
            <YAxis
              width={49}
              axisLine={false}
              tickLine={false}
              tickFormatter={(n) =>
                metric === 1
                  ? n
                  : n === 0
                    ? "$0"
                    : n >= 1000000
                      ? "$" + n / 1000000 + "M"
                      : "$" + n / 1000 + "k"
              }
            />
            <Tooltip
              labelFormatter={(v) => date(Number(v))}
              formatter={(v) => [format(Number(v)), names[metric]]}
              contentStyle={{ borderRadius: 12, fontSize: 13 }}
            />
            <Area
              dataKey="value"
              type="monotone"
              stroke="#6945ef"
              strokeWidth={3}
              fill="url(#fill)"
              isAnimationActive={false}
              dot={(p) =>
                p.index === days - 1 ? (
                  <circle
                    key={p.index}
                    cx={p.cx}
                    cy={p.cy}
                    r={5}
                    fill="#6945ef"
                    stroke="white"
                    strokeWidth={2}
                  />
                ) : (
                  <g key={p.index} />
                )
              }
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="legend">
        <span>Mercado Libre</span>
        {en ? "Simulated data" : "Datos simulados"}
      </div>
    </div>
  );
}

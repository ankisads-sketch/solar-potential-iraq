import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatCurrency } from "../utils/formatters";

export default function ProjectionChart({ projection, paybackYear, systemCostUSD, currency }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-ink-900/70 p-5 shadow-glow">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-cobalt-500">25-Year Projection</p>
          <h3 className="mt-2 font-display text-3xl text-white">When the investment turns decisively positive</h3>
        </div>
        <p className="text-sm text-mist-200">Payback target around year {paybackYear ?? "n/a"}</p>
      </div>
      <div className="h-[320px] w-full">
        <ResponsiveContainer>
          <ComposedChart data={projection}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis dataKey="year" tick={{ fill: "#c7d4f1", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#c7d4f1", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: "1rem",
                backgroundColor: "#081127",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "white",
              }}
              formatter={(value, name) => [
                formatCurrency(value, currency),
                name === "systemCostUSD" ? "System Cost" : "Cumulative Savings",
              ]}
            />
            <Area type="monotone" dataKey="cumulativeSavingsUSD" fill="rgba(245,158,11,0.14)" stroke="none" />
            <Line dataKey="cumulativeSavingsUSD" type="monotone" stroke="#f59e0b" strokeWidth={3} dot={false} />
            <ReferenceLine
              y={systemCostUSD}
              stroke="#60a5fa"
              strokeDasharray="6 6"
              label={{ fill: "#c7d4f1", value: "System Cost", position: "insideTopRight" }}
            />
            {paybackYear ? (
              <ReferenceLine
                x={paybackYear}
                stroke="#fbbf24"
                strokeDasharray="3 3"
                label={{ fill: "#fbbf24", value: `Payback Year ${paybackYear}`, position: "top" }}
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

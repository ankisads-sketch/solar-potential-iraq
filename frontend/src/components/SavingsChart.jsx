import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatCurrency, getMonthName } from "../utils/formatters";

export default function SavingsChart({ monthlyBreakdown, currency }) {
  const data = monthlyBreakdown.slice(0, 12).map((entry) => ({
    ...entry,
    monthLabel: getMonthName(entry.month),
  }));

  return (
    <section className="rounded-[2rem] border border-white/10 bg-ink-900/70 p-5 shadow-glow">
      <div className="mb-5">
        <p className="text-xs uppercase tracking-[0.3em] text-amber-400">Monthly Outlook</p>
        <h3 className="mt-2 font-display text-3xl text-white">Bill reduction through the first year</h3>
      </div>
      <div className="h-[320px] w-full">
        <ResponsiveContainer>
          <ComposedChart data={data}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis dataKey="monthLabel" tick={{ fill: "#c7d4f1", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#c7d4f1", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis orientation="right" yAxisId="right" tick={{ fill: "#fbbf24", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                borderRadius: "1rem",
                backgroundColor: "#081127",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "white",
              }}
              formatter={(value, name) => [
                formatCurrency(value, currency),
                name === "cumulativeUSD" ? "Cumulative" : "Monthly",
              ]}
            />
            <Legend />
            <Bar dataKey="savingsUSD" fill="#f59e0b" radius={[12, 12, 0, 0]} name="Monthly Savings" />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="cumulativeUSD"
              stroke="#60a5fa"
              strokeWidth={3}
              dot={{ fill: "#60a5fa", r: 3 }}
              name="Cumulative Savings"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

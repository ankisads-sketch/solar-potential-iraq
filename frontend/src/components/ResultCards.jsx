import { formatCurrency, formatNumber } from "../utils/formatters";

function Card({ label, value, tone = "amber", suffix }) {
  const toneClasses =
    tone === "amber"
      ? "border-amber-400/20 bg-amber-400/10 text-amber-50"
      : "border-cobalt-500/20 bg-cobalt-500/10 text-mist-100";

  return (
    <div className={`rounded-[1.75rem] border p-5 shadow-glow ${toneClasses}`}>
      <p className="text-xs uppercase tracking-[0.24em] opacity-80">{label}</p>
      <p className="mt-4 font-display text-4xl text-white sm:text-5xl">
        {value}
        {suffix ? <span className="ml-1 text-lg">{suffix}</span> : null}
      </p>
    </div>
  );
}

export default function ResultCards({ result, currency }) {
  const { solar, roi } = result;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card label="Annual Energy" value={formatNumber(solar.ac_annual_kwh)} suffix="kWh" />
      <Card label="Payback Period" value={formatNumber(roi.paybackYears, 1)} suffix="yrs" tone="blue" />
      <Card label="25-Year Savings" value={formatCurrency(roi.lifetime25SavingsUSD, currency)} />
      <Card label="Monthly Savings" value={formatCurrency(roi.monthlyAverageSavingsUSD, currency)} tone="blue" />
    </div>
  );
}

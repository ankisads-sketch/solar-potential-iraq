import { lazy, Suspense } from "react";

import AIAdvisor from "./AIAdvisor";
import ResultCards from "./ResultCards";

const SavingsChart = lazy(() => import("./SavingsChart"));
const ProjectionChart = lazy(() => import("./ProjectionChart"));

export default function ResultDashboard({ result, currency, aiState, onRetryAI, onPrint, aiEnabled }) {
  if (!result) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div className="print-shell rounded-[2rem] border border-white/10 bg-ink-900/70 p-5 shadow-glow">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-mist-300">Solar Potential Report</p>
            <h2 className="mt-2 font-display text-3xl text-white">{result.location.display}</h2>
            <p className="mt-2 text-sm text-mist-200">
              Solar radiation {result.solar.solrad_annual} kWh/m²/day. Generator displacement remains the biggest savings lever in this model.
            </p>
          </div>
          <button
            type="button"
            onClick={onPrint}
            className="print-hide rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Download Report
          </button>
        </div>
        <div className="mt-5">
          <ResultCards result={result} currency={currency} />
        </div>
      </div>

      <Suspense fallback={<div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 text-sm text-mist-200">Loading charts...</div>}>
        <div className="grid gap-6 xl:grid-cols-2">
          <SavingsChart monthlyBreakdown={result.roi.monthlyBreakdown} currency={currency} />
          <ProjectionChart
            projection={result.roi.yearlyProjection}
            paybackYear={result.roi.paybackYear}
            systemCostUSD={result.roi.systemCostUSD}
            currency={currency}
          />
        </div>
      </Suspense>

      <AIAdvisor
        advice={aiState.advice}
        isStreaming={aiState.isStreaming}
        error={aiState.error}
        onRetry={onRetryAI}
        disabled={!aiEnabled}
      />
    </section>
  );
}

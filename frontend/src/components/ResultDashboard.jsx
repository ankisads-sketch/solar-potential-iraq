import { lazy, Suspense } from "react";

import AIAdvisor from "./AIAdvisor";
import AIChat from "./AIChat";
import ResultCards from "./ResultCards";

const SavingsChart = lazy(() => import("./SavingsChart"));
const ProjectionChart = lazy(() => import("./ProjectionChart"));

export default function ResultDashboard({ result, currency, aiState, onRetryAI, onPrint, aiEnabled }) {
  if (!result) {
    return null;
  }

  return (
    <section dir="rtl" className="space-y-6">
      <div className="print-shell rounded-[2rem] border border-white/10 bg-ink-900/70 p-5 text-right shadow-glow">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs tracking-[0.16em] text-mist-300">تقرير الجدوى الشمسية</p>
            <h2 className="mt-2 font-display text-3xl text-white">{result.location.display}</h2>
            <p className="mt-2 text-sm text-mist-200">
              متوسط الإشعاع الشمسي اليومي في هذا التقدير هو {result.solar.solrad_annual} كيلوواط ساعة لكل متر مربع يومياً. أكبر عنصر في التوفير هنا هو تقليل الاعتماد على المولدة.
            </p>
          </div>
          <button
            type="button"
            onClick={onPrint}
            className="print-hide rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            تنزيل التقرير
          </button>
        </div>
        <div className="mt-5">
          <ResultCards result={result} currency={currency} />
        </div>
      </div>

      <Suspense fallback={<div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 text-sm text-mist-200">جاري تحميل الرسوم البيانية...</div>}>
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

      <AIChat
        advice={aiState.advice}
        isStreaming={aiState.isStreaming}
        error={aiState.error}
        onRetry={onRetryAI}
        disabled={!aiEnabled}
      />
    </section>
  );
}

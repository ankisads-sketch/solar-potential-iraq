import { calculateAlignmentScore, getAlignmentCopy } from "../utils/alignmentScore";

const SEGMENTS = 10;

export default function AlignmentScore({ roi, currency }) {
  if (!roi) {
    return null;
  }

  const { score, rating } = calculateAlignmentScore(roi);
  const copy = getAlignmentCopy(rating);
  const activeSegments = Math.max(0, Math.min(SEGMENTS, Math.ceil(score / 10)));

  return (
    <section
      dir="rtl"
      tabIndex={0}
      aria-label="درجة توافق الاستثمار"
      className="rounded-[2rem] border border-amber-300/15 bg-ink-900 p-5 text-right shadow-glow outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs tracking-[0.16em] text-amber-300">Investment Alignment Score</p>
          <h3 className="mt-2 font-display text-3xl text-white">درجة توافق الاستثمار</h3>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-mist-200">
            مؤشر حسابي ثابت يعتمد على فترة الاسترداد والعائد السنوي والقيمة التراكمية وصافي القيمة الحالية، بدون أي تحليل بالذكاء الاصطناعي.
          </p>
        </div>
        <div className="rounded-[1.5rem] border border-white/10 bg-white/5 px-5 py-4 text-left">
          <p dir="ltr" className="font-display text-[clamp(2.2rem,6vw,4rem)] leading-none text-white">
            {score}/100
          </p>
          <p className="mt-2 text-sm text-amber-200">{copy.title}</p>
        </div>
      </div>

      <div
        className="mt-6"
        role="progressbar"
        aria-label="مستوى توافق الاستثمار"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
      >
        <div className="flex items-end gap-2" aria-hidden="true">
          {Array.from({ length: SEGMENTS }, (_, index) => {
            const isActive = index < activeSegments;
            const segmentHeight = 30 + ((index % 5) * 9);

            return (
              <span
                key={index}
                data-testid="alignment-segment"
                className={[
                  "block flex-1 rounded-full transition-all duration-500",
                  isActive
                    ? "bg-gradient-to-t from-amber-500 via-amber-300 to-amber-100 shadow-[0_0_18px_rgba(251,191,36,0.35)] animate-pulse"
                    : "bg-white/10",
                ].join(" ")}
                style={{
                  height: `${segmentHeight}px`,
                  animationDelay: `${index * 80}ms`,
                  opacity: isActive ? 1 : 0.45,
                }}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
        <p className="text-sm leading-7 text-mist-100">{copy.description}</p>
        <p className="text-xs text-mist-300">
          العملة المعروضة في بقية التقرير: <span className="font-semibold text-white">{currency}</span>
        </p>
      </div>
    </section>
  );
}

function getScoreTone(score) {
  if (score >= 85) {
    return {
      text: "text-emerald-300",
      fill: "from-emerald-400 via-emerald-300 to-green-200",
      chip: "bg-emerald-500/15 text-emerald-200 border-emerald-400/20",
      label: "Very High",
    };
  }

  if (score >= 70) {
    return {
      text: "text-green-300",
      fill: "from-green-500 via-green-400 to-emerald-300",
      chip: "bg-green-500/15 text-green-200 border-green-400/20",
      label: "High Trust",
    };
  }

  if (score >= 50) {
    return {
      text: "text-amber-300",
      fill: "from-amber-500 via-amber-400 to-yellow-200",
      chip: "bg-amber-500/15 text-amber-200 border-amber-400/20",
      label: "Moderate",
    };
  }

  if (score >= 30) {
    return {
      text: "text-orange-300",
      fill: "from-orange-500 via-orange-400 to-amber-300",
      chip: "bg-orange-500/15 text-orange-200 border-orange-400/20",
      label: "Low Trust",
    };
  }

  return {
    text: "text-rose-300",
    fill: "from-rose-600 via-red-500 to-orange-400",
    chip: "bg-red-500/15 text-red-200 border-red-400/20",
    label: "Very Low",
  };
}

function getVerdictAccent(verdict) {
  switch (verdict) {
    case "yes":
      return "border-emerald-400/20";
    case "no":
      return "border-red-400/20";
    default:
      return "border-amber-400/20";
  }
}

function FactorRow({ factor, index }) {
  const tone = getScoreTone(factor.score);

  return (
    <div
      tabIndex={0}
      className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-4 outline-none transition focus-visible:ring-2 focus-visible:ring-amber-300/50"
      style={{ animationDelay: `${index * 120}ms` }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-white">{factor.name}</p>
        <p dir="ltr" className={`text-sm font-semibold ${tone.text}`}>
          {factor.score}%
        </p>
      </div>

      <progress
        max="100"
        value={factor.score}
        aria-label={`${factor.name}: ${factor.score} percent`}
        className="sr-only"
      />

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-700 ${tone.text.replace("text-", "bg-")}`}
          style={{ width: `${factor.score}%` }}
        />
      </div>

      <p className="mt-3 text-xs leading-6 text-mist-200">{factor.description}</p>
    </div>
  );
}

export default function AIConfidenceScore({ confidenceData, isLoading, verdict }) {
  if (isLoading && !confidenceData) {
    return (
      <section dir="rtl" className={`rounded-[2rem] border ${getVerdictAccent(verdict)} bg-ink-900/80 p-5 text-right shadow-glow`}>
        <p className="text-xs tracking-[0.16em] text-mist-300">Confidence Score</p>
        <h3 className="mt-2 font-display text-3xl text-white">مؤشر الثقة بالتوصية</h3>
        <div className="mt-5 animate-pulse space-y-4">
          <div className="h-5 w-40 rounded-full bg-white/10" />
          <div className="h-3 rounded-full bg-white/10" />
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-3 rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-4">
                <div className="h-4 w-32 rounded-full bg-white/10" />
                <div className="h-2 rounded-full bg-white/10" />
                <div className="h-4 w-full rounded-full bg-white/10" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!confidenceData) {
    return (
      <section dir="rtl" className={`rounded-[2rem] border ${getVerdictAccent(verdict)} bg-ink-900/80 p-5 text-right shadow-glow`}>
        <p className="text-xs tracking-[0.16em] text-mist-300">Confidence Score</p>
        <h3 className="mt-2 font-display text-3xl text-white">مؤشر الثقة بالتوصية</h3>
        <p className="mt-4 text-sm leading-8 text-mist-200">شغّل تحليل الذكاء الاصطناعي لعرض مستوى الثقة والعوامل التي تدعمه.</p>
      </section>
    );
  }

  const overallTone = getScoreTone(confidenceData.score);

  return (
    <section dir="rtl" className={`rounded-[2rem] border ${getVerdictAccent(verdict)} bg-ink-900/80 p-5 text-right shadow-glow`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs tracking-[0.16em] text-mist-300">Confidence Score</p>
          <h3 className="mt-2 font-display text-3xl text-white">مؤشر الثقة بالتوصية</h3>
          <p className="mt-2 text-sm leading-7 text-mist-200">هذا المؤشر مأخوذ من تحليل الذكاء الاصطناعي نفسه ويعبّر عن مدى موثوقية الحكم المختصر والأسباب التي تدعمه.</p>
        </div>
        <div className={`inline-flex items-center gap-3 rounded-full border px-4 py-2 ${overallTone.chip}`}>
          <span dir="ltr" className={`font-display text-2xl ${overallTone.text}`}>{confidenceData.score}%</span>
          <span className="text-sm">{confidenceData.label || overallTone.label}</span>
        </div>
      </div>

      <div className="mt-5">
        <progress
          max="100"
          value={confidenceData.score}
          aria-label={`Overall confidence: ${confidenceData.score} percent`}
          className="sr-only"
        />
        <div className="h-4 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${overallTone.fill} transition-all duration-700`}
            style={{ width: `${confidenceData.score}%` }}
          />
        </div>
      </div>

      <div className="mt-6 space-y-3">
        <p className="text-sm font-semibold text-white">لماذا هذه الدرجة؟</p>
        <div className="grid gap-3 md:grid-cols-2">
          {confidenceData.factors?.map((factor, index) => (
            <FactorRow key={`${factor.name}-${index}`} factor={factor} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

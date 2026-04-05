function getVerdictPresentation(verdict) {
  switch (verdict) {
    case "yes":
      return {
        icon: "✓",
        title: "نعم، الاستثمار مناسب",
        tone: "text-emerald-300",
      };
    case "no":
      return {
        icon: "✕",
        title: "لا، الاستثمار غير مناسب حاليا",
        tone: "text-rose-300",
      };
    default:
      return {
        icon: "!",
        title: "ربما، القرار يحتاج مراجعة إضافية",
        tone: "text-amber-300",
      };
  }
}

export default function AIAdvisor({
  verdict,
  verdictReason,
  verdictLoading,
  verdictError,
  hasRequested,
  onRequest,
  onRetry,
  disabled,
}) {
  const presentation = getVerdictPresentation(verdict);

  return (
    <section dir="rtl" className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-ink-900 via-ink-800 to-cobalt-700/50 p-5 text-right shadow-glow">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.16em] text-amber-300">المستشار الذكي</p>
          <h3 className="mt-2 font-display text-3xl text-white">توصية مبسطة لصاحب المنزل</h3>
        </div>
        {verdictLoading ? <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-mist-200">جاري إصدار الحكم...</span> : null}
      </div>

      <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-black/20 p-4">
        {disabled ? (
          <p className="min-h-[9rem] text-sm leading-8 text-mist-100">
            المستشار الذكي متوقف حاليا في هذا الاختبار المحلي، لكن نتائج الجدوى والرسوم البيانية ما زالت متاحة.
          </p>
        ) : !hasRequested ? (
          <div className="min-h-[9rem] space-y-4">
            <p className="text-sm leading-8 text-mist-100">
              عند الضغط على الزر سيتم طلب حكم سريع ومختصر من الذكاء الاصطناعي مع استشارة مفصلة في الصندوق الثاني.
            </p>
            <button
              type="button"
              onClick={onRequest}
              className="rounded-full border border-amber-300/30 bg-amber-400/10 px-5 py-3 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/20"
            >
              ابدأ التحليل الذكي
            </button>
          </div>
        ) : verdictError ? (
          <div className="min-h-[9rem] space-y-4">
            <p className="text-sm leading-8 text-mist-100">{verdictError}</p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white"
            >
              أعد المحاولة
            </button>
          </div>
        ) : verdict ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={`text-2xl font-display ${presentation.tone}`}>
                  <span className="ml-2 inline-block text-3xl align-middle">{presentation.icon}</span>
                  {presentation.title}
                </p>
                <p className="mt-3 text-sm leading-8 text-mist-100">{verdictReason}</p>
              </div>
            </div>
            <p className="text-xs text-mist-300">هذه التوصية السريعة تعطي الحكم المباشر، أما تفاصيل الثقة والعوامل فتظهر أدناه.</p>
          </div>
        ) : (
          <p className="min-h-[9rem] text-sm leading-8 text-mist-100">تعذر حساب الحكم المختصر حاليا.</p>
        )}
      </div>
    </section>
  );
}

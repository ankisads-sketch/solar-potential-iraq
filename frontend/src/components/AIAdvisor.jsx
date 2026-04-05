export default function AIAdvisor({ advice, isStreaming, error, onRetry, disabled }) {
  return (
    <section dir="rtl" className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-ink-900 via-ink-800 to-cobalt-700/50 p-5 text-right shadow-glow">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.16em] text-amber-300">المستشار الذكي</p>
          <h3 className="mt-2 font-display text-3xl text-white">توصية مبسطة لصاحب المنزل</h3>
        </div>
        {isStreaming ? <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-mist-200">جاري الكتابة...</span> : null}
      </div>
      <div className="mt-5 rounded-[1.5rem] border border-white/10 bg-black/20 p-4">
        {disabled ? (
          <p className="min-h-36 text-sm leading-8 text-mist-100">المستشار الذكي متوقف حالياً في هذا الاختبار المحلي. لكن حسابات الطاقة الشمسية والجدوى والرسوم البيانية تعمل ببيانات حقيقية من الخادم.</p>
        ) : error ? (
          <div className="space-y-3">
            <p className="text-sm leading-8 text-mist-100">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white"
            >
              أعد المحاولة
            </button>
          </div>
        ) : (
          <>
            <div className="max-h-[28rem] min-h-48 overflow-y-auto pr-1">
              <p className="whitespace-pre-wrap break-words text-sm leading-8 text-mist-100">
                {advice || "ستظهر هنا توصية تحليلية مفصلة بعد اكتمال الحساب."}
              </p>
            </div>
            {isStreaming ? <span className="mt-3 inline-block h-5 w-2 animate-pulse bg-amber-400 align-middle" /> : null}
          </>
        )}
      </div>
    </section>
  );
}

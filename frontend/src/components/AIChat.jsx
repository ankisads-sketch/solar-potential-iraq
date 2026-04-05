export default function AIChat({ advice, isStreaming, error, onRetry, disabled }) {
  return (
    <section dir="rtl" className="rounded-[2rem] border border-amber-300/20 bg-amber-900/20 p-5 text-right shadow-lg">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.16em] text-amber-400">محادثة الذكاء الاصطناعي</p>
          <h3 className="mt-2 font-display text-3xl text-amber-100">المحادثة الكاملة</h3>
        </div>
        {isStreaming ? <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs text-amber-200">جاري الكتابة...</span> : null}
      </div>
      <div className="mt-5 rounded-[1.5rem] border border-amber-300/10 bg-amber-950/30 p-4">
        {disabled ? (
          <div className="min-h-36 rounded-lg bg-amber-900/20 p-3 text-sm leading-8 text-amber-100">
            المستشار الذكي متوقف حالياً في هذا الاختبار المحلي. لكن حسابات الطاقة الشمسية والجدوى والرسوم البيانية تعمل ببيانات حقيقية من الخادم.
          </div>
        ) : error ? (
          <div className="space-y-3">
            <div className="rounded-lg bg-red-900/20 p-3 text-sm leading-8 text-red-100">{error}</div>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full border border-amber-300/30 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-300/10"
            >
              أعد المحاولة
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-br-md bg-amber-600/20 px-4 py-3 text-sm leading-8 text-amber-50 shadow-sm">
                <p className="whitespace-pre-wrap break-words">
                  {advice || "ستظهر هنا المحادثة الكاملة مع المستشار الذكي بعد اكتمال الحساب."}
                </p>
              </div>
            </div>
            {isStreaming ? (
              <div className="flex justify-end">
                <div className="flex space-x-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400"></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400" style={{ animationDelay: '0.1s' }}></span>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400" style={{ animationDelay: '0.2s' }}></span>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
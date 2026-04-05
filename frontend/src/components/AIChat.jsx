import { useState } from "react";

function formatTime(timestamp) {
  if (!timestamp) {
    return "";
  }

  return new Date(timestamp).toLocaleTimeString("ar-IQ", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AIChat({
  advice,
  isStreaming,
  error,
  hasRequested,
  messages,
  suggestedFollowUps,
  onRequest,
  onRetry,
  onAsk,
  onClear,
  disabled,
}) {
  const [draft, setDraft] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmed = draft.trim();
    if (!trimmed || isStreaming) {
      return;
    }

    setDraft("");
    await onAsk(trimmed);
  };

  return (
    <section dir="rtl" className="rounded-[2rem] border border-amber-300/20 bg-amber-900/20 p-5 text-right shadow-lg">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.16em] text-amber-400">محادثة الذكاء الاصطناعي</p>
          <h3 className="mt-2 font-display text-3xl text-amber-100">استشارة مفصلة</h3>
        </div>
        {hasRequested ? (
          <button
            type="button"
            onClick={onClear}
            className="rounded-full border border-amber-300/30 px-4 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/10"
          >
            ابدأ من جديد
          </button>
        ) : null}
      </div>

      <div className="mt-5 rounded-[1.5rem] border border-amber-300/10 bg-amber-950/30 p-4">
        {disabled ? (
          <div className="min-h-36 rounded-lg bg-amber-900/20 p-3 text-sm leading-8 text-amber-100">
            المستشار الذكي متوقف حاليا في هذا الاختبار المحلي. لكن حسابات الطاقة الشمسية والجدوى والرسوم البيانية تعمل ببيانات حقيقية من الخادم.
          </div>
        ) : !hasRequested ? (
          <div className="min-h-36 space-y-4 rounded-lg bg-amber-900/20 p-3 text-sm leading-8 text-amber-100">
            <p>لن يتم إرسال أي طلب إلى الذكاء الاصطناعي تلقائيا بعد الحساب.</p>
            <button
              type="button"
              onClick={onRequest}
              className="rounded-full border border-amber-300/30 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-300/10"
            >
              ابدأ الاستشارة الآن
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="max-h-[30rem] space-y-4 overflow-y-auto pr-1">
              {messages.length === 0 && advice ? (
                <div className="flex justify-start">
                  <div className="max-w-[88%] rounded-3xl rounded-tr-md bg-amber-600/20 px-4 py-3 text-sm leading-8 text-amber-50 shadow-sm">
                    <p className="whitespace-pre-wrap break-words">{advice}</p>
                  </div>
                </div>
              ) : null}

              {messages.map((message) => {
                const isAssistant = message.role === "assistant";

                return (
                  <div key={`${message.role}-${message.timestamp}-${message.content.slice(0, 12)}`} className={isAssistant ? "flex justify-start" : "flex justify-end"}>
                    <div
                      className={[
                        "max-w-[88%] rounded-3xl px-4 py-3 text-sm leading-8 shadow-sm",
                        isAssistant
                          ? "rounded-tr-md bg-amber-600/20 text-amber-50"
                          : "rounded-tl-md bg-cobalt-500/25 text-cyan-50",
                      ].join(" ")}
                    >
                      <p className="whitespace-pre-wrap break-words">{message.content}</p>
                      <p className="mt-2 text-[11px] text-white/55">{formatTime(message.timestamp)}</p>
                    </div>
                  </div>
                );
              })}

              {isStreaming ? (
                <div className="flex justify-start">
                  <div className="rounded-3xl rounded-tr-md bg-amber-600/20 px-4 py-3 text-amber-100">
                    <div className="flex space-x-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400"></span>
                      <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400" style={{ animationDelay: "0.1s" }}></span>
                      <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400" style={{ animationDelay: "0.2s" }}></span>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {suggestedFollowUps?.length ? (
              <div className="flex flex-wrap gap-2">
                {suggestedFollowUps.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => onAsk(question)}
                    disabled={isStreaming}
                    className="rounded-full border border-amber-300/25 bg-amber-400/10 px-4 py-2 text-xs text-amber-100 transition hover:bg-amber-300/15 disabled:opacity-60"
                  >
                    {question}
                  </button>
                ))}
              </div>
            ) : null}

            {error ? (
              <div className="space-y-3 rounded-2xl border border-red-500/20 bg-red-900/20 p-3">
                <p className="text-sm leading-7 text-red-100">{error}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="rounded-full border border-amber-300/30 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-300/10"
                >
                  إعادة تحميل الاستشارة
                </button>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="sticky bottom-0 flex flex-col gap-3 rounded-[1.5rem] border border-white/10 bg-ink-950/70 p-3 sm:flex-row sm:items-end">
              <label className="flex-1">
                <span className="mb-2 block text-xs tracking-[0.16em] text-mist-300">اسأل سؤالا إضافيا</span>
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  rows={3}
                  placeholder="مثلا: ماذا يحدث إذا زادت كلفة التركيب أو انخفضت ساعات تشغيل المولدة؟"
                  className="w-full resize-none rounded-2xl border border-white/10 bg-ink-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-mist-300/50 focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20"
                />
              </label>
              <button
                type="submit"
                disabled={isStreaming || !draft.trim()}
                className="rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-ink-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                إرسال السؤال
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}

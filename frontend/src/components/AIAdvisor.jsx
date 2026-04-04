export default function AIAdvisor({ advice, isStreaming, error, onRetry, disabled }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-ink-900 via-ink-800 to-cobalt-700/50 p-5 shadow-glow">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-amber-300">AI Adviser</p>
          <h3 className="mt-2 font-display text-3xl text-white">A homeowner-ready recommendation</h3>
        </div>
        {isStreaming ? <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-mist-200">Streaming...</span> : null}
      </div>
      <div className="mt-5 min-h-36 rounded-[1.5rem] border border-white/10 bg-black/20 p-4 text-sm leading-7 text-mist-100">
        {disabled ? (
          <p>AI adviser is disabled for this local test. Solar production, ROI, and charts are still using live backend calculations.</p>
        ) : error ? (
          <div className="space-y-3">
            <p>{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white"
            >
              Retry AI Advice
            </button>
          </div>
        ) : (
          <>
            <p>{advice || "We’ll stream a practical recommendation here as soon as your calculation finishes."}</p>
            {isStreaming ? <span className="inline-block h-5 w-2 animate-pulse bg-amber-400 align-middle" /> : null}
          </>
        )}
      </div>
    </section>
  );
}

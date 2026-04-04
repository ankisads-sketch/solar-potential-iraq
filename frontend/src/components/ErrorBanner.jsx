const ERROR_HELP = {
  ADDRESS_NOT_FOUND: "Try a more specific neighborhood, district, or city name.",
  PVWATTS_ERROR: "NREL is having trouble right now. Use retry in a few seconds.",
  NETWORK_ERROR: "Check your internet connection and backend URL, then try again.",
  VALIDATION_ERROR: "Review the highlighted form values and try again.",
};

export default function ErrorBanner({ error, onRetry }) {
  if (!error) {
    return null;
  }

  const helper = ERROR_HELP[error.code] || "Please try again.";

  return (
    <div className="rounded-3xl border border-rose-400/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-100 shadow-glow">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-white">{error.error || "Something went wrong."}</p>
          <p className="mt-1 text-rose-100/80">{helper}</p>
        </div>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-full border border-rose-200/30 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-white transition hover:bg-white/10"
          >
            Retry
          </button>
        ) : null}
      </div>
    </div>
  );
}

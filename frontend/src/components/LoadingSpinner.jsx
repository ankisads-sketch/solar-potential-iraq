export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center rounded-[2rem] border border-white/10 bg-white/5 px-6 py-10 text-center shadow-glow">
      <div className="relative mb-5 h-20 w-20">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-amber-400/30 border-t-amber-400" />
        <div className="absolute inset-[18px] rounded-full bg-amber-400/90 blur-sm" />
      </div>
      <p className="font-display text-2xl text-white">Calculating solar potential...</p>
      <p className="mt-2 max-w-md text-sm text-mist-200">
        We&apos;re matching your roof assumptions with Baghdad-ready solar and generator economics.
      </p>
    </div>
  );
}

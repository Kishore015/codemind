export function LoadingSkeleton() {
  return (
    <div className="w-full space-y-8 animate-in fade-in duration-500">
      {/* Quick facts bar skeleton */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-slate-900/50 border border-slate-800/50 animate-pulse" />
        ))}
      </div>

      {/* Summary skeleton */}
      <div className="rounded-3xl bg-slate-900/50 border border-slate-800/50 p-8 space-y-4 animate-pulse">
        <div className="h-4 w-32 rounded-full bg-slate-800" />
        <div className="space-y-2">
          <div className="h-4 w-full rounded-full bg-slate-800" />
          <div className="h-4 w-5/6 rounded-full bg-slate-800" />
        </div>
      </div>

      {/* Section cards skeleton */}
      {[1, 2].map((i) => (
        <div key={i} className="rounded-2xl bg-slate-900/50 border border-slate-800/50 p-8 space-y-6 animate-pulse">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-slate-800" />
            <div className="h-6 w-48 rounded-full bg-slate-800" />
          </div>
          <div className="space-y-3">
            <div className="h-3 w-full rounded-full bg-slate-800" />
            <div className="h-3 w-full rounded-full bg-slate-800" />
            <div className="h-3 w-4/5 rounded-full bg-slate-800" />
            <div className="h-3 w-3/4 rounded-full bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}

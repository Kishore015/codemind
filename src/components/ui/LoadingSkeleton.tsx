export function LoadingSkeleton() {
  return (
    <div className="w-full animate-pulse space-y-6">
      {/* Quick facts bar skeleton */}
      <div className="flex gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-14 flex-1 rounded-xl bg-slate-800" />
        ))}
      </div>

      {/* Summary skeleton */}
      <div className="rounded-xl bg-slate-800 p-6 space-y-3">
        <div className="h-4 w-1/3 rounded bg-slate-700" />
        <div className="h-3 rounded bg-slate-700" />
        <div className="h-3 w-5/6 rounded bg-slate-700" />
      </div>

      {/* Section cards skeleton */}
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-xl bg-slate-800 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-slate-700" />
            <div className="h-5 w-40 rounded bg-slate-700" />
          </div>
          <div className="space-y-2">
            <div className="h-3 rounded bg-slate-700" />
            <div className="h-3 w-4/5 rounded bg-slate-700" />
            <div className="h-3 w-3/4 rounded bg-slate-700" />
            <div className="h-3 w-5/6 rounded bg-slate-700" />
          </div>
        </div>
      ))}
    </div>
  );
}

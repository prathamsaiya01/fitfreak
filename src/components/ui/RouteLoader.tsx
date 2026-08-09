export function RouteLoader() {
  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="glass-card p-8 sm:p-10 animate-pulse">
          <div className="h-8 w-56 rounded-xl bg-white/10 mb-4" />
          <div className="h-4 w-80 max-w-full rounded-xl bg-white/5 mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="h-36 rounded-3xl bg-white/[0.04]" />
            <div className="h-36 rounded-3xl bg-white/[0.04]" />
            <div className="h-36 rounded-3xl bg-white/[0.04]" />
          </div>
        </div>
      </div>
    </div>
  );
}

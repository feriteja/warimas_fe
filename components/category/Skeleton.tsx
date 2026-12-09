const SkeletonCard = () => (
  <div className="h-48 animate-pulse rounded-2xl border border-border/70 bg-card p-5">
    <div className="mb-4 flex items-center justify-between">
      <div className="h-11 w-11 rounded-2xl bg-muted" />
      <div className="h-8 w-8 rounded-full bg-surface-subtle" />
    </div>
    <div className="mb-3 h-5 w-3/4 rounded-lg bg-muted" />
    <div className="flex flex-wrap gap-2">
      <div className="h-6 w-16 rounded-full bg-surface-subtle" />
      <div className="h-6 w-20 rounded-full bg-surface-subtle" />
      <div className="h-6 w-14 rounded-full bg-surface-subtle" />
    </div>
  </div>
);

export default SkeletonCard;

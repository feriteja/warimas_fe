export default function ProductSkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-4 border-b border-border/70 p-4">
      <div className="h-14 w-14 rounded-xl bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-52 rounded bg-muted" />
        <div className="h-3 w-36 rounded bg-surface-subtle" />
      </div>
      <div className="h-6 w-20 rounded-full bg-muted" />
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
}

export default function StatCard({ title, value }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-[0_1px_2px_rgba(20,33,26,0.03)]">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
        {value}
      </p>
    </div>
  );
}

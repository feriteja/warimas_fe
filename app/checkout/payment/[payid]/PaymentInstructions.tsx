export function PaymentInstructions({
  instructions,
}: {
  instructions?: string[];
}) {
  if (!instructions || instructions.length === 0) return null;

  return (
    <section className="rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)]">
      <h3 className="mb-4 text-base font-bold text-foreground">
        Petunjuk Pembayaran
      </h3>
      <ol className="space-y-3.5">
        {instructions.map((step, i) => (
          <li key={i} className="flex items-start gap-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-primary tabular-nums">
              {i + 1}
            </span>
            <p
              className="text-sm leading-relaxed text-muted-foreground"
              dangerouslySetInnerHTML={{ __html: step }}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}

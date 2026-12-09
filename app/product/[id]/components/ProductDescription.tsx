interface ProductDescriptionProps {
  description: string;
}

export function ProductDescription({ description }: ProductDescriptionProps) {
  return (
    <section
      aria-labelledby="product-description-heading"
      className="mt-8 rounded-3xl border border-border/80 bg-card p-6 shadow-[0_1px_3px_rgba(20,33,26,0.04)] sm:p-8"
    >
      <div className="max-w-3xl">
        <div className="mb-4 flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-6 w-1.5 rounded-full bg-primary"
          />
          <h2
            id="product-description-heading"
            className="text-lg font-extrabold tracking-tight text-foreground"
          >
            Deskripsi Produk
          </h2>
        </div>
        <div className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          <p className="whitespace-pre-line">
            {description || "Belum ada deskripsi untuk produk ini."}
          </p>
        </div>
      </div>
    </section>
  );
}

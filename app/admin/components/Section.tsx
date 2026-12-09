import { ReactNode } from "react";

interface SectionProps {
  title: string;
  children: ReactNode;
}

export default function Section({ title, children }: SectionProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-base font-bold tracking-tight text-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

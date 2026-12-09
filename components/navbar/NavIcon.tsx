import React from "react";

export default function NavIcon({
  icon,
  count,
  onClick,
  label,
  asDiv = false,
}: {
  icon: React.ReactNode;
  count?: number;
  onClick?: () => void;
  label: string;
  asDiv?: boolean;
}) {
  const badge =
    typeof count === "number" && count > 0 ? (
      <span
        aria-label={`${count} item`}
        className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-coral px-1 text-[10px] font-bold leading-none text-brand-coral-foreground ring-2 ring-card tabular-nums"
      >
        {count > 99 ? "99+" : count}
      </span>
    ) : null;

  const className =
    "relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-foreground/75 transition-colors hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95";

  if (asDiv) {
    return (
      <span title={label} aria-label={label} className={className}>
        {icon}
        {badge}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={className}
    >
      {icon}
      {badge}
    </button>
  );
}

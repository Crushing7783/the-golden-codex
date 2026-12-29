import { Moon, Zap } from "lucide-react";
import type { ReactNode } from "react";

import type { Element } from "@/lib/codex-data";
import type { Rank } from "@/lib/stats";
import { cn } from "@/lib/utils";

/** The archive's mark: an eight-pointed star inside a ring. */
export function Sigil({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className={cn("text-primary", className)}
    >
      <circle cx="24" cy="24" r="22" strokeWidth="1.5" />
      <path d="M24 7l4 13 13 4-13 4-4 13-4-13-13-4 13-4z" strokeWidth="1.5" />
      <path d="M14 14l20 20M34 14L14 34" strokeWidth="0.75" opacity="0.6" />
      <circle cx="24" cy="24" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PageHeader({
  eyebrow,
  title,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
      <div className="min-w-0">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-1 text-4xl text-foreground">{title}</h1>
        {children ? <div className="mt-2 max-w-2xl text-muted-foreground">{children}</div> : null}
      </div>
      {aside}
    </header>
  );
}

export function SectionTitle({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-primary" />
      <h2 className="text-xl text-foreground">{children}</h2>
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
      {note}
    </div>
  );
}

export function SampleTag({ children = "Sample" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-sm border border-dashed border-input px-1.5 text-[0.6875rem] leading-5 font-medium tracking-wider text-muted-foreground uppercase">
      {children}
    </span>
  );
}

export function ElementTag({ element }: { element: Element }) {
  const Icon = element === "Electric" ? Zap : Moon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-sm",
        element === "Electric"
          ? "border-electric/35 bg-electric/10 text-electric"
          : "border-shadow-element/35 bg-shadow-element/10 text-shadow-element",
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {element}
    </span>
  );
}

export function RankSeal({ rank, size = "md" }: { rank: Rank; size?: "sm" | "md" | "lg" }) {
  return (
    <span
      role="img"
      aria-label={`Rank ${rank}`}
      className={cn(
        "relative inline-grid shrink-0 rotate-45 place-items-center border border-primary bg-primary/10",
        size === "sm" && "size-6",
        size === "md" && "size-9",
        size === "lg" && "size-14",
      )}
    >
      <span aria-hidden="true" className="absolute inset-[3px] border border-primary/35" />
      <span
        aria-hidden="true"
        className={cn(
          "-rotate-45 font-display leading-none text-primary",
          size === "sm" && "text-sm",
          size === "md" && "text-lg",
          size === "lg" && "text-3xl",
        )}
      >
        {rank}
      </span>
    </span>
  );
}

/** Change since the previous story point. Renders nothing when there is no earlier point. */
export function Delta({ value }: { value: number | null }) {
  if (value === null) return null;
  if (value === 0) {
    return (
      <span className="text-xs text-muted-foreground/60">
        <span aria-hidden="true">·</span>
        <span className="sr-only">no change</span>
      </span>
    );
  }
  const up = value > 0;
  return (
    <span className={cn("text-xs font-medium tabular-nums", up ? "text-rise" : "text-fall")}>
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      <span className="sr-only">{up ? "up" : "down"}</span> {Math.abs(value)}
    </span>
  );
}

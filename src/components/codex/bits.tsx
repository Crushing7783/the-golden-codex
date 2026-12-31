import {
  Anvil,
  CircleDot,
  Droplet,
  Eye,
  Feather,
  Flame,
  Ghost,
  Layers,
  Leaf,
  Moon,
  Mountain,
  PawPrint,
  Shell,
  Skull,
  Snowflake,
  Sun,
  VenetianMask,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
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

/** Class names are written out in full so the stylesheet can find them. */
export const ELEMENT_STYLES: Record<Element, { icon: LucideIcon; text: string; tint: string }> = {
  Fire: { icon: Flame, text: "text-fire", tint: "border-fire/35 bg-fire/10" },
  Water: { icon: Droplet, text: "text-water", tint: "border-water/35 bg-water/10" },
  Flora: { icon: Leaf, text: "text-flora", tint: "border-flora/35 bg-flora/10" },
  Beast: { icon: PawPrint, text: "text-beast", tint: "border-beast/35 bg-beast/10" },
  Shadow: {
    icon: Moon,
    text: "text-shadow-element",
    tint: "border-shadow-element/35 bg-shadow-element/10",
  },
  Light: {
    icon: Sun,
    text: "text-light-element",
    tint: "border-light-element/35 bg-light-element/10",
  },
  Psychic: { icon: Eye, text: "text-psychic", tint: "border-psychic/35 bg-psychic/10" },
  Qi: { icon: CircleDot, text: "text-qi", tint: "border-qi/35 bg-qi/10" },
  Arctic: { icon: Snowflake, text: "text-arctic", tint: "border-arctic/35 bg-arctic/10" },
  Ghost: { icon: Ghost, text: "text-ghost", tint: "border-ghost/35 bg-ghost/10" },
  Aero: { icon: Wind, text: "text-aero", tint: "border-aero/35 bg-aero/10" },
  Ground: { icon: Layers, text: "text-ground", tint: "border-ground/35 bg-ground/10" },
  Electric: { icon: Zap, text: "text-electric", tint: "border-electric/35 bg-electric/10" },
  Rock: { icon: Mountain, text: "text-rock", tint: "border-rock/35 bg-rock/10" },
  Metal: { icon: Anvil, text: "text-metal", tint: "border-metal/35 bg-metal/10" },
  Toxin: { icon: Skull, text: "text-toxin", tint: "border-toxin/35 bg-toxin/10" },
  Draco: { icon: Shell, text: "text-draco", tint: "border-draco/35 bg-draco/10" },
  Angel: { icon: Feather, text: "text-angel", tint: "border-angel/35 bg-angel/10" },
  Demon: { icon: VenetianMask, text: "text-demon", tint: "border-demon/35 bg-demon/10" },
};

export function ElementTag({ element }: { element: Element }) {
  const { icon: Icon, text, tint } = ELEMENT_STYLES[element];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-sm",
        text,
        tint,
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {element}
    </span>
  );
}

/** Stands where the author's own text will go. */
export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-input p-4">
      <SampleTag>Placeholder</SampleTag>
      <p className="mt-2 text-muted-foreground italic">{children}</p>
    </div>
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

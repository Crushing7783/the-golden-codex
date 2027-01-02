import { Link } from "@tanstack/react-router";
import { Minus, Plus } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  ERAS,
  EVENTS,
  awLabel,
  gapBetween,
  sheetFor,
  thkLabel,
  type Era,
  type TimelineEvent,
} from "@/lib/timeline";
import { cn } from "@/lib/utils";

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Column = { x: number; width: number } & (
  | { event: TimelineEvent; era?: never }
  | { event?: never; era: Era }
);

/** One column per event, spaced wider the more years separate it from the one before. */
function layout(events: TimelineEvent[], zoom: number, showEmptyEras: boolean) {
  const items: ({ event: TimelineEvent; era?: never } | { event?: never; era: Era })[] =
    events.map((event) => ({ event }));

  // A reign with nothing recorded in it still gets a narrow band, in its turn.
  if (showEmptyEras) {
    ERAS.forEach((era, index) => {
      if (EVENTS.some((e) => e.thk?.era === era.id)) return;
      const later = items.findIndex((item) => {
        const id = item.era?.id ?? item.event?.thk?.era;
        return ERAS.findIndex((e) => e.id === id) > index;
      });
      items.splice(later < 0 ? items.length : later, 0, { era });
    });
  }

  const cardWidth = clamp(Math.round(208 * zoom), 112, 340);
  let x = 12;
  const columns: Column[] = items.map((item, i) => {
    const previous = items[i - 1];
    if (previous) {
      const gap =
        previous.event && item.event ? gapBetween(previous.event, item.event) : { thk: 0, aw: 0 };
      const years = Math.abs(gap.thk ?? gap.aw ?? 0);
      x += Math.max(16, Math.round((32 + 24 * Math.log2(1 + years)) * zoom));
    }
    const width = item.event ? cardWidth : Math.round(cardWidth / 2);
    const column = { ...item, x, width };
    x += width;
    return column;
  });

  return { columns, width: x + 12 };
}

const years = (n: number) => `${n > 0 ? "+" : ""}${n} ${Math.abs(n) === 1 ? "year" : "years"}`;

export function TimelineLanes({
  events,
  view,
  people,
  showEmptyEras,
  selected,
  onSelect,
}: {
  events: TimelineEvent[];
  view: "realms" | "characters";
  people: string[];
  showEmptyEras: boolean;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const scroller = useRef<HTMLDivElement>(null);
  /** The point that should stay still while zooming. */
  const anchor = useRef<{ at: number; share: number } | null>(null);
  const { columns, width } = layout(events, zoom, showEmptyEras);

  const zoomTo = (factor: (z: number) => number, clientX?: number) => {
    const el = scroller.current;
    if (el) {
      const at = clientX == null ? el.clientWidth / 2 : clientX - el.getBoundingClientRect().left;
      anchor.current = { at, share: (el.scrollLeft + at) / el.scrollWidth };
    }
    setZoom((z) => clamp(factor(z), MIN_ZOOM, MAX_ZOOM));
  };

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !anchor.current) return;
    el.scrollLeft = anchor.current.share * el.scrollWidth - anchor.current.at;
    anchor.current = null;
  }, [zoom]);

  // Pinch and Ctrl + scroll zoom the lanes; plain scrolling is left alone.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      zoomTo((z) => z * Math.exp(-clamp(dy, -50, 50) * 0.005), e.clientX);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const card = (column: Column, realm: "thk" | "aw") => {
    const event = column.event;
    if (!event) return null;
    const date = realm === "thk" ? thkLabel(event.thk) : awLabel(event.aw);
    return (
      <button
        key={event.id}
        type="button"
        onClick={() => onSelect(event.id)}
        aria-label={`${event.title}, ${date ?? `no ${realm === "thk" ? "THK" : "Ellasium"} date`}`}
        style={{ left: column.x, width: column.width }}
        className={cn(
          "absolute top-0 h-24 overflow-hidden rounded-md border bg-card px-3 py-2 text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-ring",
          event.status === "draft" ? "border-dashed border-input" : "border-primary/55",
          !date && "bg-transparent text-muted-foreground",
          selected === event.id && "border-primary bg-primary/10",
        )}
      >
        <span className="flex items-baseline justify-between gap-2">
          <span
            className={cn(
              "truncate font-display",
              date ? "text-lg text-primary" : "text-sm italic",
            )}
          >
            {date ?? "Date not set"}
          </span>
          {event.status === "draft" ? <span className="eyebrow shrink-0">Draft</span> : null}
        </span>
        <span className="line-clamp-2 text-sm leading-snug">{event.title}</span>
      </button>
    );
  };

  const gaps = (realm: "thk" | "aw") =>
    columns.map((column, i) => {
      const previous = columns[i - 1];
      if (!previous?.event || !column.event) return null;
      const n = gapBetween(previous.event, column.event)[realm];
      const start = previous.x + previous.width;
      if (n === null || column.x - start < 60) return null;
      return (
        <span
          key={column.event.id}
          style={{ left: start, width: column.x - start }}
          className="absolute top-9 border-t border-dashed pt-1 text-center text-xs text-muted-foreground"
        >
          {years(n)}
        </span>
      );
    });

  const bands = ERAS.flatMap((era) => {
    const inside = columns.filter((c) => (c.era?.id ?? c.event?.thk?.era) === era.id);
    const first = inside[0];
    const last = inside[inside.length - 1];
    if (!first || !last) return [];
    return [{ era, left: first.x - 6, width: last.x + last.width - first.x + 12 }];
  });

  const labels: { key: string; height: string; label: ReactNode }[] =
    view === "realms"
      ? [
          { key: "thk", height: "h-36", label: <LaneName name="THK" note="Imperial reigns" /> },
          { key: "link", height: "h-6", label: null },
          { key: "aw", height: "h-28", label: <LaneName name="Ellasium" note="AW" /> },
        ]
      : [
          { key: "dates", height: "h-14", label: <span className="eyebrow">Character</span> },
          ...people.map((name) => {
            const sheet = sheetFor(name);
            return {
              key: name,
              height: "h-16",
              label: sheet ? (
                <Link
                  to="/characters/$characterId"
                  params={{ characterId: sheet.id }}
                  className="truncate hover:text-primary hover:underline"
                >
                  {name}
                </Link>
              ) : (
                <span className="truncate">{name}</span>
              ),
            };
          }),
        ];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Dashed outline means draft. Pinch or Ctrl + scroll to zoom.
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom out"
            disabled={zoom <= MIN_ZOOM}
            onClick={() => zoomTo((z) => z / 1.25)}
          >
            <Minus aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            aria-label="Reset zoom"
            className="w-16 tabular-nums"
            onClick={() => zoomTo(() => 1)}
          >
            {Math.round(zoom * 100)}%
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Zoom in"
            disabled={zoom >= MAX_ZOOM}
            onClick={() => zoomTo((z) => z * 1.25)}
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="plate flex">
        <div className="w-32 shrink-0 border-r py-3">
          {labels.map((row) => (
            <div key={row.key} className={cn("flex flex-col justify-center px-3", row.height)}>
              {row.label}
            </div>
          ))}
        </div>
        <div ref={scroller} className="min-w-0 flex-1 overflow-x-auto py-3">
          <div className="relative min-w-full" style={{ width }}>
            {view === "realms" ? (
              <>
                <div role="group" aria-label="THK lane" className="relative h-36">
                  {bands.map(({ era, left, width: bandWidth }) => (
                    <div
                      key={era.id}
                      style={{ left, width: bandWidth }}
                      className="absolute inset-y-0 rounded-md border border-primary/25 bg-primary/5"
                    >
                      <span className="eyebrow block truncate px-3 pt-2 text-primary">
                        {era.name} era
                      </span>
                    </div>
                  ))}
                  <div className="absolute inset-x-0 top-9 h-24">
                    {columns.map((c) => card(c, "thk"))}
                    {gaps("thk")}
                  </div>
                </div>
                <div aria-hidden="true" className="relative h-6">
                  {columns.map((c) =>
                    c.event ? (
                      <span
                        key={c.event.id}
                        style={{ left: c.x + c.width / 2 }}
                        className="absolute inset-y-0 w-px bg-primary/45"
                      />
                    ) : null,
                  )}
                </div>
                <div role="group" aria-label="Ellasium lane" className="relative h-28">
                  {columns.map((c) => card(c, "aw"))}
                  {gaps("aw")}
                </div>
              </>
            ) : (
              <>
                <div className="relative h-14">
                  {columns.map((c) =>
                    c.event ? (
                      <div
                        key={c.event.id}
                        style={{ left: c.x, width: c.width }}
                        className="absolute top-1 text-center text-sm leading-tight"
                      >
                        <span className="block truncate text-primary">
                          {thkLabel(c.event.thk) ?? "THK not set"}
                        </span>
                        <span className="block truncate text-muted-foreground">
                          {awLabel(c.event.aw) ?? "AW not set"}
                        </span>
                      </div>
                    ) : null,
                  )}
                </div>
                {people.map((name) => (
                  <div key={name} role="group" aria-label={name} className="relative h-16">
                    <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-border" />
                    {columns.map(({ event, x, width: w }) =>
                      event?.characters.includes(name) ? (
                        <button
                          key={event.id}
                          type="button"
                          onClick={() => onSelect(event.id)}
                          style={{ left: x, width: w }}
                          className={cn(
                            "absolute top-2 h-12 rounded-md border bg-card px-2 text-sm leading-tight transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-ring",
                            event.status === "draft"
                              ? "border-dashed border-input"
                              : "border-primary/55",
                            selected === event.id && "border-primary bg-accent",
                          )}
                        >
                          <span className="line-clamp-2">{event.title}</span>
                        </button>
                      ) : null,
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function LaneName({ name, note }: { name: string; note: string }) {
  return (
    <>
      <span className="font-display text-lg">{name}</span>
      <span className="eyebrow">{note}</span>
    </>
  );
}

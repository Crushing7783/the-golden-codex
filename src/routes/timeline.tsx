import { createFileRoute } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { z } from "zod";

import { PageHeader } from "@/components/codex/bits";
import { TimelineLanes } from "@/components/codex/timeline-lanes";
import { TimelinePanel } from "@/components/codex/timeline-panel";
import { WhereIsEveryone } from "@/components/codex/timeline-where";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ARCS, CODEX_NAME } from "@/lib/codex-data";
import {
  ERAS,
  EVENTS,
  filterEvents,
  isPlaced,
  sequence,
  timelineNotes,
  timelinePeople,
  type Realm,
} from "@/lib/timeline";

const TITLE = `Timeline | ${CODEX_NAME}`;
const DESCRIPTION = "Events across THK and Ellasium, in their order.";

const search = z.object({
  view: z.string().default("realms").catch("realms"),
  arc: z.string().default("all").catch("all"),
  era: z.string().default("all").catch("all"),
  character: z.string().default("all").catch("all"),
  place: z.string().default("all").catch("all"),
  event: z.string().default("").catch(""),
  realm: z.string().default("thk").catch("thk"),
  atEra: z.string().default("").catch(""),
  year: z.union([z.number(), z.string()]).default("latest").catch("latest"),
});

export const Route = createFileRoute("/timeline")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: TimelinePage,
});

const VIEWS = [
  ["realms", "Two realms"],
  ["characters", "By character"],
  ["where", "Where is everyone"],
] as const;

const chip =
  "h-9 rounded-sm border px-4 data-[state=on]:border-primary data-[state=on]:bg-primary/15 data-[state=on]:text-foreground";

function TimelinePage() {
  const params = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (next: Partial<typeof params>) =>
    void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true, resetScroll: false });

  const view = params.view === "characters" || params.view === "where" ? params.view : "realms";
  const matching = filterEvents(EVENTS, params);
  const events = sequence(matching);
  const unplaced = matching.filter((e) => !isPlaced(e));
  const filtered = [params.arc, params.era, params.character, params.place].some((v) => v !== "all");
  const notes = timelineNotes(EVENTS);
  const people = timelinePeople();
  const places = [...new Set(EVENTS.map((e) => e.place).filter(Boolean))];

  /** Jumps to "Where is everyone" at the selected event's date. */
  const showWhere = (realm: Realm) => {
    const event = EVENTS.find((e) => e.id === params.event);
    const year = realm === "thk" ? event?.thk?.year : event?.aw;
    set({
      view: "where",
      event: "",
      realm,
      atEra: event?.thk?.era ?? "",
      year: year ?? "latest",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="The archive" title="Timeline">
        <p>Events across THK and Ellasium. Each realm keeps its own dates.</p>
      </PageHeader>

      <ToggleGroup
        type="single"
        aria-label="View"
        value={view}
        onValueChange={(next) => next && set({ view: next })}
        className="flex-wrap justify-start"
      >
        {VIEWS.map(([value, label]) => (
          <ToggleGroupItem key={value} value={value} className={chip}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {view === "where" ? (
        <WhereIsEveryone query={params} onChange={set} onSelect={(event) => set({ event })} />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Filter
              label="Filter by arc"
              all="All arcs"
              value={params.arc}
              onChange={(arc) => set({ arc })}
              options={ARCS.map((a) => [String(a.id), a.name])}
            />
            <Filter
              label="Filter by era"
              all="All eras"
              value={params.era}
              onChange={(era) => set({ era })}
              options={ERAS.map((e) => [e.id, `${e.name} era`])}
            />
            <Filter
              label="Filter by character"
              all="All characters"
              value={params.character}
              onChange={(character) => set({ character })}
              options={people.map((name) => [name, name])}
            />
            <Filter
              label="Filter by place"
              all="All places"
              value={params.place}
              onChange={(place) => set({ place })}
              options={places.map((name) => [name, name])}
            />
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {matching.length} of {EVENTS.length} events
            </p>
            {filtered ? (
              <Button
                variant="link"
                onClick={() => set({ arc: "all", era: "all", character: "all", place: "all" })}
              >
                Clear filters
              </Button>
            ) : null}
          </div>

          {matching.length === 0 ? (
            <p className="plate p-6 text-muted-foreground">No events match these filters.</p>
          ) : (
            <TimelineLanes
              events={events}
              view={view}
              people={params.character === "all" ? people : [params.character]}
              showEmptyEras={!filtered}
              selected={params.event}
              onSelect={(event) => set({ event })}
            />
          )}

          {unplaced.length > 0 ? (
            <section aria-label="Not placed yet" className="plate p-4">
              <h2 className="text-lg">Not placed yet</h2>
              <p className="text-sm text-muted-foreground">No date and no order number.</p>
              <ul className="mt-2">
                {unplaced.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => set({ event: e.id })}
                      className="text-primary underline underline-offset-4"
                    >
                      {e.title}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {notes.length > 0 ? (
            <ul aria-label="Date warnings" className="plate divide-y">
              {notes.map((text) => (
                <li key={text} className="flex gap-3 px-4 py-3 text-sm">
                  <TriangleAlert aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
                  {text}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}

      <TimelinePanel
        event={EVENTS.find((e) => e.id === params.event)}
        onClose={() => set({ event: "" })}
        onWhere={showWhere}
      />
    </div>
  );
}

function Filter({
  label,
  all,
  value,
  onChange,
  options,
}: {
  label: string;
  all: string;
  value: string;
  onChange: (value: string) => void;
  options: string[][];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="h-10 w-44 bg-card/60">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{all}</SelectItem>
        {options.map(([id = "", name]) => (
          <SelectItem key={id} value={id}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

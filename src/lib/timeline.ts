/**
 * Dates and ordering for the timeline. THK and Ellasium time run unevenly against
 * each other, so nothing here ever works out one realm's date from the other's.
 */
import eraList from "@/data/eras.json";
import eventList from "@/data/timeline.json";
import { CHARACTERS } from "@/lib/codex-data";
import { plain } from "@/lib/moves";

/** An Emperor's reign, with its own year count. The file lists them oldest first. */
export type Era = { id: string; name: string };

export type ThkDate = { era: string; year: number };

export type TimelineEvent = {
  id: string;
  title: string;
  arc: number;
  /** A chapter id from story.json, or null while not set. */
  chapter: string | null;
  status: "draft" | "confirmed";
  thk: ThkDate | null;
  /** Ellasium year (AW). */
  aw: number | null;
  /** Places an event against others when they share no date. */
  order?: number | null;
  place: string;
  characters: string[];
};

export type Realm = "thk" | "ellasium";

export const ERAS: Era[] = eraList;
export const EVENTS = eventList as unknown as TimelineEvent[];

const compareThk = (a: ThkDate, b: ThkDate, eras: Era[]) =>
  eras.findIndex((e) => e.id === a.era) - eras.findIndex((e) => e.id === b.era) || a.year - b.year;

export const thkLabel = (date: ThkDate | null, eras: Era[] = ERAS) =>
  date ? `${eras.find((e) => e.id === date.era)?.name ?? date.era} ${date.year}` : null;

export const awLabel = (year: number | null) => (year == null ? null : `${year} AW`);

export const isPlaced = (e: TimelineEvent) => !!e.thk || e.aw != null || e.order != null;

/**
 * Below 0 when a comes first, above 0 when b does, 0 when the files do not say.
 * THK dates decide first, then Ellasium years, then order numbers.
 */
function relation(a: TimelineEvent, b: TimelineEvent, eras: Era[]) {
  const thk = a.thk && b.thk ? compareThk(a.thk, b.thk, eras) : 0;
  const aw = a.aw != null && b.aw != null ? a.aw - b.aw : 0;
  const order = a.order != null && b.order != null ? a.order - b.order : 0;
  return thk || aw || order;
}

/** Placed events, earliest first. */
export function sequence(events: TimelineEvent[], eras: Era[] = ERAS) {
  const left = events.filter(isPlaced);
  const result: TimelineEvent[] = [];
  while (left.length > 0) {
    const ready = left.filter((b) => left.every((a) => relation(a, b, eras) >= 0));
    // Nothing is "ready" only when dates contradict each other; keep going regardless.
    const next = [...(ready.length ? ready : left)].sort(
      (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || 0,
    )[0] as TimelineEvent;
    result.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return result;
}

/** Things in the data the author should look at. They are reported, never fixed. */
export function timelineNotes(events: TimelineEvent[], eras: Era[] = ERAS) {
  const notes: string[] = [];
  events.forEach((a, i) => {
    for (const b of events.slice(i + 1)) {
      if (a.thk && b.thk && a.aw != null && b.aw != null) {
        if (compareThk(a.thk, b.thk, eras) * (a.aw - b.aw) < 0) {
          notes.push(`THK and Ellasium dates put “${a.title}” and “${b.title}” in opposite order.`);
        }
      }
      const shared =
        (a.thk && b.thk) || (a.aw != null && b.aw != null) || (a.order != null && b.order != null);
      if (isPlaced(a) && isPlaced(b) && !shared) {
        notes.push(
          `“${a.title}” and “${b.title}” share no date or order number, so which came first is not known.`,
        );
      }
    }
  });
  return notes;
}

/**
 * The latest event a character is known to have been in by a date in one realm.
 * An event with no date in that realm counts only if it is known to come before
 * an event that does fall on or before the date.
 */
export function lastSeen(
  name: string,
  when: { realm: "thk"; date: ThkDate } | { realm: "ellasium"; year: number },
  events: TimelineEvent[] = EVENTS,
  eras: Era[] = ERAS,
): TimelineEvent | null {
  const against = (e: TimelineEvent) => {
    if (when.realm === "thk") return e.thk ? compareThk(e.thk, when.date, eras) : null;
    return e.aw != null ? e.aw - when.year : null;
  };
  const ordered = sequence(events, eras);
  const known = ordered.filter((e) => (against(e) ?? 1) <= 0);
  for (const e of [...ordered].reverse()) {
    if (against(e) === null && known.some((k) => relation(e, k, eras) < 0)) known.push(e);
  }
  const wanted = plain(name);
  return (
    ordered.filter((e) => known.includes(e) && e.characters.some((c) => plain(c) === wanted)).pop() ??
    null
  );
}

/** Everyone with a sheet, then anyone else the events name. */
export function timelinePeople(events: TimelineEvent[] = EVENTS) {
  const names = [...CHARACTERS.map((c) => c.name), ...events.flatMap((e) => e.characters)];
  return names.filter((name, i) => names.findIndex((n) => plain(n) === plain(name)) === i);
}

export const sheetFor = (name: string) => CHARACTERS.find((c) => plain(c.name) === plain(name));

export type Filters = { arc: string; era: string; character: string; place: string };

export function filterEvents(events: TimelineEvent[], f: Filters) {
  return events.filter(
    (e) =>
      (f.arc === "all" || String(e.arc) === f.arc) &&
      (f.era === "all" || e.thk?.era === f.era) &&
      (f.character === "all" || e.characters.includes(f.character)) &&
      (f.place === "all" || e.place === f.place),
  );
}

/** Years between neighbours, each counted inside its own realm. */
export function gapBetween(a: TimelineEvent, b: TimelineEvent) {
  return {
    thk: a.thk && b.thk && a.thk.era === b.thk.era ? b.thk.year - a.thk.year : null,
    aw: a.aw != null && b.aw != null ? b.aw - a.aw : null,
  };
}

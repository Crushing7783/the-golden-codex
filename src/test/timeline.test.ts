import { describe, expect, it } from "vitest";

import { ARCS } from "@/lib/codex-data";
import {
  ERAS,
  EVENTS,
  lastSeen,
  sequence,
  timelineNotes,
  type TimelineEvent,
} from "@/lib/timeline";

const eras = [
  { id: "before", name: "Before" },
  { id: "yu", name: "Yu" },
];

const event = (id: string, extra: Partial<TimelineEvent>): TimelineEvent => ({
  id,
  title: id,
  arc: 1,
  chapter: null,
  status: "draft",
  thk: null,
  aw: null,
  place: id,
  characters: ["Wukong"],
  ...extra,
});

const first = event("first", { thk: { era: "yu", year: 1314 }, aw: 140, order: 10 });
const second = event("second", { thk: { era: "yu", year: 1334 }, aw: 142, order: 20 });
const ids = (events: TimelineEvent[]) => sequence(events, eras).map((e) => e.id);

describe("timeline rules", () => {
  it("moves an event when its year changes", () => {
    expect(ids([second, first])).toEqual(["first", "second"]);
    const moved = { ...first, thk: { era: "yu", year: 1340 } };
    expect(ids([moved, second])).toEqual(["second", "first"]);
  });

  it("orders earlier reigns first whatever their year count", () => {
    const old = event("old", { thk: { era: "before", year: 2000 } });
    expect(ids([first, old])).toEqual(["old", "first"]);
  });

  it("places an undated event by its order number", () => {
    expect(ids([first, second, event("middle", { order: 15 })])).toEqual([
      "first",
      "middle",
      "second",
    ]);
  });

  it("never works out one realm's date from the other", () => {
    const onlyThk = event("thk-only", { thk: { era: "yu", year: 1324 }, order: 15 });
    const events = [first, onlyThk, second];
    // Nothing says it happened by 141 AW, so it does not count in Ellasium.
    expect(lastSeen("Wukong", { realm: "ellasium", year: 141 }, events, eras)?.id).toBe("first");
    // Known to come before a 142 AW event, so by then it counts.
    expect(
      lastSeen("Wukong", { realm: "thk", date: { era: "yu", year: 1330 } }, events, eras)?.id,
    ).toBe("thk-only");
  });

  it("says unknown before anything is recorded", () => {
    expect(lastSeen("Wukong", { realm: "ellasium", year: 100 }, [first], eras)).toBeNull();
    expect(lastSeen("Mio", { realm: "ellasium", year: 999 }, [first], eras)).toBeNull();
  });

  it("flags realms that disagree about order instead of fixing them", () => {
    const odd = event("odd", { thk: { era: "yu", year: 1400 }, aw: 100 });
    expect(timelineNotes([first, odd], eras)).toHaveLength(1);
    expect(timelineNotes([first, second], eras)).toEqual([]);
  });
});

// Run after editing timeline.json or eras.json: a failure names the entry that is wrong.
describe("timeline data", () => {
  it("uses real arcs, chapters and eras, with unique ids", () => {
    const chapters = ARCS.flatMap((a) => a.chapterIds);
    for (const e of EVENTS) {
      expect(ARCS.map((a) => a.id), `${e.title} arc`).toContain(e.arc);
      expect(["draft", "confirmed"], `${e.title} status`).toContain(e.status);
      if (e.chapter) expect(chapters, `${e.title} chapter`).toContain(e.chapter);
      if (e.thk) expect(ERAS.map((x) => x.id), `${e.title} era`).toContain(e.thk.era);
    }
    expect(new Set(EVENTS.map((e) => e.id)).size).toBe(EVENTS.length);
  });
});

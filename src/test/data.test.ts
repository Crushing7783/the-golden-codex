import { describe, expect, it } from "vitest";

import {
  ARCS,
  CHARACTERS,
  ELEMENTS,
  MATCHUPS,
  MOVES,
  OTHER_PEOPLE,
  RECORDED_CHAPTER_ID,
  RELATIONSHIPS,
} from "@/lib/codex-data";

// Run after editing anything in src/data: a failure names the entry that is wrong.
const chapterIds = ARCS.flatMap((a) => a.chapterIds);
const elements: readonly string[] = ELEMENTS;

describe("data files", () => {
  it("characters use real moves, elements and chapters, with six stats from 0 to 20", () => {
    const moveIds = MOVES.map((m) => m.id);
    for (const c of CHARACTERS) {
      for (const id of c.moves) expect(moveIds, `${c.name} move`).toContain(id);
      for (const e of c.affinities) expect(elements, `${c.name} affinity`).toContain(e);
      for (const [chapter, row] of Object.entries(c.history)) {
        expect(chapterIds, `${c.name} chapter`).toContain(chapter);
        expect(row, `${c.name} ${chapter}`).toHaveLength(6);
        for (const n of row) expect(n >= 0 && n <= 20, `${c.name} ${chapter}: ${n}`).toBe(true);
      }
    }
  });

  it("moves and matchups use real elements", () => {
    for (const m of MOVES) expect(elements, m.name).toContain(m.element);
    expect(MATCHUPS.map((m) => m.name).sort()).toEqual([...ELEMENTS].sort());
    for (const m of MATCHUPS)
      for (const e of [...m.strongAgainst, ...m.weakAgainst, ...m.noEffectOn])
        expect(elements, `${m.name} matchup`).toContain(e);
  });

  it("relationships name known people, and the recorded chapter exists", () => {
    const people = [...CHARACTERS.map((c) => c.id), ...Object.keys(OTHER_PEOPLE)];
    for (const r of RELATIONSHIPS) {
      expect(people).toContain(r.a);
      expect(people).toContain(r.b);
    }
    expect(chapterIds).toContain(RECORDED_CHAPTER_ID);
    expect(new Set(chapterIds).size).toBe(chapterIds.length);
  });
});

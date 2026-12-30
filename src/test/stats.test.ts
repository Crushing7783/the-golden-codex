import { describe, expect, it } from "vitest";

import { ARCS, CHARACTERS, RECORDED_CHAPTER } from "@/lib/codex-data";
import { DEFAULT_RANK_BANDS, pointsFor, rankFor, statsAt, totalOf } from "@/lib/stats";
import { withChapterAdded } from "@/lib/story";

const counts = ARCS.map((a) => a.chapters);

describe("character stats", () => {
  it("totals the current stats out of 120", () => {
    const totals = CHARACTERS.map((c) => totalOf(statsAt(c, RECORDED_CHAPTER)));

    expect(totals).toEqual([62, 58, 58]);
  });

  it("ranks a total of 62 as B", () => {
    expect(rankFor(62)).toBe("B");
  });

  it("follows the cut-offs when they are changed", () => {
    const stricter = DEFAULT_RANK_BANDS.map((b) => (b.rank === "B" ? { ...b, min: 70 } : b));

    expect(rankFor(62, stricter)).toBe("C");
  });

  it("marks every value before the current chapter as a sample", () => {
    const real = pointsFor("chapter", counts).filter((p) => !p.isSample);

    expect(real.map((p) => p.ref)).toEqual([{ arc: 2, chapter: 5 }]);
  });
});

describe("chapters", () => {
  it("has 13 chapters in the first arc and 5 in the second", () => {
    const chapters = pointsFor("chapter", counts);

    expect(chapters.filter((p) => p.ref.arc === 1)).toHaveLength(13);
    expect(chapters.filter((p) => p.ref.arc === 2)).toHaveLength(5);
  });

  it("adds a chapter to one arc and keeps the others as they were", () => {
    expect(withChapterAdded(counts, 2)).toEqual([13, 6]);
    expect(withChapterAdded(counts, 1)).toEqual([14, 5]);
  });

  it("gives a new chapter the stats from the one before it", () => {
    for (const c of CHARACTERS) {
      expect(statsAt(c, { arc: 2, chapter: 6 })).toEqual(statsAt(c, { arc: 2, chapter: 5 }));
      expect(statsAt(c, { arc: 1, chapter: 14 })).toEqual(statsAt(c, { arc: 1, chapter: 13 }));
    }
  });
});

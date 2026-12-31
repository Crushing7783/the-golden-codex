import { describe, expect, it } from "vitest";

import { CHARACTERS, relationshipsOf } from "@/lib/codex-data";
import {
  DEFAULT_RANK_BANDS,
  STARTING_OUTLINE,
  pointsFor,
  rankFor,
  statsAt,
  totalOf,
} from "@/lib/stats";
import { withChapterInserted } from "@/lib/story";

const current = { arc: 2, chapter: 5 };

describe("character stats", () => {
  it("totals the current stats out of 120", () => {
    expect(CHARACTERS.map((c) => totalOf(statsAt(c, current)))).toEqual([62, 58, 58]);
  });

  it("uses the AET cut-offs", () => {
    const totals = [89, 88, 75, 74, 60, 59, 45, 44, 20, 19];
    expect(totals.map((t) => rankFor(t)).join("")).toBe("SAABBCCDDE");
  });

  it("follows the cut-offs when they are changed", () => {
    const stricter = DEFAULT_RANK_BANDS.map((b) => (b.rank === "B" ? { ...b, min: 70 } : b));
    expect(rankFor(62, stricter)).toBe("C");
  });

  it("marks every value before the current chapter as a sample", () => {
    const real = pointsFor("chapter", STARTING_OUTLINE).filter((p) => !p.isSample);
    expect(real.map((p) => p.ref)).toEqual([current]);
  });
});

describe("inserting a chapter", () => {
  const outline = withChapterInserted(STARTING_OUTLINE, 1, 3, "added-1");

  it("keeps every existing chapter's stats with that chapter", () => {
    for (const c of CHARACTERS) {
      expect(statsAt(c, { arc: 1, chapter: 7 }, outline)).toEqual(
        statsAt(c, { arc: 1, chapter: 6 }),
      );
      expect(statsAt(c, current, outline)).toEqual(statsAt(c, current));
    }
  });

  it("carries the previous stats into the new chapter", () => {
    for (const c of CHARACTERS) {
      expect(statsAt(c, { arc: 1, chapter: 4 }, outline)).toEqual(
        statsAt(c, { arc: 1, chapter: 3 }),
      );
    }
  });
});

describe("relationships", () => {
  it("show on both sheets with the matching label", () => {
    expect(relationshipsOf("kazama").find((r) => r.id === "wukong")?.bond).toBe("Leader");
    expect(relationshipsOf("wukong").find((r) => r.id === "kazama")?.bond).toBe("Subordinate");
  });
});

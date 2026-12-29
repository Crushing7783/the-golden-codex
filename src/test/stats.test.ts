import { describe, expect, it } from "vitest";

import { CHARACTERS, CURRENT_CHAPTER } from "@/lib/codex-data";
import { DEFAULT_RANK_BANDS, pointsFor, rankFor, statsAt, totalOf } from "@/lib/stats";

describe("character stats", () => {
  it("totals the current stats out of 120", () => {
    const totals = CHARACTERS.map((c) => totalOf(statsAt(c, CURRENT_CHAPTER)));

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
    const real = pointsFor("chapter").filter((p) => !p.isSample);

    expect(real.map((p) => p.chapter)).toEqual([CURRENT_CHAPTER]);
  });
});

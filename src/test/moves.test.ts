import { describe, expect, it } from "vitest";

import { ARCS } from "@/lib/codex-data";
import { filterMoves, movesKnownBy } from "@/lib/moves";
import { chapterNumber, latestOf } from "@/lib/story";

const names = (moves: { name: string }[]) => moves.map((m) => m.name);

describe("moves", () => {
  it("filters by element", () => {
    expect(names(filterMoves("", "toxin"))).toEqual(["Cross Poison", "Hemotoxin", "Spider Web"]);
  });

  it("finds a move by name, with or without its accents", () => {
    expect(names(filterMoves("jinghua", "all"))).toEqual(["Jìnghuà"]);
    expect(names(filterMoves("raiju", "all"))).toEqual(["Raijū"]);
  });

  it("lists the moves each character knows", () => {
    expect(names(movesKnownBy("kazama"))).toEqual(["Sakura Cutter", "Jìnghuà"]);
    expect(names(movesKnownBy("mio"))).toEqual([
      "Shadow Stalk",
      "Cross Poison",
      "Hemotoxin",
      "Spider Web",
    ]);
  });
});

describe("chapter numbers", () => {
  const counts = ARCS.map((a) => a.chapters);

  it("carry on from one arc into the next", () => {
    expect(chapterNumber({ arc: 2, chapter: 1 }, counts)).toBe(14);
    expect(chapterNumber(latestOf(counts), counts)).toBe(18);
  });
});

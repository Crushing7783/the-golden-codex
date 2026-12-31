import { describe, expect, it } from "vitest";

import { filterMoves, movesKnownBy } from "@/lib/moves";
import { STARTING_OUTLINE } from "@/lib/stats";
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
    expect(names(movesKnownBy("kazama"))).toEqual([
      "Sakura Cutter",
      "Jìnghuà",
      "Wijnstok Bind",
      "Schützen",
      "Sleep Powder",
    ]);
    expect(names(movesKnownBy("mio"))).toEqual([
      "Shadow Stalk",
      "Feral Swipe",
      "Cross Poison",
      "Hemotoxin",
      "Spider Web",
    ]);
  });
});

describe("chapter numbers", () => {
  it("carry on from one arc into the next", () => {
    expect(chapterNumber({ arc: 2, chapter: 1 }, STARTING_OUTLINE)).toBe(14);
    expect(chapterNumber(latestOf(STARTING_OUTLINE), STARTING_OUTLINE)).toBe(18);
  });
});

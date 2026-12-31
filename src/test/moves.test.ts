import { describe, expect, it } from "vitest";

import { KNOWN_MOVES, MOVES } from "@/lib/codex-data";
import { filterMoves, movesKnownBy, upgradeConflicts } from "@/lib/moves";
import { STARTING_OUTLINE } from "@/lib/stats";
import { chapterNumber, latestOf } from "@/lib/story";

const names = (moves: { name: string }[]) => moves.map((m) => m.name);

describe("moves", () => {
  it("filters by element", () => {
    const toxin = names(filterMoves("", "toxin"));
    expect(toxin).toContain("Cross Poison");
    expect(toxin).not.toContain("Thunder");
  });

  it("finds a move by name, with or without its accents", () => {
    expect(names(filterMoves("jinghua", "all"))).toEqual(["Jìnghuà", "Jìnghuà"]);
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

describe("the movepool", () => {
  it("has unique ids, and every known move and upgrade exists", () => {
    const ids = new Set(MOVES.map((m) => m.id));
    expect(ids.size).toBe(MOVES.length);
    for (const id of Object.values(KNOWN_MOVES).flat()) expect(ids).toContain(id);
    for (const m of MOVES) if (m.upgradeOf) expect(ids).toContain(m.upgradeOf);
  });

  it("flags a character holding a move and its upgrade", () => {
    expect(upgradeConflicts(["thunder", "arc-lightning"])).toHaveLength(1);
    for (const known of Object.values(KNOWN_MOVES)) expect(upgradeConflicts(known)).toEqual([]);
  });
});

describe("chapter numbers", () => {
  it("carry on from one arc into the next", () => {
    expect(chapterNumber({ arc: 2, chapter: 1 }, STARTING_OUTLINE)).toBe(14);
    expect(chapterNumber(latestOf(STARTING_OUTLINE), STARTING_OUTLINE)).toBe(18);
  });
});

import { describe, expect, it } from "vitest";

import { CHARACTERS } from "@/lib/codex-data";
import { NATIONS, RACES, forArc, raceByName } from "@/lib/lore";

describe("race and nation files", () => {
  it("each have a name, and races a group and sections", () => {
    expect(RACES).toHaveLength(37);
    for (const r of RACES) {
      expect(r.meta.group, r.id).toBeTruthy();
      expect(r.sections.length, r.id).toBeGreaterThan(3);
    }
    expect(NATIONS.length).toBeGreaterThan(0);
  });

  it("covers the race of every character sheet", () => {
    for (const c of CHARACTERS) expect(raceByName(c.race), c.name).toBeDefined();
  });

  it("shows only the chosen arc", () => {
    const body = "Shared\n### Arc 1\nfirst\n### Arc 2\nsecond\n#### After\nboth";
    expect(forArc(body, 1)).toBe("Shared\nfirst\n#### After\nboth");
    expect(forArc(body, 2)).toBe("Shared\nsecond\n#### After\nboth");
  });
});

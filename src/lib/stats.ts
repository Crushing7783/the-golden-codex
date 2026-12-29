import {
  ARCS,
  CHAPTERS,
  CURRENT_CHAPTER,
  STAT_KEYS,
  type Character,
  type Stats,
} from "@/lib/codex-data";

export type Rank = "S" | "A" | "B" | "C" | "D";

export type RankBand = { rank: Rank; min: number };

/** Stand-in cut-offs, highest first, on a total out of 120. The reader can change them. */
export const DEFAULT_RANK_BANDS: RankBand[] = [
  { rank: "S", min: 100 },
  { rank: "A", min: 80 },
  { rank: "B", min: 55 },
  { rank: "C", min: 35 },
  { rank: "D", min: 0 },
];

export function statsAt(character: Character, chapter: number): Stats {
  const row = character.history[chapter - 1];
  if (!row) throw new Error(`No stats for ${character.name} at chapter ${chapter}`);
  const [strength, defense, speed, maneuverability, energyLevel, energyControl] = row;
  return { strength, defense, speed, maneuverability, energyLevel, energyControl };
}

export function totalOf(stats: Stats) {
  return STAT_KEYS.reduce((sum, key) => sum + stats[key], 0);
}

export function rankFor(total: number, bands: RankBand[] = DEFAULT_RANK_BANDS): Rank {
  return bands.find((band) => total >= band.min)?.rank ?? "D";
}

/** Why a set of cut-offs cannot be used, or null when it can. */
export function bandProblem(bands: RankBand[]): string | null {
  if (bands.some((b) => !Number.isInteger(b.min) || b.min < 0 || b.min > 120)) {
    return "Use whole numbers from 0 to 120.";
  }
  const falling = bands.every((b, i) => i === 0 || b.min < (bands[i - 1]?.min ?? 0));
  return falling ? null : "Each rank must start below the one above it.";
}

export type StoryView = "arc" | "chapter";

export type StoryPoint = {
  id: number;
  /** The chapter whose values this point shows. */
  chapter: number;
  label: string;
  shortLabel: string;
  isSample: boolean;
};

/** An arc shows the values at its last chapter. */
export function pointsFor(view: StoryView): StoryPoint[] {
  if (view === "chapter") {
    return CHAPTERS.map(({ number }) => ({
      id: number,
      chapter: number,
      label: `Chapter ${number}`,
      shortLabel: `Ch ${number}`,
      isSample: number < CURRENT_CHAPTER,
    }));
  }
  return ARCS.map((arc) => {
    const last = Math.max(...CHAPTERS.filter((c) => c.arc === arc.id).map((c) => c.number));
    return {
      id: arc.id,
      chapter: last,
      label: arc.name,
      shortLabel: arc.name,
      isSample: last < CURRENT_CHAPTER,
    };
  });
}

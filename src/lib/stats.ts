import { ARCS, RECORDED_CHAPTER, STAT_KEYS, type Character, type Stats } from "@/lib/codex-data";
import {
  chapterNumber,
  chaptersOf,
  isBefore,
  type ChapterCounts,
  type ChapterRef,
} from "@/lib/story";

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

/** The stats at a chapter: its own row, or else the latest one written before it. */
export function statsAt(character: Character, ref: ChapterRef): Stats {
  for (let arc = ref.arc; arc >= 1; arc--) {
    const rows = character.history[arc] ?? [];
    const row = rows[(arc === ref.arc ? Math.min(ref.chapter, rows.length) : rows.length) - 1];
    if (!row) continue;
    const [strength, defense, speed, maneuverability, energyLevel, energyControl] = row;
    return { strength, defense, speed, maneuverability, energyLevel, energyControl };
  }
  throw new Error(`No stats for ${character.name} at chapter ${ref.arc}.${ref.chapter}`);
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
  id: string;
  /** The chapter whose values this point shows. */
  ref: ChapterRef;
  label: string;
  /** Short form for a chart axis. */
  tick: string;
  isSample: boolean;
};

export const arcName = (arc: number) => ARCS.find((a) => a.id === arc)?.name ?? `Arc ${arc}`;

export const chapterLabel = (ref: ChapterRef, counts: ChapterCounts) =>
  `${arcName(ref.arc)} · Chapter ${chapterNumber(ref, counts)}`;

export const isSample = (ref: ChapterRef) => isBefore(ref, RECORDED_CHAPTER);

/** True for a chapter that has no stats of its own yet, such as one just added. */
export const isCarriedOver = (ref: ChapterRef) =>
  ref.chapter > (ARCS.find((a) => a.id === ref.arc)?.chapters ?? 0);

/** An arc shows the values at its last chapter. */
export function pointsFor(view: StoryView, counts: ChapterCounts): StoryPoint[] {
  if (view === "chapter") {
    return chaptersOf(counts).map((ref) => ({
      id: `${ref.arc}.${ref.chapter}`,
      ref,
      label: chapterLabel(ref, counts),
      tick: String(chapterNumber(ref, counts)),
      isSample: isSample(ref),
    }));
  }
  return counts.map((count, index) => {
    const ref = { arc: index + 1, chapter: count };
    const label = arcName(ref.arc);
    return { id: `${ref.arc}`, ref, label, tick: label, isSample: isSample(ref) };
  });
}

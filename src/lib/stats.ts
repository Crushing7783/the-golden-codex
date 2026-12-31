import { ARCS, RECORDED_CHAPTER_ID, STAT_KEYS, type Character, type Stats } from "@/lib/codex-data";
import { chapterNumber, chaptersOf, idAt, type ChapterRef, type Outline } from "@/lib/story";

export const STARTING_OUTLINE: Outline = ARCS.map((arc) => arc.chapterIds);

export type Rank = "S" | "A" | "B" | "C" | "D" | "E";

export type RankBand = { rank: Rank; min: number };

/** Cut-offs from the AET system, highest first, on a total out of 120. */
export const DEFAULT_RANK_BANDS: RankBand[] = [
  { rank: "S", min: 89 },
  { rank: "A", min: 75 },
  { rank: "B", min: 60 },
  { rank: "C", min: 45 },
  { rank: "D", min: 20 },
  { rank: "E", min: 0 },
];

/** The stats at a chapter: its own entry, or else the latest one written before it. */
export function statsAt(
  character: Character,
  ref: ChapterRef,
  outline: Outline = STARTING_OUTLINE,
): Stats {
  const id = idAt(ref, outline);
  const order = outline.flat();
  for (let i = id ? order.indexOf(id) : -1; i >= 0; i--) {
    const row = character.history[order[i] as string];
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
  return bands.find((band) => total >= band.min)?.rank ?? "E";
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

export const chapterLabel = (ref: ChapterRef, outline: Outline) =>
  `${arcName(ref.arc)} · Chapter ${chapterNumber(ref, outline)}`;

export function isSample(ref: ChapterRef, outline: Outline = STARTING_OUTLINE) {
  const order = outline.flat();
  return order.indexOf(idAt(ref, outline) ?? "") < order.indexOf(RECORDED_CHAPTER_ID);
}

/** True for a chapter added here, which has no stats of its own yet. */
export const isCarriedOver = (ref: ChapterRef, outline: Outline) =>
  !STARTING_OUTLINE.flat().includes(idAt(ref, outline) ?? "");

/** An arc shows the values at its last chapter. */
export function pointsFor(view: StoryView, outline: Outline): StoryPoint[] {
  if (view === "chapter") {
    return chaptersOf(outline).map((ref) => ({
      id: idAt(ref, outline) as string,
      ref,
      label: chapterLabel(ref, outline),
      tick: String(chapterNumber(ref, outline)),
      isSample: isSample(ref, outline),
    }));
  }
  return outline.map((ids, index) => {
    const ref = { arc: index + 1, chapter: ids.length };
    const label = arcName(ref.arc);
    return { id: `arc${ref.arc}`, ref, label, tick: label, isSample: isSample(ref, outline) };
  });
}

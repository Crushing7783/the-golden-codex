/** Chapters are numbered inside their arc, so adding one never renumbers another. */
export type ChapterRef = { arc: number; chapter: number };

/** Chapters written so far in each arc; the first entry is Arc 1. */
export type ChapterCounts = number[];

export function chaptersOf(counts: ChapterCounts): ChapterRef[] {
  return counts.flatMap((count, index) =>
    Array.from({ length: count }, (_, i) => ({ arc: index + 1, chapter: i + 1 })),
  );
}

export function latestOf(counts: ChapterCounts): ChapterRef {
  return { arc: counts.length, chapter: counts[counts.length - 1] ?? 1 };
}

export function withChapterAdded(counts: ChapterCounts, arc: number): ChapterCounts {
  return counts.map((count, index) => (index === arc - 1 ? count + 1 : count));
}

export function isBefore(a: ChapterRef, b: ChapterRef) {
  return a.arc < b.arc || (a.arc === b.arc && a.chapter < b.chapter);
}

export function isSameChapter(a: ChapterRef, b: ChapterRef) {
  return a.arc === b.arc && a.chapter === b.chapter;
}

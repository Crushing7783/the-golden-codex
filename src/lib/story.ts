/** A chapter is stored by its place inside its arc; `chapterNumber` gives the number shown. */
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

/** The number a reader sees: chapter numbers run on from one arc into the next. */
export function chapterNumber(ref: ChapterRef, counts: ChapterCounts) {
  return counts.slice(0, ref.arc - 1).reduce((sum, count) => sum + count, 0) + ref.chapter;
}

export function isBefore(a: ChapterRef, b: ChapterRef) {
  return a.arc < b.arc || (a.arc === b.arc && a.chapter < b.chapter);
}

export function isSameChapter(a: ChapterRef, b: ChapterRef) {
  return a.arc === b.arc && a.chapter === b.chapter;
}

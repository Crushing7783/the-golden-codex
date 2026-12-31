/** A place in the story: an arc, and a chapter's position inside it. */
export type ChapterRef = { arc: number; chapter: number };

/** Chapter ids in reading order, one list per arc; the first list is Arc 1. */
export type Outline = string[][];

export function chaptersOf(outline: Outline): ChapterRef[] {
  return outline.flatMap((ids, index) => ids.map((_, i) => ({ arc: index + 1, chapter: i + 1 })));
}

export const idAt = (ref: ChapterRef, outline: Outline) => outline[ref.arc - 1]?.[ref.chapter - 1];

export function latestOf(outline: Outline): ChapterRef {
  return { arc: outline.length, chapter: outline[outline.length - 1]?.length ?? 1 };
}

/** Puts a chapter after the given position in an arc (0 puts it first). */
export function withChapterInserted(
  outline: Outline,
  arc: number,
  after: number,
  id: string,
): Outline {
  return outline.map((ids, index) =>
    index === arc - 1 ? [...ids.slice(0, after), id, ...ids.slice(after)] : ids,
  );
}

/** The number a reader sees: chapter numbers run on from one arc into the next. */
export function chapterNumber(ref: ChapterRef, outline: Outline) {
  return outline.slice(0, ref.arc - 1).reduce((sum, ids) => sum + ids.length, 0) + ref.chapter;
}

export function isSameChapter(a: ChapterRef, b: ChapterRef) {
  return a.arc === b.arc && a.chapter === b.chapter;
}

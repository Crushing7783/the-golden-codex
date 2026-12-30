import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { ARCS } from "@/lib/codex-data";
import { latestOf, withChapterAdded, type ChapterCounts, type ChapterRef } from "@/lib/story";

/** Where in the story the reader is looking, and how many chapters each arc has. */
type StoryPointValue = ChapterRef & {
  counts: ChapterCounts;
  latest: ChapterRef;
  setArc: (arc: number) => void;
  setChapter: (chapter: number) => void;
  addChapter: (arc: number) => void;
  /** Only takes back a chapter added here, never one the arc started with. */
  removeAddedChapter: (arc: number) => void;
};

const StoryPointContext = createContext<StoryPointValue | null>(null);

const STARTING_COUNTS = ARCS.map((arc) => arc.chapters);

export function StoryPointProvider({ children }: { children: ReactNode }) {
  // Added chapters live in memory only, so a reload restores the starting counts.
  const [counts, setCounts] = useState<ChapterCounts>(STARTING_COUNTS);
  const [point, setPoint] = useState<ChapterRef>(() => latestOf(STARTING_COUNTS));

  const value = useMemo<StoryPointValue>(
    () => ({
      ...point,
      counts,
      latest: latestOf(counts),
      setArc: (arc) => setPoint({ arc, chapter: counts[arc - 1] ?? 1 }),
      setChapter: (chapter) => setPoint({ arc: point.arc, chapter }),
      addChapter: (arc) => {
        const next = withChapterAdded(counts, arc);
        setCounts(next);
        setPoint({ arc, chapter: next[arc - 1] ?? 1 });
      },
      removeAddedChapter: (arc) => {
        const count = counts[arc - 1] ?? 0;
        if (count <= (STARTING_COUNTS[arc - 1] ?? 0)) return;
        setCounts(counts.map((c, i) => (i === arc - 1 ? count - 1 : c)));
        if (point.arc === arc && point.chapter === count) setPoint({ arc, chapter: count - 1 });
      },
    }),
    [counts, point],
  );

  return <StoryPointContext.Provider value={value}>{children}</StoryPointContext.Provider>;
}

export function useStoryPoint() {
  const value = useContext(StoryPointContext);
  if (!value) throw new Error("useStoryPoint must be used inside StoryPointProvider");
  return value;
}

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { STARTING_OUTLINE } from "@/lib/stats";
import { idAt, latestOf, withChapterInserted, type ChapterRef, type Outline } from "@/lib/story";

/** Where in the story the reader is looking, and the chapters in each arc. */
type StoryPointValue = ChapterRef & {
  outline: Outline;
  latest: ChapterRef;
  setArc: (arc: number) => void;
  setChapter: (chapter: number) => void;
  /** Inserts a chapter after a position in an arc and selects it. */
  addChapter: (arc: number, after: number) => void;
  /** Only takes back a chapter added here, never one the arc started with. */
  removeChapter: (id: string) => void;
};

const StoryPointContext = createContext<StoryPointValue | null>(null);

export function StoryPointProvider({ children }: { children: ReactNode }) {
  // Added chapters live in memory only, so a reload restores the starting outline.
  const [outline, setOutline] = useState<Outline>(STARTING_OUTLINE);
  const [point, setPoint] = useState<ChapterRef>(() => latestOf(STARTING_OUTLINE));
  const [added, setAdded] = useState(0);

  const value = useMemo<StoryPointValue>(
    () => ({
      ...point,
      outline,
      latest: latestOf(outline),
      setArc: (arc) => setPoint({ arc, chapter: outline[arc - 1]?.length ?? 1 }),
      setChapter: (chapter) => setPoint({ arc: point.arc, chapter }),
      addChapter: (arc, after) => {
        setOutline(withChapterInserted(outline, arc, after, `added-${added + 1}`));
        setAdded(added + 1);
        setPoint({ arc, chapter: after + 1 });
      },
      removeChapter: (id) => {
        if (STARTING_OUTLINE.flat().includes(id)) return;
        const next = outline.map((ids) => ids.filter((other) => other !== id));
        const selected = idAt(point, outline);
        setOutline(next);
        const ids = next[point.arc - 1] ?? [];
        const at = ids.indexOf(selected ?? "");
        setPoint({
          arc: point.arc,
          chapter: at >= 0 ? at + 1 : Math.min(point.chapter, ids.length),
        });
      },
    }),
    [outline, point, added],
  );

  return <StoryPointContext.Provider value={value}>{children}</StoryPointContext.Provider>;
}

export function useStoryPoint() {
  const value = useContext(StoryPointContext);
  if (!value) throw new Error("useStoryPoint must be used inside StoryPointProvider");
  return value;
}

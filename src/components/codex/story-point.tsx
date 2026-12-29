import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { CHAPTERS, CURRENT_CHAPTER } from "@/lib/codex-data";

/** Where in the story the reader is looking, set from the top bar. */
type StoryPointValue = {
  arc: number;
  chapter: number;
  setArc: (arc: number) => void;
  setChapter: (chapter: number) => void;
};

const StoryPointContext = createContext<StoryPointValue | null>(null);

const arcOf = (chapter: number) => CHAPTERS.find((c) => c.number === chapter)?.arc ?? 1;

export function StoryPointProvider({ children }: { children: ReactNode }) {
  const [chapter, setChapter] = useState(CURRENT_CHAPTER);

  const value = useMemo<StoryPointValue>(
    () => ({
      chapter,
      arc: arcOf(chapter),
      setChapter,
      setArc: (arc) => {
        const inArc = CHAPTERS.filter((c) => c.arc === arc);
        const last = inArc[inArc.length - 1];
        if (last) setChapter(last.number);
      },
    }),
    [chapter],
  );

  return <StoryPointContext.Provider value={value}>{children}</StoryPointContext.Provider>;
}

export function useStoryPoint() {
  const value = useContext(StoryPointContext);
  if (!value) throw new Error("useStoryPoint must be used inside StoryPointProvider");
  return value;
}

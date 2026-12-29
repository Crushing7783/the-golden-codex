import { createContext, useContext, useState, type ReactNode } from "react";

import { RankSeal } from "@/components/codex/bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DEFAULT_RANK_BANDS, bandProblem, type RankBand } from "@/lib/stats";

/** The cut-offs in use. They live in memory only, so a reload restores the stand-ins. */
type RankBandsValue = { bands: RankBand[]; setBands: (bands: RankBand[]) => void };

const RankBandsContext = createContext<RankBandsValue | null>(null);

export function RankBandsProvider({ children }: { children: ReactNode }) {
  const [bands, setBands] = useState<RankBand[]>(DEFAULT_RANK_BANDS);
  return (
    <RankBandsContext.Provider value={{ bands, setBands }}>{children}</RankBandsContext.Provider>
  );
}

export function useRankBands() {
  const value = useContext(RankBandsContext);
  if (!value) throw new Error("useRankBands must be used inside RankBandsProvider");
  return value;
}

export function RankBandsDialog() {
  const { bands, setBands } = useRankBands();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);

  const next = bands.map((band, i) => ({
    ...band,
    // The lowest rank always starts at zero.
    min: i === bands.length - 1 ? 0 : Number(draft[i] || Number.NaN),
  }));
  const problem = bandProblem(next);

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) setDraft(bands.map((b) => String(b.min)));
        setOpen(value);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Rank bands
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md bg-popover">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">Rank bands</DialogTitle>
          <DialogDescription>
            The lowest total, out of 120, that earns each rank. Changes last until the page is
            reloaded.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (problem) return;
            setBands(next);
            setOpen(false);
          }}
          className="space-y-3"
        >
          {bands.map((band, i) => {
            const lowest = i === bands.length - 1;
            return (
              <div key={band.rank} className="flex items-center gap-4">
                <RankSeal rank={band.rank} />
                <label htmlFor={`band-${band.rank}`} className="flex-1">
                  Rank {band.rank} starts at
                </label>
                <Input
                  id={`band-${band.rank}`}
                  type="number"
                  min={0}
                  max={120}
                  disabled={lowest}
                  value={lowest ? "0" : (draft[i] ?? "")}
                  onChange={(event) =>
                    setDraft((values) =>
                      values.map((v, index) => (index === i ? event.target.value : v)),
                    )
                  }
                  className="w-24 tabular-nums"
                />
              </div>
            );
          })}
          <p role="alert" className="min-h-6 text-sm text-fall">
            {problem}
          </p>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDraft(DEFAULT_RANK_BANDS.map((b) => String(b.min)))}
            >
              Restore defaults
            </Button>
            <Button type="submit" disabled={problem !== null}>
              Apply
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

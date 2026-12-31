import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { z } from "zod";

import { Delta, PageHeader, RankSeal, SampleTag } from "@/components/codex/bits";
import { GrowthChart } from "@/components/codex/growth-chart";
import { RankBandsDialog, useRankBands } from "@/components/codex/rank-bands";
import { useStoryPoint } from "@/components/codex/story-point";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  CHARACTERS,
  CODEX_NAME,
  STAT_KEYS,
  STAT_LABELS,
  findCharacter,
  type StatKey,
} from "@/lib/codex-data";
import { pointsFor, rankFor, statsAt, totalOf, type StoryView } from "@/lib/stats";

const DESCRIPTION = "How each character's strength changes across arcs and chapters.";
const TITLE = `Character Progression | ${CODEX_NAME}`;

const search = z.object({
  view: z.string().default("chapter").catch("chapter"),
  race: z.string().default("all").catch("all"),
  region: z.string().default("all").catch("all"),
  who: z.string().default("all").catch("all"),
  sort: z.string().default("name").catch("name"),
  dir: z.string().default("asc").catch("asc"),
  open: z.string().default("").catch(""),
});

export const Route = createFileRoute("/progression")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProgressionPage,
});

type SortKey = "name" | StatKey | "total" | "rank";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Character" },
  ...STAT_KEYS.map((key) => ({ key, label: STAT_LABELS[key] })),
  { key: "total", label: "Total" },
  { key: "rank", label: "Rank" },
];

function ProgressionPage() {
  const params = Route.useSearch();
  const navigate = Route.useNavigate();
  const { arc, chapter, outline } = useStoryPoint();
  const { bands } = useRankBands();

  const set = (next: Partial<typeof params>) =>
    void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true, resetScroll: false });

  const view: StoryView = params.view === "arc" ? "arc" : "chapter";
  const points = pointsFor(view, outline);
  const id = view === "arc" ? `arc${arc}` : outline[arc - 1]?.[chapter - 1];
  const index = points.findIndex((p) => p.id === id);
  const point = points[index];
  const previous = points[index - 1];

  const rows = CHARACTERS.filter(
    (c) =>
      (params.race === "all" || c.race === params.race) &&
      (params.region === "all" || c.region === params.region) &&
      (params.who === "all" || c.id === params.who),
  ).map((character) => {
    const stats = statsAt(character, point?.ref ?? { arc, chapter }, outline);
    const before = previous ? statsAt(character, previous.ref, outline) : null;
    const total = totalOf(stats);
    return {
      character,
      stats,
      before,
      total,
      totalChange: before ? total - totalOf(before) : null,
      rank: rankFor(total, bands),
    };
  });

  const sort = COLUMNS.find((c) => c.key === params.sort)?.key ?? "name";
  const direction = params.dir === "desc" ? -1 : 1;
  rows.sort((a, b) => {
    if (sort === "name") return direction * a.character.name.localeCompare(b.character.name);
    // Rank follows the total, so both columns order by it.
    const value = (row: typeof a) =>
      sort === "total" || sort === "rank" ? row.total : row.stats[sort];
    return direction * (value(a) - value(b));
  });

  const opened = findCharacter(params.open);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="The archive" title="Character Progression" aside={<RankBandsDialog />}>
        <p className="flex flex-wrap items-center gap-2">
          Showing {point?.label}
          {point?.isSample ? <SampleTag /> : null}
        </p>
        <p className="flex flex-wrap items-center gap-2 text-sm">
          {previous
            ? `Change is since ${previous.label}.`
            : "This is the first point, so there is no change to show."}
          {previous?.isSample ? <SampleTag>Compared with sample</SampleTag> : null}
        </p>
      </PageHeader>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(value) => value && set({ view: value })}
          aria-label="View"
          className="rounded-md border p-1"
        >
          {(["arc", "chapter"] as const).map((value) => (
            <ToggleGroupItem
              key={value}
              value={value}
              size="sm"
              className="px-4 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              {value === "arc" ? "Arc view" : "Chapter view"}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div className="flex flex-wrap gap-2">
          <Filter
            label="Race"
            all="All races"
            value={params.race}
            options={[...new Set(CHARACTERS.map((c) => c.race))].map((r) => [r, r])}
            onChange={(race) => set({ race })}
          />
          <Filter
            label="Region"
            all="All regions"
            value={params.region}
            options={[...new Set(CHARACTERS.map((c) => c.region))].map((r) => [r, r])}
            onChange={(region) => set({ region })}
          />
          <Filter
            label="Character"
            all="All characters"
            value={params.who}
            options={CHARACTERS.map((c) => [c.id, c.name])}
            onChange={(who) => set({ who })}
          />
        </div>
      </div>

      <div className="plate p-2">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {COLUMNS.map((column) => {
                const active = sort === column.key;
                const Icon = !active ? ChevronsUpDown : direction === 1 ? ArrowUp : ArrowDown;
                return (
                  <TableHead
                    key={column.key}
                    aria-sort={active ? (direction === 1 ? "ascending" : "descending") : "none"}
                    className="h-12"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        set({
                          sort: column.key,
                          // Names start A to Z; numbers start strongest first.
                          dir: active
                            ? direction === 1
                              ? "desc"
                              : "asc"
                            : column.key === "name"
                              ? "asc"
                              : "desc",
                        })
                      }
                      className={`flex items-center gap-1 text-left text-xs leading-tight hover:text-foreground ${active ? "text-primary" : ""}`}
                    >
                      {column.label}
                      <Icon aria-hidden="true" className="size-3 shrink-0" />
                    </button>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ character, stats, before, total, totalChange, rank }) => (
              <TableRow
                key={character.id}
                onClick={() => set({ open: character.id })}
                className="cursor-pointer"
              >
                <TableCell className="py-3">
                  <button type="button" className="text-left hover:text-primary">
                    <span className="block font-display text-lg leading-tight">
                      {character.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">{character.race}</span>
                  </button>
                </TableCell>
                {STAT_KEYS.map((key) => (
                  <TableCell key={key}>
                    <span className="block text-base tabular-nums">{stats[key]}</span>
                    <span className="block min-h-5">
                      <Delta value={before ? stats[key] - before[key] : null} />
                    </span>
                  </TableCell>
                ))}
                <TableCell>
                  <span className="block text-base font-semibold text-primary tabular-nums">
                    {total}
                  </span>
                  <span className="block min-h-5">
                    <Delta value={totalChange} />
                  </span>
                </TableCell>
                <TableCell>
                  <RankSeal rank={rank} />
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={COLUMNS.length}
                  className="py-10 text-center text-muted-foreground"
                >
                  No character matches these filters.{" "}
                  <Button
                    variant="link"
                    onClick={() => set({ race: "all", region: "all", who: "all" })}
                  >
                    Clear filters
                  </Button>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
      <p className="text-sm text-muted-foreground">Choose a row to see that character's growth.</p>

      <Dialog open={opened !== undefined} onOpenChange={(value) => !value && set({ open: "" })}>
        {opened ? (
          <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto bg-popover">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl font-normal">
                {opened.name}'s growth
              </DialogTitle>
              <DialogDescription>
                {view === "arc"
                  ? "Each point is the end of an arc."
                  : "Points are marked by chapter number."}
              </DialogDescription>
            </DialogHeader>
            <GrowthChart character={opened} points={points} outline={outline} />
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}

function Filter({
  label,
  all,
  value,
  options,
  onChange,
}: {
  label: string;
  all: string;
  value: string;
  options: string[][];
  onChange: (value: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="w-auto min-w-36 gap-2 bg-card/60">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{all}</SelectItem>
        {options.map(([id = "", name = id]) => (
          <SelectItem key={id} value={id}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { z } from "zod";

import { ELEMENT_STYLES, ElementTag, PageHeader } from "@/components/codex/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CODEX_NAME, ELEMENTS, MOVES, findCharacter } from "@/lib/codex-data";
import { elementId, filterMoves, sigilLabel } from "@/lib/moves";
import { cn } from "@/lib/utils";

const TITLE = `Moves | ${CODEX_NAME}`;
const DESCRIPTION = "Every technique in the archive, its element and who knows it.";

const search = z.object({
  q: z.string().default("").catch(""),
  element: z.string().default("all").catch("all"),
});

export const Route = createFileRoute("/moves/")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: MovesPage,
});

const chip =
  "h-9 gap-1.5 rounded-sm border px-3 data-[state=on]:border-primary data-[state=on]:bg-primary/15 data-[state=on]:text-foreground";

function MovesPage() {
  const { q, element } = Route.useSearch();
  const navigate = Route.useNavigate();
  const moves = filterMoves(q, element);

  const set = (next: { q?: string; element?: string }) =>
    void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true, resetScroll: false });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="The archive" title="Moves">
        <p aria-live="polite">
          {moves.length === MOVES.length
            ? `${MOVES.length} moves`
            : `${moves.length} of ${MOVES.length} moves`}
        </p>
      </PageHeader>

      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search
            aria-hidden="true"
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-primary"
          />
          <Input
            type="search"
            aria-label="Search moves"
            placeholder="Search moves by name…"
            value={q}
            onChange={(event) => set({ q: event.target.value })}
            className="h-10 bg-card/60 pl-9"
          />
        </div>
        <ToggleGroup
          type="single"
          value={element}
          onValueChange={(value) => value && set({ element: value })}
          aria-label="Filter by element"
          className="flex-wrap justify-start gap-2"
        >
          <ToggleGroupItem value="all" className={chip}>
            All elements
          </ToggleGroupItem>
          {ELEMENTS.map((name) => {
            const { icon: Icon, text } = ELEMENT_STYLES[name];
            return (
              <ToggleGroupItem key={name} value={elementId(name)} className={chip}>
                <Icon aria-hidden="true" className={cn("size-3.5", text)} />
                {name}
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      </div>

      <div className="plate p-2">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Move</TableHead>
              <TableHead>Element</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Sigils</TableHead>
              <TableHead>Known by</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {moves.map((move) => (
              <TableRow key={move.id}>
                <TableCell className="py-3">
                  <Link
                    to="/moves/$moveId"
                    params={{ moveId: move.id }}
                    className="font-display text-lg underline decoration-primary/50 underline-offset-4 hover:text-primary"
                  >
                    {move.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <ElementTag element={move.element} />
                </TableCell>
                <TableCell>{move.type ?? "Not set"}</TableCell>
                <TableCell>{sigilLabel(move.sigils)}</TableCell>
                <TableCell>
                  <span className="flex flex-wrap gap-x-4">
                    {move.knownBy.map((id) => (
                      <Link
                        key={id}
                        to="/characters/$characterId"
                        params={{ characterId: id }}
                        className="underline decoration-primary/50 underline-offset-4 hover:text-primary"
                      >
                        {findCharacter(id)?.name ?? id}
                      </Link>
                    ))}
                  </span>
                </TableCell>
              </TableRow>
            ))}
            {moves.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No move matches.{" "}
                  <Button variant="link" onClick={() => set({ q: "", element: "all" })}>
                    Clear search and filter
                  </Button>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

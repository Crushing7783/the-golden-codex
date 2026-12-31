import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CircleDashed } from "lucide-react";

import { ElementTag, PageHeader, Placeholder, SectionTitle } from "@/components/codex/bits";
import { EntryError, MissingEntry } from "@/components/codex/coming-soon";
import { CHARACTERS, CODEX_NAME } from "@/lib/codex-data";
import { elementId, findMove } from "@/lib/moves";

export const Route = createFileRoute("/moves/$moveId")({
  loader: ({ params }) => {
    const move = findMove(params.moveId);
    if (!move) throw notFound();
    return { move };
  },
  head: ({ loaderData }) => {
    const title = `${loaderData?.move.name ?? "Move"} | ${CODEX_NAME}`;
    const description = "A move: its element, sigils and the characters who know it.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: MovePage,
  notFoundComponent: () => <MissingEntry title="No such move" />,
  errorComponent: EntryError,
});

function MovePage() {
  const { move } = Route.useLoaderData();
  const users = CHARACTERS.filter((c) => move.knownBy.includes(c.id));

  return (
    <div className="space-y-8">
      <Link
        to="/moves"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All moves
      </Link>
      <PageHeader eyebrow="Move" title={move.name}>
        <Link
          to="/elements/$elementId"
          params={{ elementId: elementId(move.element) }}
          className="inline-block rounded-sm hover:brightness-125"
        >
          <ElementTag element={move.element} />
        </Link>
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-8">
          <section aria-label="Description">
            <SectionTitle>Description</SectionTitle>
            <Placeholder>What this move does and how it looks. Not written yet.</Placeholder>
          </section>

          <section aria-label="Sigils used">
            <SectionTitle note={<span className="eyebrow">One or both</span>}>
              Sigils used
            </SectionTitle>
            <ul className="grid gap-3 sm:grid-cols-2">
              {["First sigil", "Second sigil"].map((slot) => (
                <li key={slot} className="plate flex items-center gap-4 p-4">
                  <CircleDashed
                    aria-hidden="true"
                    strokeWidth={1}
                    className="size-10 shrink-0 text-muted-foreground"
                  />
                  <span>
                    <span className="eyebrow block">{slot}</span>
                    <span className="text-muted-foreground italic">Not set</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-label="Known by">
          <SectionTitle>Known by</SectionTitle>
          <ul className="plate divide-y">
            {users.map((character) => (
              <li key={character.id}>
                <Link
                  to="/characters/$characterId"
                  params={{ characterId: character.id }}
                  className="group block px-4 py-3"
                >
                  <span className="block font-display text-lg underline decoration-primary/50 underline-offset-4 group-hover:text-primary">
                    {character.name}
                  </span>
                  <span className="block text-sm text-muted-foreground">{character.race}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

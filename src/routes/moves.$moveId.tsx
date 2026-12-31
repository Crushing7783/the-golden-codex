import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { ElementTag, PageHeader, Placeholder, SectionTitle } from "@/components/codex/bits";
import { EntryError, MissingEntry } from "@/components/codex/coming-soon";
import { CHARACTERS, CODEX_NAME, type Move } from "@/lib/codex-data";
import { elementId, findMove, sigilLabel, upgradesOf } from "@/lib/moves";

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
  const base = move.upgradeOf ? findMove(move.upgradeOf) : undefined;
  const upgrades = upgradesOf(move.id);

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
            {move.description ? (
              <div className="plate space-y-2 p-4">
                {move.tags.length > 0 ? <p className="eyebrow">{move.tags.join(" · ")}</p> : null}
                <p>{move.description}</p>
              </div>
            ) : (
              <Placeholder>This move is not in the movepool yet.</Placeholder>
            )}
          </section>

          <section aria-label="Details">
            <SectionTitle>Details</SectionTitle>
            <dl className="plate grid gap-4 p-4 sm:grid-cols-2">
              <div>
                <dt className="eyebrow">Type</dt>
                <dd>{move.type ?? "Not set"}</dd>
              </div>
              <div>
                <dt className="eyebrow">Sigils used</dt>
                <dd>{sigilLabel(move.sigils)}</dd>
              </div>
            </dl>
          </section>

          {base || upgrades.length > 0 ? (
            <section aria-label="Upgrades">
              <SectionTitle>Upgrades</SectionTitle>
              <ul className="plate divide-y">
                {base ? <UpgradeLink label="Upgraded from" move={base} /> : null}
                {upgrades.map((upgrade) => (
                  <UpgradeLink key={upgrade.id} label="Upgrades into" move={upgrade} />
                ))}
              </ul>
              <p className="mt-2 text-sm text-muted-foreground">
                A character can hold one of these, not both.
              </p>
            </section>
          ) : null}
        </div>

        <section aria-label="Known by">
          <SectionTitle>Known by</SectionTitle>
          <ul className="plate divide-y">
            {users.length === 0 ? (
              <li className="px-4 py-3 text-muted-foreground">No one yet</li>
            ) : null}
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

function UpgradeLink({ label, move }: { label: string; move: Move }) {
  return (
    <li className="px-4 py-3">
      <span className="eyebrow block">{label}</span>
      <Link
        to="/moves/$moveId"
        params={{ moveId: move.id }}
        className="font-display text-lg underline decoration-primary/50 underline-offset-4 hover:text-primary"
      >
        {move.name}
      </Link>
    </li>
  );
}

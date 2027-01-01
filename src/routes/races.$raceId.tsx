import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ImageIcon, UserRound } from "lucide-react";

import { PageHeader, Placeholder, SectionTitle } from "@/components/codex/bits";
import { MissingEntry } from "@/components/codex/coming-soon";
import { RichText } from "@/components/codex/rich-text";
import { CHARACTERS, CODEX_NAME } from "@/lib/codex-data";
import { RACES, findRace, linkFor, type Entry } from "@/lib/lore";
import { plain } from "@/lib/moves";

export const Route = createFileRoute("/races/$raceId")({
  loader: ({ params }) => {
    const race = findRace(params.raceId);
    if (!race) throw notFound();
    return { race };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.race.name ?? "Race"} | ${CODEX_NAME}` }],
  }),
  component: RacePage,
  notFoundComponent: () => <MissingEntry title="No such race" />,
});

const STANDARD = [
  "Visual description",
  "Unique traits",
  "Clothing and adornment",
  "Diet",
  "Social patterns and occupations",
  "Elemental and occupational affinities",
  "Relations with other races",
];

function RacePage() {
  const { race } = Route.useLoaderData();
  const extra = race.sections
    .map((s) => s.title)
    .filter((t) => !STANDARD.includes(t) && t !== "Notable characters");

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={race.meta.group ?? "Race"} title={race.name}>
        {race.meta.nicknames ? <p>Also called: {race.meta.nicknames}</p> : null}
      </PageHeader>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-8">
          {[...STANDARD, ...extra].map((title) => (
            <Section key={title} race={race} title={title} />
          ))}
        </div>
        <Aside race={race} />
      </div>
    </div>
  );
}

function Section({ race, title }: { race: Entry; title: string }) {
  const body = race.sections.find((s) => s.title === title)?.body;
  return (
    <section aria-label={title}>
      <SectionTitle>{title}</SectionTitle>
      {body ? <RichText text={body} /> : <Placeholder>Not written yet.</Placeholder>}
    </section>
  );
}

function Aside({ race }: { race: Entry }) {
  const sheets = CHARACTERS.filter((c) => plain(c.race) === plain(race.name));
  const notes = race.sections.find((s) => s.title === "Notable characters")?.body;
  const group = RACES.filter((r) => r.meta.group === race.meta.group && r.id !== race.id);
  const related = (race.meta.related ?? "")
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean);
  const names = [...new Set([...related, ...group.map((r) => r.name)])];

  return (
    <aside className="space-y-6">
      <div className="plate grid aspect-[3/4] place-items-center text-muted-foreground">
        <div className="text-center">
          <ImageIcon aria-hidden="true" className="mx-auto size-16 opacity-60" strokeWidth={1} />
          <p className="eyebrow mt-2">Picture of the race to come</p>
        </div>
      </div>
      <section aria-label="Notable characters">
        <SectionTitle>Notable characters</SectionTitle>
        <ul className="grid grid-cols-2 gap-2">
          {sheets.map((c) => (
            <li key={c.id}>
              <Link
                to="/characters/$characterId"
                params={{ characterId: c.id }}
                className="plate grid aspect-square place-items-center p-2 text-center hover:border-primary/55"
              >
                <UserRound aria-hidden="true" className="size-8 opacity-60" strokeWidth={1} />
                <span className="font-display">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        {notes ? (
          <div className="mt-3 text-sm">
            <RichText text={notes} />
          </div>
        ) : sheets.length === 0 ? (
          <p className="text-muted-foreground">None recorded yet.</p>
        ) : null}
      </section>
      {names.length > 0 ? (
        <section aria-label="Related races">
          <SectionTitle>Related races</SectionTitle>
          <RichText
            text={names
              .map((n) => (linkFor(n) ? `* [[${n}]]` : `* ${n}`))
              .filter((line, i, all) => all.indexOf(line) === i)
              .join("\n")}
          />
        </section>
      ) : null}
    </aside>
  );
}

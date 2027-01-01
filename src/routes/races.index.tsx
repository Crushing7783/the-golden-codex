import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader, SectionTitle } from "@/components/codex/bits";
import { CODEX_NAME } from "@/lib/codex-data";
import { RACES } from "@/lib/lore";

export const Route = createFileRoute("/races/")({
  head: () => ({ meta: [{ title: `Races | ${CODEX_NAME}` }] }),
  component: RacesPage,
});

function RacesPage() {
  const groups = [...new Set(RACES.map((r) => r.meta.group ?? "Other"))].sort();
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="The archive" title="Races">
        <p>{RACES.length} peoples, by group.</p>
      </PageHeader>
      {groups.map((group) => (
        <section key={group} aria-label={group}>
          <SectionTitle>{group}</SectionTitle>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RACES.filter((r) => (r.meta.group ?? "Other") === group).map((race) => (
              <li key={race.id}>
                <Link
                  to="/races/$raceId"
                  params={{ raceId: race.id }}
                  className="plate block p-4 font-display text-xl hover:border-primary/55"
                >
                  {race.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

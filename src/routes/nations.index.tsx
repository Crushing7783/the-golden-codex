import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader } from "@/components/codex/bits";
import { CODEX_NAME } from "@/lib/codex-data";
import { NATIONS } from "@/lib/lore";

export const Route = createFileRoute("/nations/")({
  head: () => ({ meta: [{ title: `Nations | ${CODEX_NAME}` }] }),
  component: NationsPage,
});

function NationsPage() {
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="The archive" title="Nations">
        <p>Realms, rulers and borders.</p>
      </PageHeader>
      <ul className="grid gap-4 sm:grid-cols-2">
        {NATIONS.map((nation) => (
          <li key={nation.id}>
            <Link
              to="/nations/$nationId"
              params={{ nationId: nation.id }}
              className="plate block p-5 hover:border-primary/55"
            >
              <span className="block font-display text-2xl">{nation.name}</span>
              <span className="block text-muted-foreground">{nation.meta.region}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

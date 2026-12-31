import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import {
  ELEMENT_STYLES,
  ElementTag,
  PageHeader,
  Placeholder,
  SectionTitle,
} from "@/components/codex/bits";
import { EntryError, MissingEntry } from "@/components/codex/coming-soon";
import { CHARACTERS, CODEX_NAME, MATCHUPS } from "@/lib/codex-data";
import { elementId, findElement, movesOfElement, sigilLabel } from "@/lib/moves";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/elements/$elementId")({
  loader: ({ params }) => {
    const element = findElement(params.elementId);
    if (!element) throw notFound();
    return { element };
  },
  head: ({ loaderData }) => {
    const title = `${loaderData?.element ?? "Element"} | ${CODEX_NAME}`;
    const description = "An element of the world: its nature, reputation and moves.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: ElementPage,
  notFoundComponent: () => <MissingEntry title="No such element" />,
  errorComponent: EntryError,
});

const SECTIONS_OF_TEXT = [
  { title: "Stereotypes", note: "How people who wield this element are typecast." },
  { title: "Cultural views", note: "How different peoples regard this element." },
  { title: "Properties", note: "What this element is and how it behaves." },
];

const MATCHUP_GROUPS = [
  { key: "strongAgainst", title: "Strong against" },
  { key: "weakAgainst", title: "Weak against" },
  { key: "noEffectOn", title: "No effect on" },
] as const;

function ElementPage() {
  const { element } = Route.useLoaderData();
  const { icon: Icon, text, tint } = ELEMENT_STYLES[element];
  const moves = movesOfElement(element);
  const matchup = MATCHUPS.find((m) => m.name === element);

  return (
    <div className="space-y-8">
      <Link
        to="/elements"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All elements
      </Link>
      <PageHeader
        eyebrow="Element"
        title={element}
        aside={
          <span className={cn("grid size-20 place-items-center rounded-md border", tint)}>
            <Icon aria-hidden="true" strokeWidth={1} className={cn("size-10", text)} />
          </span>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid content-start gap-6 md:grid-cols-2">
          {SECTIONS_OF_TEXT.map((section) => (
            <section key={section.title} aria-label={section.title} className="md:col-span-2">
              <SectionTitle>{section.title}</SectionTitle>
              <Placeholder>{section.note} Not written yet.</Placeholder>
            </section>
          ))}
          {MATCHUP_GROUPS.map(({ key, title }) => (
            <section key={key} aria-label={title} className="md:col-span-2">
              <SectionTitle>{title}</SectionTitle>
              <ul className="flex flex-wrap gap-2">
                {matchup?.[key].length ? (
                  matchup[key].map((other) => (
                    <li key={other}>
                      <Link
                        to="/elements/$elementId"
                        params={{ elementId: elementId(other) }}
                        className="inline-block rounded-sm hover:brightness-125"
                      >
                        <ElementTag element={other} />
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="text-muted-foreground">None</li>
                )}
              </ul>
            </section>
          ))}
        </div>

        <section aria-label="Moves">
          <SectionTitle>Moves</SectionTitle>
          <ul className="plate divide-y">
            {moves.map((move) => (
              <li key={move.id}>
                <Link
                  to="/moves/$moveId"
                  params={{ moveId: move.id }}
                  className="group block px-4 py-3"
                >
                  <span className="block font-display text-lg underline decoration-primary/50 underline-offset-4 group-hover:text-primary">
                    {move.name}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {move.type ?? "Type not set"} · Sigils: {sigilLabel(move.sigils)}
                    {move.knownBy.length > 0
                      ? ` · Known by ${CHARACTERS.filter((c) => move.knownBy.includes(c.id))
                          .map((c) => c.name)
                          .join(", ")}`
                      : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

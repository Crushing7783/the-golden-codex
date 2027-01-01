import { createFileRoute, notFound } from "@tanstack/react-router";
import { ImageIcon } from "lucide-react";

import { PageHeader, Placeholder, SectionTitle } from "@/components/codex/bits";
import { MissingEntry } from "@/components/codex/coming-soon";
import { RichText } from "@/components/codex/rich-text";
import { useStoryPoint } from "@/components/codex/story-point";
import { CODEX_NAME } from "@/lib/codex-data";
import { findNation, forArc } from "@/lib/lore";
import { arcName } from "@/lib/stats";

export const Route = createFileRoute("/nations/$nationId")({
  loader: ({ params }) => {
    const nation = findNation(params.nationId);
    if (!nation) throw notFound();
    return { nation };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.nation.name ?? "Nation"} | ${CODEX_NAME}` }],
  }),
  component: NationPage,
  notFoundComponent: () => <MissingEntry title="No such nation" />,
});

const FACTS = [
  ["also", "Also called"],
  ["region", "Region"],
  ["climate", "Climate"],
  ["access", "Access"],
  ["architecture", "Style"],
  ["naming", "Naming"],
];

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");

function NationPage() {
  const { nation } = Route.useLoaderData();
  const { arc } = useStoryPoint();

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Nation" title={nation.name}>
        <p>
          Showing {arcName(arc)}. Use the arc selector above to see how leaders, politics and places
          change.
        </p>
      </PageHeader>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-8">
          {nation.sections.map(({ title, body }) => {
            const text = forArc(body, arc);
            return (
              <section key={title} id={anchor(title)} aria-label={title} className="scroll-mt-20">
                <SectionTitle>{title}</SectionTitle>
                {text ? <RichText text={text} /> : <Placeholder>Not written yet.</Placeholder>}
              </section>
            );
          })}
        </div>
        <aside className="space-y-4">
          <div className="plate grid aspect-[4/3] place-items-center text-muted-foreground">
            <div className="text-center">
              <ImageIcon aria-hidden="true" className="mx-auto size-12 opacity-60" />
              <p className="eyebrow mt-2">Gallery to come</p>
            </div>
          </div>
          <dl className="plate divide-y">
            {FACTS.map(([key = "", label]) =>
              nation.meta[key] ? (
                <div key={key} className="px-4 py-3">
                  <dt className="eyebrow">{label}</dt>
                  <dd>{nation.meta[key]}</dd>
                </div>
              ) : null,
            )}
          </dl>
          <nav aria-label="On this page" className="plate p-4 text-sm">
            {nation.sections.map(({ title }) => (
              <a key={title} href={`#${anchor(title)}`} className="block py-0.5 hover:text-primary">
                {title}
              </a>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}

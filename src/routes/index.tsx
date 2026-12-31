import { createFileRoute, Link } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";

import { SECTION_ICONS } from "@/components/codex/app-sidebar";
import { PageHeader, SampleTag, SectionTitle } from "@/components/codex/bits";
import { SectionLink } from "@/components/codex/section-link";
import { useStoryPoint } from "@/components/codex/story-point";
import { ARCS, CHARACTERS, CODEX_NAME, RECORDED_CHAPTER, SECTIONS, WUKONG } from "@/lib/codex-data";
import { arcName, chapterLabel } from "@/lib/stats";
import { chapterNumber } from "@/lib/story";

const DESCRIPTION = "Characters, powers and history of a private fantasy world.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `Home | ${CODEX_NAME}` },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: `Home | ${CODEX_NAME}` },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});

const BUILT = new Set<string>(["characters", "progression", "elements", "moves"]);

/** Made up: the design preview keeps no edit history. */
const RECENT = [
  { title: "Wukong", kind: "Character", when: "Today" },
  { title: "Raijū", kind: "Move", when: "Yesterday" },
  { title: "The Shadow Garden", kind: "Storyline", when: "3 days ago" },
  { title: "Kaminari", kind: "Place", when: "Last week" },
];

function Home() {
  const { latest, counts } = useStoryPoint();

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="A private codex" title={CODEX_NAME}>
        <p>The story stands at {chapterLabel(latest, counts)}.</p>
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label="Sections">
          <SectionTitle>Sections</SectionTitle>
          <ul className="grid gap-3 sm:grid-cols-2">
            {SECTIONS.map((section) => {
              const Icon = SECTION_ICONS[section.slug];
              return (
                <li key={section.slug}>
                  <SectionLink
                    slug={section.slug}
                    className="plate flex h-full gap-4 p-4 transition-colors hover:border-primary/55 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Icon aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
                    <span className="min-w-0">
                      <span className="block font-display text-lg leading-snug">
                        {section.title}
                      </span>
                      <span className="block text-sm text-muted-foreground">{section.blurb}</span>
                      {BUILT.has(section.slug) ? null : (
                        <span className="eyebrow mt-2 block opacity-70">Coming soon</span>
                      )}
                    </span>
                  </SectionLink>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="space-y-8">
          <Warnings />
          <section aria-label="Recently edited">
            <SectionTitle note={<SampleTag />}>Recently edited</SectionTitle>
            <ul className="plate divide-y">
              {RECENT.map((page) => (
                <li
                  key={page.title}
                  className="flex items-baseline justify-between gap-3 px-4 py-3"
                >
                  <span className="min-w-0">
                    <span className="block truncate">{page.title}</span>
                    <span className="eyebrow">{page.kind}</span>
                  </span>
                  <span className="shrink-0 text-sm text-muted-foreground">{page.when}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

/** Gaps found in the archive's own data. */
function Warnings() {
  const { counts } = useStoryPoint();
  const missing = WUKONG.relationships.filter((r) => !CHARACTERS.some((c) => c.id === r.id));
  const unwritten = ARCS.filter((a) => (counts[a.id - 1] ?? 0) > a.chapters);

  return (
    <section aria-label="Warnings">
      <SectionTitle>Warnings</SectionTitle>
      <ul className="plate divide-y">
        {unwritten.map((a) => (
          <Warning key={a.id}>
            {arcName(a.id)} has chapters past{" "}
            {chapterNumber({ arc: a.id, chapter: a.chapters }, counts)} with no stats of their own
            yet.
          </Warning>
        ))}
        <Warning>
          {missing.map((r) => r.name).join(" and ")} are linked to{" "}
          <Link
            to="/characters/$characterId"
            params={{ characterId: "wukong" }}
            className="text-primary underline underline-offset-4"
          >
            Wukong
          </Link>{" "}
          but have no character sheet.
        </Warning>
        <Warning>
          Stats before Chapter {chapterNumber(RECORDED_CHAPTER, counts)} of{" "}
          {arcName(RECORDED_CHAPTER.arc)} are sample values, not your own.
        </Warning>
      </ul>
    </section>
  );
}

function Warning({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3 px-4 py-3 text-sm">
      <TriangleAlert aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
      <span>{children}</span>
    </li>
  );
}

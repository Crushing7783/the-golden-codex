import { createFileRoute, Link } from "@tanstack/react-router";

import { ELEMENT_STYLES, PageHeader } from "@/components/codex/bits";
import { CODEX_NAME, ELEMENTS } from "@/lib/codex-data";
import { elementId, movesOfElement } from "@/lib/moves";
import { cn } from "@/lib/utils";

const TITLE = `Elements | ${CODEX_NAME}`;
const DESCRIPTION = "The elements of the world and the moves that draw on them.";

export const Route = createFileRoute("/elements/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: ElementsPage,
});

function ElementsPage() {
  return (
    <div className="space-y-8">
      <PageHeader eyebrow="The archive" title="Elements">
        <p>Choose an element to read its page.</p>
      </PageHeader>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ELEMENTS.map((element) => {
          const { icon: Icon, text, tint } = ELEMENT_STYLES[element];
          const count = movesOfElement(element).length;
          return (
            <li key={element}>
              <Link
                to="/elements/$elementId"
                params={{ elementId: elementId(element) }}
                className="plate block h-full p-3 text-center transition-colors hover:border-primary/55 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span
                  className={cn("grid aspect-[4/3] place-items-center rounded-sm border", tint)}
                >
                  <Icon aria-hidden="true" strokeWidth={1} className={cn("size-16", text)} />
                </span>
                <span className="mt-3 block font-display text-2xl">{element}</span>
                <span className="eyebrow block pb-1">
                  {count} {count === 1 ? "move" : "moves"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

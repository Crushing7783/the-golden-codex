import { createFileRoute, notFound } from "@tanstack/react-router";

import { ComingSoon } from "@/components/codex/coming-soon";
import { CODEX_NAME, SECTIONS } from "@/lib/codex-data";

export const Route = createFileRoute("/$section")({
  loader: ({ params }) => {
    const section = SECTIONS.find((s) => s.slug === params.section);
    if (!section) throw notFound();
    return { title: section.title };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.title ?? "Not found"} | ${CODEX_NAME}` }],
  }),
  component: SectionPage,
});

function SectionPage() {
  const { title } = Route.useLoaderData();
  return <ComingSoon title={title} />;
}

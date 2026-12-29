import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/codex/coming-soon";
import { CODEX_NAME } from "@/lib/codex-data";

export const Route = createFileRoute("/progression")({
  head: () => ({ meta: [{ title: `Character Progression | ${CODEX_NAME}` }] }),
  component: ProgressionPage,
});

function ProgressionPage() {
  return <ComingSoon title="Character Progression" />;
}

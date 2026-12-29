import { createFileRoute } from "@tanstack/react-router";

import { ComingSoon } from "@/components/codex/coming-soon";
import { CODEX_NAME, findCharacter } from "@/lib/codex-data";

export const Route = createFileRoute("/characters/$characterId")({
  head: () => ({ meta: [{ title: `Character | ${CODEX_NAME}` }] }),
  component: CharacterPage,
});

function CharacterPage() {
  const { characterId } = Route.useParams();
  return <ComingSoon title={findCharacter(characterId)?.name ?? "Character"} />;
}

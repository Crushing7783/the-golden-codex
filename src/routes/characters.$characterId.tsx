import { createFileRoute } from "@tanstack/react-router";

import { CharacterSheet } from "@/components/codex/character-sheet";
import { ComingSoon } from "@/components/codex/coming-soon";
import { CODEX_NAME, findCharacter } from "@/lib/codex-data";

export const Route = createFileRoute("/characters/$characterId")({
  head: ({ params }) => {
    const title = `${findCharacter(params.characterId)?.name ?? "Character"} | ${CODEX_NAME}`;
    const description = "Attributes, moves and bonds of a character in the archive.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: CharacterPage,
});

function CharacterPage() {
  const { characterId } = Route.useParams();
  const character = findCharacter(characterId);

  // Only Wukong's sheet is designed so far.
  if (character?.id !== "wukong") return <ComingSoon title={character?.name ?? "Character"} />;
  return <CharacterSheet character={character} />;
}

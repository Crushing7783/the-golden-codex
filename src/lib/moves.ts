import { ELEMENTS, KNOWN_MOVES, MOVES, type Element, type Move } from "@/lib/codex-data";

/** Lets "raiju" find "Raijū" and "jorogumo" find "Jorōgumo". */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export const elementId = (element: Element) => element.toLowerCase();

export const findElement = (id: string) => ELEMENTS.find((e) => elementId(e) === id);

export const findMove = (id: string) => MOVES.find((m) => m.id === id);

export const movesOfElement = (element: Element) => MOVES.filter((m) => m.element === element);

/** In the order they are listed for that character. */
export const movesKnownBy = (characterId: string) =>
  (KNOWN_MOVES[characterId] ?? []).flatMap((id) => findMove(id) ?? []);

/** Moves whose name contains the query, within one element id or "all". */
export function filterMoves(query: string, element: string): Move[] {
  const wanted = plain(query.trim());
  return MOVES.filter(
    (m) =>
      (element === "all" || elementId(m.element) === element) && plain(m.name).includes(wanted),
  );
}

export const sigilLabel = (sigils: Move["sigils"]) =>
  sigils === null ? "Not set" : sigils === "1-2" ? "1 or 2" : sigils;

export const upgradesOf = (id: string) => MOVES.filter((m) => m.upgradeOf === id);

/** Pairs of a move and its upgrade that one character holds at once, which is not allowed. */
export function upgradeConflicts(moveIds: string[]) {
  return MOVES.filter(
    (m) => m.upgradeOf && moveIds.includes(m.id) && moveIds.includes(m.upgradeOf),
  ).map((m) => [findMove(m.upgradeOf as string) as Move, m] as const);
}

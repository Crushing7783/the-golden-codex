import { ELEMENTS, MOVES, type Element, type Move } from "@/lib/codex-data";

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

export const movesKnownBy = (characterId: string) =>
  MOVES.filter((m) => m.knownBy.includes(characterId));

/** Moves whose name contains the query, within one element id or "all". */
export function filterMoves(query: string, element: string): Move[] {
  const wanted = plain(query.trim());
  return MOVES.filter(
    (m) =>
      (element === "all" || elementId(m.element) === element) && plain(m.name).includes(wanted),
  );
}

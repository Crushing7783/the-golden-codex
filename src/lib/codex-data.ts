import characters from "@/data/characters.json";
import matchups from "@/data/elements.json";
import movepool from "@/data/moves.json";
import bonds from "@/data/relationships.json";
import story from "@/data/story.json";
/**
 * All world data for the design preview. Values the author supplied describe the
 * current chapter; chapter numbering and every earlier value are samples.
 */

export const CODEX_NAME = "The Gilded Archive";

export const STAT_KEYS = [
  "strength",
  "defense",
  "speed",
  "maneuverability",
  "energyLevel",
  "energyControl",
] as const;

export type StatKey = (typeof STAT_KEYS)[number];
export type Stats = Record<StatKey, number>;

export const STAT_LABELS: Record<StatKey, string> = {
  strength: "Strength",
  defense: "Defense",
  speed: "Speed",
  maneuverability: "Maneuverability",
  energyLevel: "Energy Level",
  energyControl: "Energy Control",
};

export const STAT_MAX = 20;

/** Content lives in src/data/*.json; this file gives it types. */
export const ARCS = story.arcs;

/** The chapter whose stats the author supplied. Every earlier value is a sample. */
export const RECORDED_CHAPTER_ID = story.recordedChapterId;

/** Strength, Defense, Speed, Maneuverability, Energy Level, Energy Control */
type StatRow = [number, number, number, number, number, number];

export type Character = {
  id: string;
  name: string;
  race: string;
  region: string;
  age?: number | null;
  affinities: Element[];
  /** Move ids from src/data/moves.json. */
  moves: string[];
  /** Stats by chapter id. A chapter with no entry keeps the one before. */
  history: Record<string, StatRow>;
};

export const CHARACTERS: Character[] = characters.map(({ stats, affinities, ...rest }) => ({
  ...rest,
  affinities: affinities as Element[],
  history: stats as unknown as Record<string, StatRow>,
}));

export function findCharacter(id: string) {
  return CHARACTERS.find((c) => c.id === id);
}

export const ELEMENTS = [
  "Fire",
  "Water",
  "Flora",
  "Beast",
  "Shadow",
  "Light",
  "Psychic",
  "Qi",
  "Artic",
  "Ghost",
  "Aero",
  "Ground",
  "Electric",
  "Rock",
  "Metal",
  "Toxin",
  "Draco",
  "Angel",
  "Demon",
] as const;

export type Element = (typeof ELEMENTS)[number];

export type ElementMatchup = {
  name: Element;
  strongAgainst: Element[];
  weakAgainst: Element[];
  noEffectOn: Element[];
};

export const MATCHUPS = matchups as ElementMatchup[];

export type Move = {
  id: string;
  name: string;
  element: Element;
  type: string | null;
  sigils: "1" | "2" | "1-2" | null;
  tags: string[];
  /** Empty when the move is on a sheet but not yet in the movepool. */
  description: string;
  /** The move this one upgrades. A character holds one or the other. */
  upgradeOf?: string;
  /** Character ids. */
  knownBy: string[];
};

export const KNOWN_MOVES: Record<string, string[]> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c.moves]),
);

export const MOVES: Move[] = (movepool as Omit<Move, "knownBy">[]).map((move) => ({
  ...move,
  knownBy: Object.keys(KNOWN_MOVES).filter((id) => KNOWN_MOVES[id]?.includes(move.id)),
}));

/** People named on a sheet who have no sheet of their own yet. */
export const OTHER_PEOPLE: Record<string, string> = bonds.peopleWithoutSheets;

/** Each bond is written once; both sheets read it. `aIs` is what a is to b. */
export const RELATIONSHIPS = bonds.bonds;

export const personName = (id: string) => findCharacter(id)?.name ?? OTHER_PEOPLE[id] ?? id;

export function relationshipsOf(id: string) {
  return RELATIONSHIPS.filter((r) => r.a === id || r.b === id).map((r) => {
    const other = r.a === id ? r.b : r.a;
    return {
      id: other,
      name: personName(other),
      bond: r.a === id ? r.bIs : r.aIs,
      status: r.status,
    };
  });
}

export const SECTIONS = [
  { slug: "characters", title: "Characters", blurb: "Sheets, portraits and bonds" },
  { slug: "progression", title: "Character Progression", blurb: "How strength changes over time" },
  { slug: "elements", title: "Elements", blurb: "Affinities and their rules" },
  { slug: "moves", title: "Moves", blurb: "Techniques and who wields them" },
  { slug: "nations", title: "Nations", blurb: "Realms, rulers and borders" },
  { slug: "places", title: "Places", blurb: "Cities, ruins and landmarks" },
  { slug: "races", title: "Races", blurb: "Peoples of the world" },
  { slug: "resources", title: "Resources", blurb: "Materials, relics and trade" },
  { slug: "storyline", title: "Storyline", blurb: "Arcs and chapter notes" },
  { slug: "timeline", title: "Timeline", blurb: "Events in their order" },
  { slug: "map", title: "Map", blurb: "The known lands" },
  { slug: "powerscaling", title: "Powerscaling", blurb: "Who stands above whom" },
] as const;

export type SectionSlug = (typeof SECTIONS)[number]["slug"];

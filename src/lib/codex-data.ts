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

/**
 * The arcs and how many chapters each has so far. This is the one place to raise a
 * count or add an arc; every selector, table and chart follows it.
 */
export const ARCS = [
  { id: 1, name: "The THK Order", chapters: 13 },
  { id: 2, name: "The Shadow Garden", chapters: 5 },
];

/** The chapter whose stats the author supplied. Every earlier value is a sample. */
export const RECORDED_CHAPTER = { arc: 2, chapter: 5 };

/** Strength, Defense, Speed, Maneuverability, Energy Level, Energy Control */
type StatRow = [number, number, number, number, number, number];

export type Character = {
  id: string;
  name: string;
  race: string;
  region: string;
  /** Rows by arc number, one per chapter. A chapter with no row keeps the one before. */
  history: Record<number, StatRow[]>;
};

const REGION = "Gardenia / Kaminari";

export const CHARACTERS: Character[] = [
  {
    id: "wukong",
    name: "Wukong",
    race: "Human",
    region: REGION,
    history: {
      1: [
        [6, 4, 8, 6, 9, 3],
        [6, 4, 8, 6, 9, 3],
        [7, 4, 9, 6, 9, 3],
        [7, 4, 9, 6, 9, 3],
        [7, 4, 9, 6, 10, 3],
        [8, 5, 9, 7, 10, 4],
        [8, 5, 9, 7, 10, 4],
        [8, 5, 10, 8, 11, 4],
        [8, 5, 10, 8, 11, 4],
        [9, 5, 10, 8, 11, 4],
        [9, 6, 11, 8, 11, 5],
        [9, 6, 11, 8, 11, 5],
        [10, 7, 11, 9, 12, 5],
      ],
      2: [
        [10, 7, 11, 9, 12, 5],
        [11, 7, 12, 9, 13, 6],
        [11, 7, 12, 10, 13, 6],
        [11, 7, 12, 10, 13, 6],
        [12, 6, 13, 10, 14, 7],
      ],
    },
  },
  {
    id: "mio",
    name: "Mio",
    race: "Jorōgumo",
    region: REGION,
    history: {
      1: [
        [10, 7, 8, 6, 6, 5],
        [10, 7, 8, 6, 6, 5],
        [11, 7, 8, 6, 6, 5],
        [11, 7, 8, 6, 6, 5],
        [11, 8, 9, 6, 7, 6],
        [11, 8, 9, 6, 7, 6],
        [12, 8, 9, 7, 7, 6],
        [12, 8, 9, 7, 7, 6],
        [12, 8, 9, 7, 7, 6],
        [13, 8, 9, 7, 7, 7],
        [13, 8, 9, 7, 7, 7],
        [13, 9, 10, 7, 8, 7],
        [13, 9, 10, 7, 8, 7],
      ],
      2: [
        [13, 9, 10, 7, 8, 7],
        [14, 9, 11, 8, 8, 7],
        [14, 9, 11, 8, 9, 8],
        [14, 9, 11, 8, 9, 8],
        [15, 9, 10, 8, 8, 8],
      ],
    },
  },
  {
    id: "kazama",
    name: "Kazama",
    race: "Fairy",
    region: REGION,
    history: {
      1: [
        [3, 4, 5, 4, 12, 11],
        [3, 4, 5, 4, 12, 11],
        [3, 5, 5, 4, 12, 12],
        [3, 5, 5, 4, 12, 12],
        [3, 5, 6, 4, 13, 13],
        [3, 5, 6, 4, 13, 13],
        [3, 5, 6, 5, 14, 13],
        [3, 5, 6, 5, 14, 13],
        [4, 6, 6, 5, 14, 14],
        [4, 6, 6, 5, 14, 14],
        [4, 6, 6, 5, 14, 14],
        [4, 6, 6, 5, 15, 15],
        [4, 6, 6, 5, 15, 15],
      ],
      2: [
        [4, 6, 6, 5, 15, 15],
        [4, 6, 7, 6, 16, 15],
        [4, 7, 7, 6, 16, 16],
        [4, 7, 7, 6, 16, 16],
        [4, 7, 7, 6, 17, 17],
      ],
    },
  },
];

export function findCharacter(id: string) {
  return CHARACTERS.find((c) => c.id === id);
}

export const ELEMENTS = [
  "Electric",
  "Shadow",
  "Beast",
  "Flora",
  "Metal",
  "Aero",
  "Light",
  "Toxin",
] as const;

export type Element = (typeof ELEMENTS)[number];

export type Move = {
  id: string;
  name: string;
  element: Element;
  /** Character ids. */
  knownBy: string[];
};

/** Sample moves. Character sheets, element pages and move pages all read this one list. */
export const MOVES: Move[] = [
  { id: "raijin-punch", name: "Raijin Punch", element: "Electric", knownBy: ["wukong"] },
  { id: "thunder", name: "Thunder", element: "Electric", knownBy: ["wukong"] },
  { id: "raiju", name: "Raijū", element: "Electric", knownBy: ["wukong"] },
  { id: "negoto", name: "Negoto", element: "Shadow", knownBy: ["wukong"] },
  { id: "shadow-stalk", name: "Shadow Stalk", element: "Shadow", knownBy: ["mio"] },
  { id: "grasshopper", name: "Grasshopper", element: "Beast", knownBy: ["wukong"] },
  { id: "leaf-blade", name: "Leaf Blade", element: "Flora", knownBy: ["wukong"] },
  { id: "sakura-cutter", name: "Sakura Cutter", element: "Flora", knownBy: ["kazama"] },
  { id: "iron-tail", name: "Iron Tail", element: "Metal", knownBy: ["wukong"] },
  { id: "afterimage", name: "Afterimage", element: "Aero", knownBy: ["wukong"] },
  { id: "jinghua", name: "Jìnghuà", element: "Light", knownBy: ["kazama"] },
  { id: "cross-poison", name: "Cross Poison", element: "Toxin", knownBy: ["mio"] },
  { id: "hemotoxin", name: "Hemotoxin", element: "Toxin", knownBy: ["mio"] },
  { id: "spider-web", name: "Spider Web", element: "Toxin", knownBy: ["mio"] },
];

export const WUKONG = {
  age: 28,
  affinities: ["Shadow", "Electric"] as Element[],
  relationships: [
    { id: "emma", name: "Emma", bond: "Subordinate" },
    { id: "kazama", name: "Kazama", bond: "Subordinate" },
    { id: "lu-bu", name: "Lu Bu", bond: "Rival" },
  ],
};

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

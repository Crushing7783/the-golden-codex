/**
 * Races and nations are one Markdown file each in src/data. Edit or replace a file to
 * change its page: a header between `---` lines, then one `## ` heading per section.
 */
import { CHARACTERS, ELEMENTS } from "@/lib/codex-data";
import { plain } from "@/lib/moves";

type Meta = {
  name?: string;
  group?: string;
  related?: string;
  nicknames?: string;
  region?: string;
  also?: string;
  [key: string]: string | undefined;
};

export type Entry = {
  id: string;
  name: string;
  meta: Meta;
  sections: { title: string; body: string }[];
};

export function parseEntry(path: string, text: string): Entry {
  const [, head = "", rest = text] =
    /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text.replace(/\r/g, "")) ?? [];
  const meta: Meta = Object.fromEntries(
    head.split("\n").flatMap((line) => {
      const at = line.indexOf(":");
      return at > 0 ? [[line.slice(0, at).trim(), line.slice(at + 1).trim()]] : [];
    }),
  );
  const sections = rest
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [title = "", ...body] = part.split("\n");
      return { title: title.trim(), body: body.join("\n").trim() };
    });
  const id = path.split("/").pop()?.replace(/\.md$/, "") ?? "";
  return { id, name: meta.name ?? id, meta, sections };
}

const load = (files: Record<string, unknown>) =>
  Object.entries(files)
    .map(([path, text]) => parseEntry(path, text as string))
    .sort((a, b) => a.name.localeCompare(b.name));

export const RACES = load(
  import.meta.glob("../data/races/*.md", { query: "?raw", import: "default", eager: true }),
);
export const NATIONS = load(
  import.meta.glob("../data/nations/*.md", { query: "?raw", import: "default", eager: true }),
);

export const findRace = (id: string) => RACES.find((r) => r.id === id);
export const findNation = (id: string) => NATIONS.find((n) => n.id === id);
export const raceByName = (name: string) => RACES.find((r) => plain(r.name) === plain(name));

export type LinkTarget =
  | { to: "/races/$raceId"; params: { raceId: string } }
  | { to: "/nations/$nationId"; params: { nationId: string } }
  | { to: "/elements/$elementId"; params: { elementId: string } }
  | { to: "/characters/$characterId"; params: { characterId: string } };

/** Other spellings used inside [[links]]. */
const ALIASES: Record<string, string> = {
  "autumn elves": "autumn elf",
  "night elves": "night elf",
  "scale elves": "scale elf",
  pixies: "pixie",
  thk: "the heavenly kingdom",
};

/** Where a [[name]] leads, or null while nothing has a page for it. */
export function linkFor(name: string): LinkTarget | null {
  const key = ALIASES[plain(name)] ?? plain(name);
  const race = RACES.find((r) => plain(r.name) === key);
  if (race) return { to: "/races/$raceId", params: { raceId: race.id } };
  const nation = NATIONS.find((n) => plain(n.name) === key);
  if (nation) return { to: "/nations/$nationId", params: { nationId: nation.id } };
  const element = ELEMENTS.find((e) => plain(e) === key);
  if (element) return { to: "/elements/$elementId", params: { elementId: element.toLowerCase() } };
  const character = CHARACTERS.find((c) => plain(c.name) === key);
  if (character) return { to: "/characters/$characterId", params: { characterId: character.id } };
  return null;
}

/** Keeps the shared text and the blocks under "### Arc N" that match the arc being read. */
export function forArc(body: string, arc: number) {
  let shown = true;
  return body
    .split("\n")
    .filter((line) => {
      const heading = /^#{3,4} (?:Arc (\d+))?/.exec(line);
      if (!heading) return shown;
      shown = !heading[1] || Number(heading[1]) === Math.min(arc, 2);
      return shown && !heading[1];
    })
    .join("\n")
    .trim();
}

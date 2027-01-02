# The Gilded Archive: project guide

A private, offline-first world bible. Read this before changing anything.

## Where content lives

| File | Holds |
| --- | --- |
| `src/data/characters.json` | Sheets, known moves, stats by chapter id |
| `src/data/relationships.json` | Bonds (written once, shown on both sheets) |
| `src/data/story.json` | Arcs and chapter ids in reading order |
| `src/data/moves.json` | Movepool; `upgradeOf` links an upgrade to its base |
| `src/data/elements.json` | Element matchups |
| `src/data/eras.json` | THK eras (Emperor reigns), oldest first |
| `src/data/timeline.json` | Timeline events; `chapter` is a chapter id or null |
| `src/data/races/*.md` | One file per race: header, then `## ` sections |
| `src/data/nations/*.md` | One file per nation; `### Arc 1` blocks change with the arc selector |

## Rules

- Change content in `src/data` only. Change code only for new features.
- Do not invent or shorten lore. Flag contradictions; do not fix them.
- Each fact is stored once. Views are generated from it.
- A chapter id never changes. A chapter with no stats keeps the previous ones.
- Stats: Strength, Defense, Speed, Maneuverability, Energy Level, Energy Control (0-20 base).
  Transformations (up to +10 each) are not built yet.
- Rank from total: S 89+, A 75-88, B 60-74, C 45-59, D 20-44, E 0-19.
- A character holds a move or its upgrade, never both.
- Never work out a THK date from an Ellasium date, or the other way round.
- Timeline order: THK date, then AW year, then `order`. Give an event missing a date an `order`
  number between its neighbours' (the first two events use 10 and 20).
- Spell the element "Artic" and use "Toxin". Angel and Demon are strong and weak against each other on purpose.
- After any change run `bun run test` (or `bunx vitest run`).

## Not built yet

- Saving and editing in the app, and running offline as a local app
- Places, resources, storyline, map, powerscaling
- Showing upgraded moves separately from their base, so it is clear who knows which
- A better name for the "Tech" move type

## Later design notes

- THK time averages 10 to 1 against Ellasium but is uneven: store both dates.
- Map geography is edited in Azgaar. Dated ownership and character positions belong to the app.

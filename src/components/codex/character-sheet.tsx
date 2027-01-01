import { Link } from "@tanstack/react-router";
import { ImageIcon, UserRound } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import { ElementTag, PageHeader, RankSeal, SampleTag, SectionTitle } from "@/components/codex/bits";
import { useRankBands } from "@/components/codex/rank-bands";
import { useStoryPoint } from "@/components/codex/story-point";
import {
  STAT_KEYS,
  STAT_LABELS,
  STAT_MAX,
  findCharacter,
  relationshipsOf,
  type Character,
  type Stats,
} from "@/lib/codex-data";
import { raceByName } from "@/lib/lore";
import { movesKnownBy } from "@/lib/moves";
import { chapterLabel, isCarriedOver, isSample, rankFor, statsAt, totalOf } from "@/lib/stats";

export function CharacterSheet({ character }: { character: Character }) {
  const { arc, chapter, outline } = useStoryPoint();
  const { bands } = useRankBands();
  const ref = { arc, chapter };
  const stats = statsAt(character, ref, outline);
  const total = totalOf(stats);
  const relationships = relationshipsOf(character.id);
  const moves = movesKnownBy(character.id);
  const race = raceByName(character.race);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Character sheet"
        title={character.name}
        aside={
          <div className="flex items-center gap-6 pr-2">
            <RankSeal rank={rankFor(total, bands)} size="lg" />
            <p className="text-right">
              <span className="eyebrow block">Total</span>
              <span className="font-display text-3xl text-primary tabular-nums">{total}</span>
              <span className="text-muted-foreground"> of {STAT_KEYS.length * STAT_MAX}</span>
            </p>
          </div>
        }
      >
        <p className="flex flex-wrap items-center gap-2">
          Stats at {chapterLabel(ref, outline)}
          {isSample(ref, outline) ? <SampleTag /> : null}
          {isCarriedOver(ref, outline) ? <SampleTag>Carried over</SampleTag> : null}
        </p>
      </PageHeader>

      <div className="grid gap-8 md:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="plate grid aspect-[3/4] place-items-center">
            <div className="text-center text-muted-foreground">
              <UserRound
                aria-hidden="true"
                strokeWidth={0.75}
                className="mx-auto size-24 opacity-60"
              />
              <p className="eyebrow mt-2">Portrait to come</p>
            </div>
          </div>
          <ul aria-label="Gallery" className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((n) => (
              <li key={n} className="plate grid aspect-square place-items-center">
                <ImageIcon aria-hidden="true" className="size-5 text-muted-foreground/60" />
                <span className="sr-only">Empty gallery frame {n}</span>
              </li>
            ))}
          </ul>
          <dl className="plate divide-y">
            <Fact label="Race">
              {race ? (
                <Link
                  to="/races/$raceId"
                  params={{ raceId: race.id }}
                  className="underline decoration-primary/50 underline-offset-4 hover:text-primary"
                >
                  {race.name}
                </Link>
              ) : (
                character.race
              )}
            </Fact>
            <Fact label="Age">{character.age ?? <NotSet />}</Fact>
            <Fact label="Location">{character.region}</Fact>
            <Fact label="Affinities">
              {character.affinities.length > 0 ? (
                <span className="mt-1 flex flex-wrap gap-2">
                  {character.affinities.map((element) => (
                    <ElementTag key={element} element={element} />
                  ))}
                </span>
              ) : (
                <NotSet />
              )}
            </Fact>
          </dl>
        </aside>

        <div className="min-w-0 space-y-8">
          <section aria-label="Attributes">
            <SectionTitle>Attributes</SectionTitle>
            <div className="plate grid items-center gap-6 p-5 xl:grid-cols-2">
              <StatRadar stats={stats} />
              <StatBars stats={stats} />
            </div>
          </section>

          <section aria-label="Moves">
            <SectionTitle>Moves</SectionTitle>
            <ul className="grid gap-3 sm:grid-cols-2">
              {moves.map((move) => (
                <li key={move.id}>
                  <Link
                    to="/moves/$moveId"
                    params={{ moveId: move.id }}
                    className="plate flex h-full flex-wrap items-center justify-between gap-2 p-4 transition-colors hover:border-primary/55"
                  >
                    <h3 className="text-lg underline decoration-primary/50 underline-offset-4">
                      {move.name}
                    </h3>
                    <ElementTag element={move.element} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Relationships">
            <SectionTitle>Relationships</SectionTitle>
            {relationships.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-3">
                {relationships.map((person) => (
                  <li key={person.id} className="plate p-4">
                    <p className="eyebrow">{person.bond}</p>
                    <h3 className="mt-1 text-lg">
                      {findCharacter(person.id) ? (
                        <Link
                          to="/characters/$characterId"
                          params={{ characterId: person.id }}
                          className="underline decoration-primary/50 underline-offset-4 hover:text-primary"
                        >
                          {person.name}
                        </Link>
                      ) : (
                        person.name
                      )}
                    </h3>
                    <p className="text-sm text-muted-foreground">{person.status}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">No relationships recorded yet.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function NotSet() {
  return <span className="text-muted-foreground italic">Not set</span>;
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      <dt className="eyebrow">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function StatRadar({ stats }: { stats: Stats }) {
  const data = STAT_KEYS.map((key) => ({ stat: STAT_LABELS[key], value: stats[key] }));

  return (
    // The bars beside it carry the same numbers for screen readers.
    <div aria-hidden="true" className="h-72 min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="62%">
          <PolarGrid stroke="var(--input)" />
          <PolarAngleAxis dataKey="stat" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, STAT_MAX]} tick={false} axisLine={false} />
          <Radar
            dataKey="value"
            stroke="var(--primary)"
            strokeWidth={1.5}
            fill="var(--primary)"
            fillOpacity={0.22}
            isAnimationActive={false}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatBars({ stats }: { stats: Stats }) {
  return (
    <ul className="space-y-3">
      {STAT_KEYS.map((key) => (
        <li key={key}>
          <div className="flex justify-between gap-3 text-sm">
            <span>{STAT_LABELS[key]}</span>
            <span className="tabular-nums">
              {stats[key]}
              <span className="text-muted-foreground"> / {STAT_MAX}</span>
            </span>
          </div>
          <div aria-hidden="true" className="mt-1 h-1.5 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(stats[key] / STAT_MAX) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

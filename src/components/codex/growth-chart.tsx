import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { SampleTag } from "@/components/codex/bits";
import { STAT_KEYS, STAT_LABELS, STAT_MAX, type Character } from "@/lib/codex-data";
import { statsAt, type StoryPoint } from "@/lib/stats";
import type { Outline } from "@/lib/story";

/** One line per stat across every arc or chapter. */
export function GrowthChart({
  character,
  points,
  outline,
}: {
  character: Character;
  points: StoryPoint[];
  outline: Outline;
}) {
  const data = points.map((point) => ({ id: point.id, ...statsAt(character, point.ref, outline) }));
  const samples = points.filter((p) => p.isSample);
  const first = samples[0];
  const last = samples[samples.length - 1];
  const tick = { fill: "var(--muted-foreground)", fontSize: 12 };

  return (
    <div className="min-w-0">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            {first && last && first !== last ? (
              <ReferenceArea x1={first.id} x2={last.id} fill="var(--muted)" fillOpacity={0.45} />
            ) : null}
            <XAxis
              dataKey="id"
              tickFormatter={(id) => points.find((p) => p.id === id)?.tick ?? id}
              tick={tick}
              stroke="var(--input)"
            />
            <YAxis
              domain={[0, STAT_MAX]}
              ticks={[0, 5, 10, 15, 20]}
              tick={tick}
              stroke="var(--input)"
            />
            <Tooltip
              contentStyle={{
                background: "var(--popover)",
                border: "1px solid var(--input)",
                borderRadius: "var(--radius)",
              }}
              labelFormatter={(id) => {
                const point = points.find((p) => p.id === id);
                return point ? `${point.label}${point.isSample ? " (sample)" : ""}` : id;
              }}
            />
            <Legend wrapperStyle={{ fontSize: 13 }} />
            {STAT_KEYS.map((key, i) => (
              <Line
                key={key}
                dataKey={key}
                name={STAT_LABELS[key]}
                stroke={`var(--chart-${i + 1})`}
                strokeWidth={1.75}
                dot={{ r: 2 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {samples.length > 0 ? (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <SampleTag />
          {first === last
            ? `${first?.label} shows sample values.`
            : "The shaded stretch shows sample values."}
        </p>
      ) : null}
    </div>
  );
}

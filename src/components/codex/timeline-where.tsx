import { Link } from "@tanstack/react-router";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  ERAS,
  EVENTS,
  awLabel,
  lastSeen,
  sequence,
  sheetFor,
  thkLabel,
  timelinePeople,
  type Realm,
} from "@/lib/timeline";

export type WhereQuery = { realm: string; atEra: string; year: number | string };

const chip =
  "h-10 rounded-sm border px-4 data-[state=on]:border-primary data-[state=on]:bg-primary/15 data-[state=on]:text-foreground";

/** Pick a realm and a date; see each character's last recorded place. */
export function WhereIsEveryone({
  query,
  onChange,
  onSelect,
}: {
  query: WhereQuery;
  onChange: (next: Partial<WhereQuery>) => void;
  onSelect: (id: string) => void;
}) {
  const realm: Realm = query.realm === "ellasium" ? "ellasium" : "thk";

  // Until a date is typed, start from the latest one recorded in this realm.
  const dated = sequence(EVENTS).filter((e) => (realm === "thk" ? e.thk : e.aw != null));
  const latest = dated[dated.length - 1];
  const era = ERAS.find((e) => e.id === query.atEra)?.id ?? latest?.thk?.era ?? ERAS[0]?.id ?? "";
  const typed = query.year === "latest" ? undefined : query.year;
  const fallback =
    realm === "ellasium"
      ? latest?.aw
      : [...dated].reverse().find((e) => e.thk?.era === era)?.thk?.year;
  const value = typed ?? fallback ?? "";
  const year = value === "" ? null : Number(value);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <p className="eyebrow mb-1">Realm</p>
          <ToggleGroup
            type="single"
            aria-label="Realm"
            value={realm}
            onValueChange={(next) => next && onChange({ realm: next, year: "latest", atEra: "" })}
          >
            <ToggleGroupItem value="thk" className={chip}>
              THK
            </ToggleGroupItem>
            <ToggleGroupItem value="ellasium" className={chip}>
              Ellasium
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        {realm === "thk" ? (
          <div>
            <p className="eyebrow mb-1">Era</p>
            <Select value={era} onValueChange={(atEra) => onChange({ atEra })}>
              <SelectTrigger aria-label="Date era" className="h-10 w-40 bg-card/60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ERAS.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
        <label>
          <span className="eyebrow mb-1 block">{realm === "thk" ? "Year" : "Year (AW)"}</span>
          <Input
            type="number"
            value={value}
            onChange={(e) =>
              onChange({ year: e.target.value === "" ? "" : Number(e.target.value), atEra: era })
            }
            className="h-10 w-32 bg-card/60"
          />
        </label>
      </div>

      {year === null ? (
        <p className="text-muted-foreground">Enter a year to see where everyone was.</p>
      ) : (
        <div className="plate px-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Character</TableHead>
                <TableHead>Last recorded place</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {timelinePeople().map((name) => {
                const event = lastSeen(
                  name,
                  realm === "thk"
                    ? { realm, date: { era, year } }
                    : { realm: "ellasium", year },
                );
                const sheet = sheetFor(name);
                const date =
                  event && (realm === "thk" ? thkLabel(event.thk) : awLabel(event.aw));
                return (
                  <TableRow key={name}>
                    <TableCell>
                      {sheet ? (
                        <Link
                          to="/characters/$characterId"
                          params={{ characterId: sheet.id }}
                          className="hover:text-primary hover:underline"
                        >
                          {name}
                        </Link>
                      ) : (
                        name
                      )}
                    </TableCell>
                    {event ? (
                      <>
                        <TableCell>{event.place || "unknown"}</TableCell>
                        <TableCell>
                          <button
                            type="button"
                            onClick={() => onSelect(event.id)}
                            className="text-left text-primary underline underline-offset-4"
                          >
                            {event.title}
                          </button>
                          {event.status === "draft" ? (
                            <span className="eyebrow ml-2">Draft</span>
                          ) : null}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">{date ?? "Not set"}</TableCell>
                      </>
                    ) : (
                      <TableCell colSpan={3} className="text-muted-foreground italic">
                        unknown
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

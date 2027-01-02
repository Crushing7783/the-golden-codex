import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { useStoryPoint } from "@/components/codex/story-point";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { linkFor } from "@/lib/lore";
import { arcName, chapterLabel } from "@/lib/stats";
import { awLabel, sheetFor, thkLabel, type Realm, type TimelineEvent } from "@/lib/timeline";

const link = "text-primary underline underline-offset-4";

/** The side panel for one event. */
export function TimelinePanel({
  event,
  onClose,
  onWhere,
}: {
  event: TimelineEvent | undefined;
  onClose: () => void;
  onWhere: (realm: Realm) => void;
}) {
  const { outline } = useStoryPoint();
  if (!event) return null;

  const arc = outline.findIndex((ids) => ids.includes(event.chapter ?? ""));
  const chapter = arc < 0 ? -1 : (outline[arc]?.indexOf(event.chapter ?? "") ?? -1);
  const place = linkFor(event.place);

  return (
    <Sheet open onOpenChange={(open) => (open ? undefined : onClose())}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        <p className="eyebrow">{event.status === "draft" ? "Draft event" : "Confirmed event"}</p>
        <SheetTitle className="mt-1 pr-8 font-display text-3xl font-normal">
          {event.title}
        </SheetTitle>
        <SheetDescription className="sr-only">Dates, place and characters.</SheetDescription>

        <dl className="plate mt-6 divide-y">
          <Row label="Arc">{arcName(event.arc)}</Row>
          <Row label="Chapter">
            {chapter < 0 ? (
              <Unset />
            ) : (
              chapterLabel({ arc: arc + 1, chapter: chapter + 1 }, outline)
            )}
          </Row>
          <Row label="THK date">{thkLabel(event.thk) ?? <Unset />}</Row>
          <Row label="Ellasium date">{awLabel(event.aw) ?? <Unset />}</Row>
          <Row label="Place">
            {!event.place ? (
              <Unset />
            ) : place ? (
              <Link {...place} className={link}>
                {event.place}
              </Link>
            ) : (
              event.place
            )}
          </Row>
          <Row label="Characters">
            <ul>
              {event.characters.map((name) => {
                const sheet = sheetFor(name);
                return (
                  <li key={name}>
                    {sheet ? (
                      <Link
                        to="/characters/$characterId"
                        params={{ characterId: sheet.id }}
                        className={link}
                      >
                        {name}
                      </Link>
                    ) : (
                      <>
                        {name} <span className="text-sm text-muted-foreground">(no sheet yet)</span>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </Row>
        </dl>

        <div className="mt-4 flex flex-wrap gap-2">
          {event.thk ? (
            <Button variant="outline" onClick={() => onWhere("thk")}>
              Where was everyone? (THK)
            </Button>
          ) : null}
          {event.aw != null ? (
            <Button variant="outline" onClick={() => onWhere("ellasium")}>
              Where was everyone? (Ellasium)
            </Button>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Unset() {
  return <span className="text-muted-foreground italic">Not set</span>;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-3 px-4 py-3">
      <dt className="eyebrow pt-1">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

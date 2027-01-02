import { useNavigate } from "@tanstack/react-router";
import { Command as CommandPrimitive } from "cmdk";
import { Plus, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useStoryPoint } from "@/components/codex/story-point";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ARCS, CHARACTERS, ELEMENTS, MOVES, SECTIONS } from "@/lib/codex-data";
import { NATIONS, RACES, linkFor } from "@/lib/lore";
import { elementId, plain } from "@/lib/moves";
import { STARTING_OUTLINE, arcName } from "@/lib/stats";
import { chapterNumber, idAt, isSameChapter } from "@/lib/story";

export function TopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/92 px-4 backdrop-blur-sm lg:px-8">
      <SidebarTrigger className="shrink-0 text-muted-foreground" />
      <ArchiveSearch />
      <StorySelector />
    </header>
  );
}

function ArchiveSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const done = () => {
    setOpen(false);
    setQuery("");
    inputRef.current?.blur();
  };

  const openCharacter = (characterId: string) => {
    done();
    void navigate({ to: "/characters/$characterId", params: { characterId } });
  };

  const openSection = (section: string) => {
    done();
    if (section === "characters") openCharacter("wukong");
    else if (section === "progression") void navigate({ to: "/progression" });
    else if (section === "elements") void navigate({ to: "/elements" });
    else if (section === "moves") void navigate({ to: "/moves" });
    else if (section === "races") void navigate({ to: "/races" });
    else if (section === "nations") void navigate({ to: "/nations" });
    else if (section === "timeline") void navigate({ to: "/timeline" });
    else void navigate({ to: "/$section", params: { section } });
  };

  return (
    <Command
      className="relative h-auto max-w-xl min-w-0 flex-1 overflow-visible bg-transparent"
      filter={(value, search) => (plain(value).includes(plain(search)) ? 1 : 0)}
    >
      <div className="flex h-10 items-center gap-2 rounded-md border border-input bg-card/60 px-3 focus-within:ring-2 focus-within:ring-ring">
        <Search aria-hidden="true" className="size-4 shrink-0 text-primary" />
        <CommandPrimitive.Input
          ref={inputRef}
          value={query}
          onValueChange={(next) => {
            setQuery(next);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") done();
          }}
          placeholder="Search the archive…"
          aria-label="Search the archive"
          className="h-full w-full min-w-0 bg-transparent text-[0.9375rem] outline-hidden placeholder:text-muted-foreground"
        />
        <kbd className="hidden shrink-0 rounded-sm border px-1.5 font-sans text-xs text-muted-foreground xl:inline">
          Ctrl K
        </kbd>
      </div>
      <CommandList
        // Keeps focus in the input while a result is being clicked.
        onMouseDown={(event) => event.preventDefault()}
        className={
          open
            ? "absolute inset-x-0 top-12 z-40 max-h-96 rounded-md border bg-popover p-1 shadow-2xl"
            : "hidden"
        }
      >
        <CommandEmpty>Nothing in the archive matches.</CommandEmpty>
        <CommandGroup heading="Characters">
          {CHARACTERS.map((c) => (
            <CommandItem
              key={c.id}
              value={`${c.name} ${c.race}`}
              onSelect={() => openCharacter(c.id)}
            >
              {c.name}
              <span className="ml-auto text-muted-foreground">{c.race}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Moves">
          {MOVES.map((move) => (
            <CommandItem
              key={move.id}
              value={`${move.name} ${move.element} ${move.id}`}
              onSelect={() => {
                done();
                void navigate({ to: "/moves/$moveId", params: { moveId: move.id } });
              }}
            >
              {move.name}
              <span className="ml-auto text-muted-foreground">{move.element}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Elements">
          {ELEMENTS.map((element) => (
            <CommandItem
              key={element}
              value={`${element} element`}
              onSelect={() => {
                done();
                void navigate({
                  to: "/elements/$elementId",
                  params: { elementId: elementId(element) },
                });
              }}
            >
              {element}
              <span className="ml-auto text-muted-foreground">Element</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Races and nations">
          {[...RACES, ...NATIONS].map((entry) => (
            <CommandItem
              key={entry.id}
              value={`${entry.name} ${entry.meta.group ?? entry.meta.also ?? ""}`}
              onSelect={() => {
                done();
                const target = linkFor(entry.name);
                if (target) void navigate(target);
              }}
            >
              {entry.name}
              <span className="ml-auto text-muted-foreground">{entry.meta.group ?? "Nation"}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Sections">
          {SECTIONS.map((section) => (
            <CommandItem
              key={section.slug}
              value={section.title}
              onSelect={() => openSection(section.slug)}
            >
              {section.title}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

function StorySelector() {
  const { arc, chapter, outline, latest, setArc, setChapter } = useStoryPoint();

  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <Select value={String(arc)} onValueChange={(value) => setArc(Number(value))}>
        <SelectTrigger aria-label="Arc" className="h-10 w-48 bg-card/60">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ARCS.map((a) => (
            <SelectItem key={a.id} value={String(a.id)}>
              {a.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={String(chapter)} onValueChange={(value) => setChapter(Number(value))}>
        <SelectTrigger aria-label="Chapter" className="h-10 w-32 bg-card/60">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(outline[arc - 1] ?? []).map((id, i) => (
            <SelectItem key={i + 1} value={String(i + 1)}>
              Chapter {chapterNumber({ arc, chapter: i + 1 }, outline)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <AddChapter />
      <span className="hidden w-14 text-xs text-muted-foreground 2xl:inline">
        {isSameChapter({ arc, chapter }, latest) ? "Current" : "Earlier"}
      </span>
    </div>
  );
}

function AddChapter() {
  const { arc, chapter, outline, addChapter, removeChapter } = useStoryPoint();
  const [open, setOpen] = useState(false);
  const number = chapterNumber({ arc, chapter }, outline);
  const end = outline[arc - 1]?.length ?? 0;
  const selected = idAt({ arc, chapter }, outline);
  const removable = selected !== undefined && !STARTING_OUTLINE.flat().includes(selected);

  const add = (after: number) => {
    addChapter(arc, after);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" aria-label="Add chapter" className="h-10 gap-1.5 bg-card/60 px-3">
          <Plus aria-hidden="true" className="text-primary" />
          <span className="hidden xl:inline">Chapter</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 space-y-2">
        <h2 className="text-lg">Add a chapter</h2>
        <p className="text-sm text-muted-foreground">{arcName(arc)}</p>
        <Button className="w-full" onClick={() => add(end)}>
          Add to the end of this arc
        </Button>
        {chapter < end ? (
          <Button variant="outline" className="w-full" onClick={() => add(chapter)}>
            Insert after Chapter {number}
          </Button>
        ) : null}
        {removable ? (
          <Button
            variant="link"
            size="sm"
            className="h-auto px-0 text-muted-foreground"
            onClick={() => {
              removeChapter(selected);
              setOpen(false);
            }}
          >
            Remove Chapter {number}
          </Button>
        ) : null}
        <p className="pt-1 text-xs text-muted-foreground">
          A new chapter keeps the previous stats, and later chapters renumber. For now it lasts
          until the page is reloaded.
        </p>
      </PopoverContent>
    </Popover>
  );
}

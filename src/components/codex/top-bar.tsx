import { useNavigate } from "@tanstack/react-router";
import { Command as CommandPrimitive } from "cmdk";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useStoryPoint } from "@/components/codex/story-point";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ARCS, CHAPTERS, CHARACTERS, CURRENT_CHAPTER, SECTIONS, WUKONG } from "@/lib/codex-data";

/** Lets "raiju" find "Raijū" and "jorogumo" find "Jorōgumo". */
const plain = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "");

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
    else void navigate({ to: "/$section", params: { section } });
  };

  return (
    <Command
      className="relative h-auto max-w-xl min-w-0 flex-1 overflow-visible bg-transparent"
      filter={(value, search) => (plain(value).toLowerCase().includes(plain(search).toLowerCase()) ? 1 : 0)}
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
            <CommandItem key={c.id} value={`${c.name} ${c.race}`} onSelect={() => openCharacter(c.id)}>
              {c.name}
              <span className="ml-auto text-muted-foreground">{c.race}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Moves">
          {WUKONG.moves.map((move) => (
            <CommandItem
              key={move.name}
              value={`${move.name} ${move.element}`}
              onSelect={() => openCharacter("wukong")}
            >
              {move.name}
              <span className="ml-auto text-muted-foreground">Wukong</span>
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
  const { arc, chapter, setArc, setChapter } = useStoryPoint();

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
          {CHAPTERS.filter((c) => c.arc === arc).map((c) => (
            <SelectItem key={c.number} value={String(c.number)}>
              Chapter {c.number}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="hidden text-xs text-muted-foreground xl:inline">
        {chapter === CURRENT_CHAPTER ? "Current" : "Earlier"}
      </span>
    </div>
  );
}

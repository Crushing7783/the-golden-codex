import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { linkFor } from "@/lib/lore";

/** The small part of Markdown the lore files use: headings, bullets, bold and [[links]]. */
export function RichText({ text }: { text: string }) {
  return (
    <div className="space-y-1.5">
      {text.split("\n").map((line, i) => {
        if (!line.trim()) return null;
        const heading = /^#{3,4} (.*)$/.exec(line);
        if (heading)
          return (
            <h3 key={i} className="pt-3 text-lg">
              {inline(heading[1] ?? "")}
            </h3>
          );
        const bullet = /^(\s*)[*-] (.*)$/.exec(line);
        if (bullet)
          return (
            <p key={i} className={bullet[1] ? "flex gap-2 pl-6" : "flex gap-2"}>
              <span aria-hidden="true" className="text-primary">
                •
              </span>
              <span>{inline(bullet[2] ?? "")}</span>
            </p>
          );
        return <p key={i}>{inline(line)}</p>;
      })}
    </div>
  );
}

function inline(text: string): ReactNode[] {
  return text
    .split(/(\[\[[^\]]+\]\]|\*\*(?:\[\[[^\]]+\]\]|[^*])+\*\*|\*[^*\s][^*]*\*)/)
    .map((part, i) => {
      if (part.startsWith("**") && part.length > 4)
        return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
      if (part.startsWith("[[")) {
        const [name = "", label = name] = part.slice(2, -2).split("|");
        const target = linkFor(name);
        return target ? (
          <Link
            key={i}
            {...target}
            className="underline decoration-primary/50 underline-offset-4 hover:text-primary"
          >
            {label}
          </Link>
        ) : (
          label
        );
      }
      if (part.startsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
      return part.replace(/\\"/g, '"');
    });
}

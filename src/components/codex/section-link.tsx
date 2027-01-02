import { Link } from "@tanstack/react-router";
import { forwardRef, type AnchorHTMLAttributes } from "react";

import type { SectionSlug } from "@/lib/codex-data";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { slug: SectionSlug };

/** Links to a section: the built screens have their own routes, the rest share one. */
export const SectionLink = forwardRef<HTMLAnchorElement, Props>(function SectionLink(
  { slug, ...props },
  ref,
) {
  const rest = props as object;
  if (slug === "characters") {
    return (
      <Link ref={ref} {...rest} to="/characters/$characterId" params={{ characterId: "wukong" }} />
    );
  }
  if (slug === "progression") return <Link ref={ref} {...rest} to="/progression" />;
  if (slug === "elements") return <Link ref={ref} {...rest} to="/elements" />;
  if (slug === "moves") return <Link ref={ref} {...rest} to="/moves" />;
  if (slug === "races") return <Link ref={ref} {...rest} to="/races" />;
  if (slug === "nations") return <Link ref={ref} {...rest} to="/nations" />;
  if (slug === "timeline") return <Link ref={ref} {...rest} to="/timeline" />;
  return <Link ref={ref} {...rest} to="/$section" params={{ section: slug }} />;
});

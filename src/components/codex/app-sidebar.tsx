import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  Crown,
  Flame,
  Gem,
  House,
  Hourglass,
  Map,
  MapPin,
  Scale,
  Swords,
  TrendingUp,
  UsersRound,
  Dna,
  type LucideIcon,
} from "lucide-react";

import { Sigil } from "@/components/codex/bits";
import { SectionLink } from "@/components/codex/section-link";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { CODEX_NAME, SECTIONS, type SectionSlug } from "@/lib/codex-data";

export const SECTION_ICONS: Record<SectionSlug, LucideIcon> = {
  characters: UsersRound,
  progression: TrendingUp,
  elements: Flame,
  moves: Swords,
  nations: Crown,
  places: MapPin,
  races: Dna,
  resources: Gem,
  storyline: BookOpen,
  timeline: Hourglass,
  map: Map,
  powerscaling: Scale,
};

const itemClass =
  "relative h-9 gap-3 text-[0.9375rem] data-[active=true]:text-primary data-[active=true]:before:absolute data-[active=true]:before:inset-y-1.5 data-[active=true]:before:left-0 data-[active=true]:before:w-0.5 data-[active=true]:before:bg-primary";

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center border-b px-3 group-data-[collapsible=icon]:px-2">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <Sigil className="size-8 shrink-0" />
          <span className="truncate font-display text-lg text-foreground group-data-[collapsible=icon]:hidden">
            {CODEX_NAME}
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="py-3">
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === "/"}
                  tooltip="Home"
                  className={itemClass}
                >
                  <Link to="/">
                    <House aria-hidden="true" />
                    <span>Home</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {SECTIONS.map((section) => {
                const Icon = SECTION_ICONS[section.slug];
                const href = `/${section.slug}`;
                return (
                  <SidebarMenuItem key={section.slug}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === href || pathname.startsWith(`${href}/`)}
                      tooltip={section.title}
                      className={itemClass}
                    >
                      <SectionLink slug={section.slug}>
                        <Icon aria-hidden="true" />
                        <span>{section.title}</span>
                      </SectionLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

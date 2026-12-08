"use client";

import { useMemo } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { MapPinOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { AGENT_ROLES, AGENTS } from "@/features/lineups/catalog";
import { RoleIcon } from "@/features/lineups/components/RoleIcon";
import { AgentOption } from "@/features/lineups/components/sidebar/AgentOption";
import { SidebarSection } from "@/features/lineups/components/sidebar/SidebarSection";
import { getMapName, getRoleName } from "@/features/lineups/lib/catalog-media";
import {
  agentAtom,
  agentLineupCountsAtom,
  mapAtom,
  roleAtom,
  roleLineupCountsAtom,
  sideAtom,
  toggleAgentAtom,
} from "@/features/lineups/state/lineup-atoms";
import { cn } from "@/lib/utils";

interface AgentPickerProps {
  className?: string;
}

/**
 * Role filter plus a grid of every agent. Agents with lineups on the current
 * map and side are sorted to the top; the others are disabled. Picking a
 * role or an agent filters the map dots.
 */
export function AgentPicker({ className }: AgentPickerProps) {
  const [agent, setAgent] = useAtom(agentAtom);
  const [role, setRole] = useAtom(roleAtom);
  const lineupCounts = useAtomValue(agentLineupCountsAtom);
  const roleCounts = useAtomValue(roleLineupCountsAtom);
  const map = useAtomValue(mapAtom);
  const side = useAtomValue(sideAtom);
  const toggleAgent = useSetAtom(toggleAgentAtom);

  // Every agent is listed. Agents with lineups on this map and side come
  // first (most lineups first, then catalog order); the rest are disabled.
  const sorted = useMemo(
    () =>
      AGENTS.map((item, index) => ({ item, index }))
        .sort(
          (a, b) =>
            (lineupCounts.get(b.item.slug) ?? 0) -
              (lineupCounts.get(a.item.slug) ?? 0) || a.index - b.index,
        )
        .map(({ item }) => item),
    [lineupCounts],
  );
  const matches = useMemo(
    () => (role ? sorted.filter((item) => item.role === role) : sorted),
    [sorted, role],
  );
  const hasAnyLineups = lineupCounts.size > 0;
  const hasMatchingLineups = matches.some(
    ({ slug }) => (lineupCounts.get(slug) ?? 0) > 0,
  );

  const showAll = () => {
    setAgent(null);
    setRole(null);
  };

  return (
    <SidebarSection
      label="Agent"
      className={cn("min-h-0", className)}
      action={
        (agent || role) && (
          <Button variant="ghost" size="xs" onClick={showAll}>
            Show all agents
          </Button>
        )
      }
    >
      <ToggleGroup
        aria-label="Role"
        variant="outline"
        value={role ? [role] : []}
        onValueChange={([next]) =>
          setRole(AGENT_ROLES.find((item) => item.slug === next)?.slug ?? null)
        }
        className="grid w-full grid-cols-4"
      >
        {AGENT_ROLES.map(({ slug, name }) => {
          const count = roleCounts.get(slug) ?? 0;
          return (
            <ToggleGroupItem
              key={slug}
              value={slug}
              aria-label={`${name}, ${count} ${count === 1 ? "lineup" : "lineups"}`}
              data-empty={count === 0 || undefined}
              className="group/role h-auto flex-col gap-hairline px-0 py-tight text-caption text-muted-foreground data-empty:text-subtle-foreground data-pressed:border-primary/50 data-pressed:bg-primary/15 data-pressed:text-foreground"
            >
              <RoleIcon
                role={slug}
                className="size-4 group-data-pressed/role:text-primary-soft"
              />
              {name}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>

      {!hasMatchingLineups && (
        <p className="flex items-center gap-tight text-body-sm text-muted-foreground">
          <MapPinOffIcon
            className="size-4 shrink-0 text-subtle-foreground"
            aria-hidden
          />
          <span>
            No {hasAnyLineups && role ? `${getRoleName(role)} ` : ""}lineups for{" "}
            {side} on {getMapName(map)} yet.
          </span>
        </p>
      )}

      <ScrollArea className="h-80 min-h-0 lg:h-auto lg:flex-1">
        <ul className="grid grid-cols-4 gap-x-hairline gap-y-tight pt-hairline pr-tight pb-hairline">
          {matches.map(({ slug, name }) => (
            <li key={slug}>
              <AgentOption
                slug={slug}
                name={name}
                lineupCount={lineupCounts.get(slug) ?? 0}
                selected={agent === slug}
                onToggle={toggleAgent}
              />
            </li>
          ))}
        </ul>
      </ScrollArea>
    </SidebarSection>
  );
}

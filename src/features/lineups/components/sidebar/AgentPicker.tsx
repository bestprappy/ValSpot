"use client";

import { useMemo } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { MapPinOffIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AGENTS } from "@/features/lineups/catalog";
import { AgentOption } from "@/features/lineups/components/sidebar/AgentOption";
import { SidebarSection } from "@/features/lineups/components/sidebar/SidebarSection";
import { getMapName } from "@/features/lineups/lib/catalog-media";
import {
  agentAtom,
  agentLineupCountsAtom,
  agentQueryAtom,
  mapAtom,
  sideAtom,
  toggleAgentAtom,
} from "@/features/lineups/state/lineup-atoms";
import { cn } from "@/lib/utils";

interface AgentPickerProps {
  className?: string;
}

/**
 * Search box plus a grid of the agents that have lineups on the current map
 * and side. Picking one filters the map dots.
 */
export function AgentPicker({ className }: AgentPickerProps) {
  const [query, setQuery] = useAtom(agentQueryAtom);
  const [agent, setAgent] = useAtom(agentAtom);
  const lineupCounts = useAtomValue(agentLineupCountsAtom);
  const map = useAtomValue(mapAtom);
  const side = useAtomValue(sideAtom);

  // The selected agent stays listed after a map or side switch, even with
  // no lineups there, so the active filter is always visible.
  const available = useMemo(
    () =>
      AGENTS.filter(
        ({ slug }) => (lineupCounts.get(slug) ?? 0) > 0 || slug === agent,
      ),
    [lineupCounts, agent],
  );

  const normalizedQuery = query.trim().toLowerCase();
  const matches = useMemo(
    () =>
      normalizedQuery
        ? available.filter(
            ({ slug, name }) =>
              name.toLowerCase().includes(normalizedQuery) ||
              slug.includes(normalizedQuery),
          )
        : available,
    [available, normalizedQuery],
  );

  const toggleAgent = useSetAtom(toggleAgentAtom);

  return (
    <SidebarSection
      label="Agent"
      className={cn("min-h-0", className)}
      action={
        agent && (
          <Button variant="ghost" size="xs" onClick={() => setAgent(null)}>
            Show all agents
          </Button>
        )
      }
    >
      {available.length === 0 ? (
        <div className="flex flex-col items-center gap-tight rounded-xl border border-dashed border-border px-base py-group text-center">
          <MapPinOffIcon
            className="size-5 text-subtle-foreground"
            aria-hidden
          />
          <p className="font-heading text-body font-semibold">No lineups yet</p>
          <p className="text-body-sm text-muted-foreground">
            Nothing saved for {side} on {getMapName(map)}. Try the other side or
            another map.
          </p>
        </div>
      ) : (
        <>
          <div className="relative">
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-snug size-4 -translate-y-1/2 text-subtle-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search agents"
              aria-label="Search agents"
              className="h-9 pl-block"
            />
          </div>

          <ScrollArea className="h-80 min-h-0 lg:h-auto lg:flex-1">
            {matches.length > 0 ? (
              <ul className="grid grid-cols-4 gap-x-hairline gap-y-tight pr-tight pb-hairline">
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
            ) : (
              <p className="py-group text-center text-body-sm text-muted-foreground">
                No agent matches &ldquo;{query.trim()}&rdquo;.
              </p>
            )}
          </ScrollArea>
        </>
      )}
    </SidebarSection>
  );
}

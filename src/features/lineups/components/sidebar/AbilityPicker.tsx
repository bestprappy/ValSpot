"use client";

import { useAtom, useAtomValue } from "jotai";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AbilityIcon } from "@/features/lineups/components/AbilityIcon";
import { SidebarSection } from "@/features/lineups/components/sidebar/SidebarSection";
import { getAgentName } from "@/features/lineups/lib/catalog-media";
import {
  abilityKeysAtom,
  abilityOptionsAtom,
  agentAtom,
} from "@/features/lineups/state/lineup-atoms";

/**
 * The picked agent's kit as icon toggles, each with its lineup count. Pick
 * one or more to show only those lineups on the map and in the grid. Only
 * shown while an agent is picked; the grid has chips for the mixed case.
 */
export function AbilityPicker() {
  const agent = useAtomValue(agentAtom);
  const options = useAtomValue(abilityOptionsAtom);
  const [keys, setKeys] = useAtom(abilityKeysAtom);

  if (!agent) return null;

  return (
    <SidebarSection
      label={`${getAgentName(agent)} abilities`}
      action={
        keys.length > 0 && (
          <Button variant="ghost" size="xs" onClick={() => setKeys([])}>
            Show all abilities
          </Button>
        )
      }
    >
      <ToggleGroup
        aria-label="Ability"
        variant="outline"
        multiple
        value={[...keys]}
        onValueChange={(next: string[]) => setKeys(next)}
        className="grid w-full grid-cols-4"
      >
        {options.map(({ key, agent: owner, ability, name, count }) => {
          const pressed = keys.includes(key);
          return (
            <Tooltip key={key}>
              <TooltipTrigger
                render={
                  <ToggleGroupItem
                    value={key}
                    data-agent={owner}
                    disabled={count === 0 && !pressed}
                    aria-label={`${name}, ${count} ${count === 1 ? "lineup" : "lineups"}`}
                    className="h-auto flex-col gap-hairline px-0 py-tight text-muted-foreground aria-pressed:bg-agent/15 data-pressed:border-agent/50 data-pressed:text-foreground"
                  />
                }
              >
                <AbilityIcon
                  agent={owner}
                  ability={ability}
                  className="size-6 text-agent"
                />
                <span className="font-mono text-caption">{count}</span>
              </TooltipTrigger>
              <TooltipContent>{name}</TooltipContent>
            </Tooltip>
          );
        })}
      </ToggleGroup>
    </SidebarSection>
  );
}

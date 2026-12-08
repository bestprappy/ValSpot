"use client";

import { useAtom, useAtomValue } from "jotai";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { AbilityIcon } from "@/features/lineups/components/AbilityIcon";
import { getAgentName } from "@/features/lineups/lib/catalog-media";
import {
  abilityKeysAtom,
  abilityOptionsAtom,
  agentAtom,
} from "@/features/lineups/state/lineup-atoms";

/**
 * Ability chips above the lineup grid: icon (in the agent's color), name,
 * and lineup count. Shares its state with the sidebar's ability picker, so
 * both filter the map dots and the grid. Hidden when there is nothing to
 * choose between.
 */
export function AbilityFilter() {
  const showAgent = useAtomValue(agentAtom) === null;
  const options = useAtomValue(abilityOptionsAtom).filter(
    (option) => option.count > 0,
  );
  const [keys, setKeys] = useAtom(abilityKeysAtom);

  if (options.length < 2 && keys.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-tight">
      <ToggleGroup
        aria-label="Filter by ability"
        variant="outline"
        size="sm"
        multiple
        value={[...keys]}
        onValueChange={(next: string[]) => setKeys(next)}
        className="w-auto flex-wrap"
      >
        {options.map(({ key, agent, ability, name, count }) => (
          <ToggleGroupItem
            key={key}
            value={key}
            data-agent={agent}
            aria-label={`${showAgent ? `${getAgentName(agent)} ` : ""}${name}, ${count} ${count === 1 ? "lineup" : "lineups"}`}
            className="gap-1.5 pr-2 pl-1.5 text-muted-foreground aria-pressed:bg-agent/15 data-pressed:border-agent/50 data-pressed:text-foreground"
          >
            <AbilityIcon
              agent={agent}
              ability={ability}
              className="size-4 text-agent"
            />
            {name}
            <span className="font-mono text-caption text-subtle-foreground">
              {count}
            </span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {keys.length > 0 && (
        <Button variant="ghost" size="xs" onClick={() => setKeys([])}>
          Show all abilities
        </Button>
      )}
    </div>
  );
}

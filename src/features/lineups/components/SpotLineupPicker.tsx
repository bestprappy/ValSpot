"use client";

import { useId } from "react";

import { getAgentName } from "@/features/lineups/lib/catalog-media";
import type { Lineup } from "@/features/lineups/types";

interface SpotLineupPickerProps {
  /** Shown above the chips and used as the group's accessible name. */
  label: string;
  lineups: readonly Lineup[];
  /** Highlighted chip, if any. */
  selectedId?: string | null;
  onSelect: (lineup: Lineup) => void;
  /** Add the agent's name to chips for other agents. */
  currentAgent?: string | null;
}

/**
 * Title chips for the lineups thrown from one spot. Each chip leads with a
 * ring in the agent's color, echoing the dot on the map: hollow when it can
 * be picked, filled when it is the one shown.
 */
export function SpotLineupPicker({
  label,
  lineups,
  selectedId = null,
  onSelect,
  currentAgent,
}: SpotLineupPickerProps) {
  const labelId = useId();

  return (
    <div className="flex flex-col gap-tight">
      <p id={labelId} className="text-caption text-subtle-foreground">
        {label}
      </p>
      <ul aria-labelledby={labelId} className="flex flex-wrap gap-tight">
        {lineups.map((lineup) => (
          <li key={lineup.id} data-agent={lineup.agent}>
            <button
              type="button"
              aria-pressed={lineup.id === selectedId}
              onClick={() => onSelect(lineup)}
              className="group/chip inline-flex h-8 max-w-60 cursor-pointer items-center gap-tight rounded-lg border bg-raised pr-snug pl-tight text-body-sm font-medium text-foreground shadow-surface transition-[background-color,border-color,translate] outline-none hover:border-agent/60 hover:bg-agent/10 focus-visible:ring-3 focus-visible:ring-ring/60 active:translate-y-px aria-pressed:cursor-default aria-pressed:border-agent aria-pressed:bg-agent/15 aria-pressed:font-semibold aria-pressed:shadow-none motion-reduce:transition-none"
            >
              <span
                aria-hidden
                className="size-3 shrink-0 rounded-full border-2 border-agent transition-colors group-hover/chip:bg-agent/40 group-aria-pressed/chip:bg-agent"
              />
              <span className="truncate">
                {lineup.title}
                {currentAgent !== undefined &&
                  lineup.agent !== currentAgent &&
                  ` (${getAgentName(lineup.agent)})`}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

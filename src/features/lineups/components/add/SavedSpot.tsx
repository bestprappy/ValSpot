"use client";

import { memo } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { LineupSpot } from "@/features/lineups/lib/lineup-spots";
import type { Lineup } from "@/features/lineups/types";

interface SavedSpotProps {
  spot: LineupSpot;
  onPick: (lineup: Lineup) => void;
}

/**
 * A saved spot on the /add map. Faint until hovered; clicking it loads its
 * first lineup into the form. The others at the spot are listed in the
 * sidebar to switch to.
 */
export const SavedSpot = memo(function SavedSpot({
  spot,
  onPick,
}: SavedSpotProps) {
  const count = spot.lineups.length;
  const titles = spot.lineups.map((lineup) => lineup.title).join(", ");

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={
              count > 1
                ? `Edit lineups from this spot: ${titles}`
                : `Edit ${titles}`
            }
            data-agent={spot.agent}
            onClick={() => onPick(spot.lineups[0])}
            style={{
              left: `${spot.position.x}%`,
              top: `${spot.position.y}%`,
            }}
            className="group/saved absolute z-20 grid size-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
          />
        }
      >
        <span className="size-2.5 rounded-full bg-agent opacity-60 ring-1 ring-base transition-[opacity,scale] group-hover/saved:scale-125 group-hover/saved:opacity-100 group-focus-visible/saved:opacity-100" />
        {count > 1 && (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1.5 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-base px-0.5 font-mono text-caption leading-none text-foreground ring-1 ring-agent"
          >
            {count}
          </span>
        )}
      </TooltipTrigger>
      <TooltipContent>{titles}. Click to edit.</TooltipContent>
    </Tooltip>
  );
});

"use client";

import { memo } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useMapStageContext } from "@/features/lineups/components/map-stage/MapStage";
import { getAgentName } from "@/features/lineups/lib/catalog-media";
import type { LineupSpot } from "@/features/lineups/lib/lineup-spots";
import { cn } from "@/lib/utils";

interface LineupMarkerProps {
  spot: LineupSpot;
  active: boolean;
  onSelect: (id: string | null) => void;
}

/**
 * Where to stand, drawn as a dot on the minimap in the agent's signature
 * color (see "Agent colors" in globals.css). Click to open the card. A spot
 * with several lineups shows a count; its card switches between them.
 */
export const LineupMarker = memo(function LineupMarker({
  spot,
  active,
  onSelect,
}: LineupMarkerProps) {
  const { originRef } = useMapStageContext();
  const count = spot.lineups.length;
  const titles = spot.lineups.map((lineup) => lineup.title).join(", ");
  const label =
    count > 1
      ? `${getAgentName(spot.agent)}: ${count} lineups from this spot (${titles})`
      : `${getAgentName(spot.agent)}: ${titles}`;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            ref={active ? originRef : undefined}
            type="button"
            aria-pressed={active}
            aria-label={label}
            data-agent={spot.agent}
            onClick={() => onSelect(active ? null : spot.lineups[0].id)}
            style={{
              left: `${spot.position.x}%`,
              top: `${spot.position.y}%`,
            }}
            className="group/marker absolute z-20 grid size-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
          />
        }
      >
        <span
          aria-hidden
          className={cn(
            "absolute inset-1 rounded-full bg-agent/25 transition-transform duration-200 group-hover/marker:scale-110",
            active && "scale-125 group-hover/marker:scale-125",
          )}
        />
        <span
          aria-hidden
          className={cn(
            "relative size-3.5 rounded-full bg-agent ring-2 ring-base transition-transform duration-200",
            active && "scale-110 ring-3",
          )}
        />
        {count > 1 && (
          <span
            aria-hidden
            className="absolute top-0 right-0 grid h-4 min-w-4 place-items-center rounded-full bg-base px-0.5 font-mono text-caption leading-none font-semibold text-foreground ring-1 ring-agent"
          >
            {count}
          </span>
        )}
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
});

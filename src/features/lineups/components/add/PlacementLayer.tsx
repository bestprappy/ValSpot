"use client";

import { useMemo, type KeyboardEvent, type MouseEvent } from "react";

import type { AgentSlug } from "@/features/lineups/catalog";
import { SavedSpot } from "@/features/lineups/components/add/SavedSpot";
import { useMapStageContext } from "@/features/lineups/components/map-stage/MapStage";
import { groupLineupsBySpot } from "@/features/lineups/lib/lineup-spots";
import type { Lineup, MapPoint } from "@/features/lineups/types";

const NUDGE = 0.5;
const round = (value: number) =>
  Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;

interface PlacementLayerProps {
  spot: MapPoint | null;
  agent: AgentSlug | null;
  /** Saved lineups on this map, drawn faintly; click one to edit it. */
  savedLineups: readonly Lineup[];
  onPlace: (spot: MapPoint) => void;
  onPickSaved: (lineup: Lineup) => void;
}

/**
 * Click anywhere on the minimap to set where to stand. The spot can then be
 * nudged with the arrow keys (hold Shift for bigger steps). Clicking a saved
 * dot picks that lineup instead.
 */
export function PlacementLayer({
  spot,
  agent,
  savedLineups,
  onPlace,
  onPickSaved,
}: PlacementLayerProps) {
  const { originRef } = useMapStageContext();
  const savedSpots = useMemo(
    () => groupLineupsBySpot(savedLineups),
    [savedLineups],
  );

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    // Keyboard activation has no pointer position: start in the middle.
    if (event.detail === 0) {
      onPlace(spot ?? { x: 50, y: 50 });
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    onPlace({
      x: round(((event.clientX - rect.left) / rect.width) * 100),
      y: round(((event.clientY - rect.top) / rect.height) * 100),
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (!spot) return;
    const step = event.shiftKey ? NUDGE * 4 : NUDGE;
    const moves: Record<string, MapPoint> = {
      ArrowUp: { x: spot.x, y: spot.y - step },
      ArrowDown: { x: spot.x, y: spot.y + step },
      ArrowLeft: { x: spot.x - step, y: spot.y },
      ArrowRight: { x: spot.x + step, y: spot.y },
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    onPlace({ x: round(next.x), y: round(next.y) });
  };

  return (
    <>
      <button
        type="button"
        aria-label="Place the lineup spot on the map"
        onClick={handleClick}
        className="absolute inset-0 z-10 cursor-crosshair rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      />

      {savedSpots.map((saved) => (
        <SavedSpot key={saved.id} spot={saved} onPick={onPickSaved} />
      ))}

      {spot && (
        <span
          ref={originRef}
          role="img"
          tabIndex={0}
          aria-label={`Lineup spot at ${spot.x}% across, ${spot.y}% down. Use the arrow keys to move it.`}
          data-agent={agent ?? undefined}
          onKeyDown={handleKeyDown}
          style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          className="pointer-events-none absolute z-20 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:pointer-events-auto focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          <span className="absolute inset-1 scale-125 rounded-full bg-agent/25" />
          <span className="relative size-3.5 scale-110 rounded-full bg-agent ring-3 ring-base motion-safe:animate-in motion-safe:zoom-in-50" />
        </span>
      )}
    </>
  );
}

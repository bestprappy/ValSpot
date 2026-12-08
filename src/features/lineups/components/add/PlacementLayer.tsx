"use client";

import {
  useMemo,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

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
  /** A click on the map: a new spot (and a new lineup when editing). */
  onPlace: (spot: MapPoint) => void;
  /** Dragging the dot or the arrow keys: the same lineup, moved. */
  onMove: (spot: MapPoint) => void;
  onPickSaved: (lineup: Lineup) => void;
}

/**
 * Click anywhere on the minimap to place a new spot. Drag the dot to move
 * it, or nudge it with the arrow keys (hold Shift for bigger steps).
 * Clicking a saved dot picks that lineup instead.
 */
export function PlacementLayer({
  spot,
  agent,
  savedLineups,
  onPlace,
  onMove,
  onPickSaved,
}: PlacementLayerProps) {
  const { originRef } = useMapStageContext();
  // Covers the whole minimap, so its box is the map's box.
  const surfaceRef = useRef<HTMLButtonElement>(null);
  const savedSpots = useMemo(
    () => groupLineupsBySpot(savedLineups),
    [savedLineups],
  );

  const toMapPoint = (clientX: number, clientY: number): MapPoint | null => {
    const rect = surfaceRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: round(((clientX - rect.left) / rect.width) * 100),
      y: round(((clientY - rect.top) / rect.height) * 100),
    };
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    // Keyboard activation has no pointer position: start in the middle.
    if (event.detail === 0) {
      onPlace(spot ?? { x: 50, y: 50 });
      return;
    }
    const point = toMapPoint(event.clientX, event.clientY);
    if (point) onPlace(point);
  };

  // Pointer capture keeps the drag on the dot, so releasing it never
  // reaches the map underneath as a click (which would place a new spot).
  const handlePointerDown = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const point = toMapPoint(event.clientX, event.clientY);
    if (point && (point.x !== spot?.x || point.y !== spot?.y)) onMove(point);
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
    onMove({ x: round(next.x), y: round(next.y) });
  };

  return (
    <>
      <button
        ref={surfaceRef}
        type="button"
        aria-label="Place a new lineup spot on the map"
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
          aria-label={`Lineup spot at ${spot.x}% across, ${spot.y}% down. Drag it or use the arrow keys to move it.`}
          data-agent={agent ?? undefined}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          className="absolute z-20 grid size-9 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/60 active:cursor-grabbing"
        >
          <span className="absolute inset-1 scale-125 rounded-full bg-agent/25" />
          <span className="relative size-3.5 scale-110 rounded-full bg-agent ring-3 ring-base motion-safe:animate-in motion-safe:zoom-in-50" />
        </span>
      )}
    </>
  );
}

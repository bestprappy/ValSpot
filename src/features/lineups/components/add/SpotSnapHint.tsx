"use client";

import { useMemo } from "react";
import { MagnetIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SpotLineupPicker } from "@/features/lineups/components/SpotLineupPicker";
import { findNearestSpot } from "@/features/lineups/lib/lineup-spots";
import type { Lineup, MapPoint } from "@/features/lineups/types";

interface SpotSnapHintProps {
  spot: MapPoint;
  /** Saved lineups on this map, not counting the one being edited. */
  savedLineups: readonly Lineup[];
  agent: string | null;
  editing: boolean;
  onSnap: (position: MapPoint) => void;
  onEdit: (lineup: Lineup) => void;
}

/**
 * Lineups thrown from the same place should share one exact position, so
 * the home map merges them into one marker. Near a saved spot this offers
 * to snap onto it; on one, it lists the lineups already there.
 */
export function SpotSnapHint({
  spot,
  savedLineups,
  agent,
  editing,
  onSnap,
  onEdit,
}: SpotSnapHintProps) {
  const nearest = useMemo(
    () => findNearestSpot(savedLineups, spot),
    [savedLineups, spot],
  );
  if (!nearest) return null;

  if (nearest.distance === 0) {
    return (
      <SpotLineupPicker
        label={
          editing
            ? "Also from this spot. Click one to edit it instead."
            : "Already saved from this spot. Click one to edit it."
        }
        lineups={nearest.lineups}
        currentAgent={agent}
        onSelect={onEdit}
      />
    );
  }

  const titles = nearest.lineups.map((lineup) => lineup.title).join(", ");
  return (
    <div className="flex flex-col items-start gap-tight rounded-lg border border-info/30 bg-info/10 p-snug">
      <p className="text-body-sm text-muted-foreground">
        Close to the spot for <span className="text-foreground">{titles}</span>.
        Is it the same place?
      </p>
      <Button
        type="button"
        variant="outline"
        size="xs"
        onClick={() => onSnap(nearest.position)}
      >
        <MagnetIcon data-icon="inline-start" aria-hidden />
        Use the same spot
      </Button>
    </div>
  );
}

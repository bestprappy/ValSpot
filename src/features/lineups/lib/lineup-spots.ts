import type { AgentSlug } from "@/features/lineups/catalog";
import type { Lineup, MapPoint } from "@/features/lineups/types";

/**
 * How close (in percent of the minimap) a new spot must be to a saved one
 * before /add offers to snap to it.
 */
export const SNAP_RADIUS = 2;

/** One place to stand, with every lineup thrown from there. */
export interface LineupSpot {
  /** Stable key: agent plus position. */
  id: string;
  agent: AgentSlug;
  position: MapPoint;
  /** At least one, in the order they were saved. */
  lineups: readonly [Lineup, ...Lineup[]];
}

/** A position shared by one or more lineups, possibly for several agents. */
export interface NearbySpot {
  position: MapPoint;
  lineups: readonly Lineup[];
  /** Distance from the queried point, in percent of the minimap. */
  distance: number;
}

const positionKey = ({ x, y }: MapPoint) => `${x},${y}`;

export function isSamePosition(a: MapPoint, b: MapPoint): boolean {
  return a.x === b.x && a.y === b.y;
}

function distanceBetween(a: MapPoint, b: MapPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Groups lineups that share an agent and an exact position into one spot,
 * so stacked dots become one marker. /add snaps new spots onto saved ones,
 * which keeps their positions exactly equal.
 */
export function groupLineupsBySpot(
  lineups: readonly Lineup[],
): readonly LineupSpot[] {
  const spots = new Map<string, LineupSpot>();
  for (const lineup of lineups) {
    const id = `${lineup.agent}@${positionKey(lineup.position)}`;
    const spot = spots.get(id);
    spots.set(
      id,
      spot
        ? { ...spot, lineups: [...spot.lineups, lineup] }
        : {
            id,
            agent: lineup.agent,
            position: lineup.position,
            lineups: [lineup],
          },
    );
  }
  return [...spots.values()];
}

/**
 * The saved position closest to `point` within `radius`, across all agents,
 * or null when nothing is that close.
 */
export function findNearestSpot(
  lineups: readonly Lineup[],
  point: MapPoint,
  radius = SNAP_RADIUS,
): NearbySpot | null {
  const byPosition = new Map<string, Lineup[]>();
  for (const lineup of lineups) {
    const key = positionKey(lineup.position);
    byPosition.set(key, [...(byPosition.get(key) ?? []), lineup]);
  }

  let nearest: NearbySpot | null = null;
  for (const group of byPosition.values()) {
    const position = group[0].position;
    const distance = distanceBetween(position, point);
    if (distance <= radius && (!nearest || distance < nearest.distance)) {
      nearest = { position, lineups: group, distance };
    }
  }
  return nearest;
}

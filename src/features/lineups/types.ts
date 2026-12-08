import type { LineupCategory } from "@/features/lineups/catalog";
import type { LineupLocation } from "@/features/lineups/lib/lineup-media";

/** The side switch in the sidebar. Setups are placed on defense. */
export type LineupSide = "attack" | "defense";

/** A point on the minimap, in percent of its width and height (0 to 100). */
export interface MapPoint {
  x: number;
  y: number;
}

export interface Lineup extends LineupLocation {
  id: string;
  /** Short name shown on the card, e.g. "C cubby 1". */
  title: string;
  /** Ability slug from AGENT_ABILITIES, e.g. "hot-hands". */
  ability: string;
  /** How to throw it, e.g. "Jump throw". */
  technique: string;
  /** Optional extra steps when the screenshot is not enough. */
  instructions?: string;
  /** Where to stand, drawn as the dot on the minimap. */
  position: MapPoint;
}

export function getLineupSide(category: LineupCategory): LineupSide {
  return category === "attack" ? "attack" : "defense";
}

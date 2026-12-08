import rawLineups from "@/features/lineups/lineups.json";
import { parseLineups } from "@/features/lineups/lib/lineup-schema";
import type { Lineup } from "@/features/lineups/types";

/**
 * Every lineup on the site, read from lineups.json.
 *
 * Add lineups with the dev-only /add page (or by hand). Each entry's
 * screenshot lives at public/lineups/<map>/<agent>/<category>/<slug>.png.
 * `position` is where to stand, in percent of the minimap (0 to 100).
 */
export const LINEUPS: readonly Lineup[] = parseLineups(
  rawLineups,
  "src/features/lineups/lineups.json",
);

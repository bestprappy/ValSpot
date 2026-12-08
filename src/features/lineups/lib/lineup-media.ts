import type {
  AgentSlug,
  LineupCategory,
  MapSlug,
} from "@/features/lineups/catalog";
import { withBasePath } from "@/lib/base-path";

/** Public URL prefix for lineup images (the public/lineups/ folder). */
export const LINEUP_MEDIA_ROOT = "/lineups";

/** Screenshot formats a lineup can use. PNG is the default. */
export const LINEUP_IMAGE_EXTENSIONS = ["png", "jpg", "webp"] as const;
export type LineupImageExtension = (typeof LINEUP_IMAGE_EXTENSIONS)[number];

/** Where a single lineup lives: map -> agent -> category -> lineup slug. */
export interface LineupLocation {
  map: MapSlug;
  agent: AgentSlug;
  category: LineupCategory;
  /** Kebab-case file name of the screenshot, e.g. "c-cubby-1". */
  slug: string;
  /** Omitted means "png". */
  imageExtension?: LineupImageExtension;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidLineupSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug);
}

/**
 * One screenshot per lineup, showing where to stand, where to aim, and
 * where it lands: `/lineups/haven/phoenix/defense/c-cubby-1.png` (behind
 * the base path on GitHub Pages).
 */
export function getLineupImageSrc({
  map,
  agent,
  category,
  slug,
  imageExtension = "png",
}: LineupLocation): string {
  if (!isValidLineupSlug(slug)) {
    throw new Error(
      `getLineupImageSrc: lineup slug "${slug}" must be lowercase kebab-case (e.g. "c-cubby-1").`,
    );
  }
  return withBasePath(
    `${LINEUP_MEDIA_ROOT}/${map}/${agent}/${category}/${slug}.${imageExtension}`,
  );
}

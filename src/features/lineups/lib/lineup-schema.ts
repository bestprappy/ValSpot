import {
  AGENT_ABILITIES,
  AGENTS,
  LINEUP_CATEGORIES,
  MAPS,
  type AgentSlug,
  type LineupCategory,
  type MapSlug,
} from "@/features/lineups/catalog";
import {
  isValidLineupSlug,
  LINEUP_IMAGE_EXTENSIONS,
  type LineupImageExtension,
} from "@/features/lineups/lib/lineup-media";
import type { Lineup } from "@/features/lineups/types";

/** Longest title or technique the card has room for. */
export const LINEUP_TEXT_MAX = 60;

const mapSlugs: readonly string[] = MAPS.map((map) => map.slug);
const agentSlugs: readonly string[] = AGENTS.map((agent) => agent.slug);
const categories: readonly string[] = LINEUP_CATEGORIES;
const extensions: readonly string[] = LINEUP_IMAGE_EXTENSIONS;

export type ParseResult =
  { ok: true; lineup: Lineup } | { ok: false; error: string };

/** "C cubby 2" -> "c-cubby-2" */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getLineupId(
  lineup: Pick<Lineup, "map" | "agent" | "category" | "slug">,
): string {
  return `${lineup.map}-${lineup.agent}-${lineup.category}-${lineup.slug}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(
  record: Record<string, unknown>,
  key: string,
  label: string,
): string | { error: string } {
  const value = record[key];
  if (typeof value !== "string" || value.trim() === "") {
    return { error: `${label} is required.` };
  }
  if (value.trim().length > LINEUP_TEXT_MAX) {
    return { error: `${label} must be ${LINEUP_TEXT_MAX} characters or less.` };
  }
  return value.trim();
}

function readPercent(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
    ? Math.round(value * 10) / 10
    : null;
}

/**
 * Checks an unknown value (from lineups.json or a form) is a valid lineup.
 * Used on load and by the dev-only save endpoint, so both agree on the shape.
 */
export function parseLineup(value: unknown): ParseResult {
  if (!isRecord(value))
    return { ok: false, error: "Lineup must be an object." };

  const { map, agent, category, slug, position } = value;
  if (typeof map !== "string" || !mapSlugs.includes(map)) {
    return { ok: false, error: `Unknown map "${String(map)}".` };
  }
  if (typeof agent !== "string" || !agentSlugs.includes(agent)) {
    return { ok: false, error: `Unknown agent "${String(agent)}".` };
  }
  if (typeof category !== "string" || !categories.includes(category)) {
    return { ok: false, error: `Unknown side "${String(category)}".` };
  }
  if (typeof slug !== "string" || !isValidLineupSlug(slug)) {
    return {
      ok: false,
      error: "Title must contain at least one letter or number.",
    };
  }

  const title = readText(value, "title", "Title");
  if (typeof title !== "string") return { ok: false, ...title };
  const { ability } = value;
  const abilities: readonly { slug: string }[] =
    AGENT_ABILITIES[agent as AgentSlug];
  if (
    typeof ability !== "string" ||
    !abilities.some((item) => item.slug === ability)
  ) {
    return {
      ok: false,
      error: ability
        ? `Unknown ability "${String(ability)}" for ${agent}.`
        : "Ability is required.",
    };
  }
  const technique = readText(value, "technique", "Technique");
  if (typeof technique !== "string") return { ok: false, ...technique };

  const x = isRecord(position) ? readPercent(position.x) : null;
  const y = isRecord(position) ? readPercent(position.y) : null;
  if (x === null || y === null) {
    return { ok: false, error: "Mark the spot on the map." };
  }

  const { imageExtension, instructions } = value;
  if (
    imageExtension !== undefined &&
    (typeof imageExtension !== "string" || !extensions.includes(imageExtension))
  ) {
    return { ok: false, error: "Screenshot must be PNG, JPG, or WebP." };
  }

  const lineup: Lineup = {
    id: getLineupId({
      map: map as MapSlug,
      agent: agent as AgentSlug,
      category: category as LineupCategory,
      slug,
    }),
    map: map as MapSlug,
    agent: agent as AgentSlug,
    category: category as LineupCategory,
    slug,
    title,
    ability,
    technique,
    position: { x, y },
  };
  if (imageExtension && imageExtension !== "png") {
    lineup.imageExtension = imageExtension as LineupImageExtension;
  }
  if (typeof instructions === "string" && instructions.trim() !== "") {
    lineup.instructions = instructions.trim();
  }
  return { ok: true, lineup };
}

/** Parses the whole lineups.json list, skipping (and logging) bad entries. */
export function parseLineups(value: unknown, source: string): Lineup[] {
  if (!Array.isArray(value)) {
    console.error(`[parseLineups] ${source} must contain an array.`);
    return [];
  }
  return value.flatMap((entry, index) => {
    const result = parseLineup(entry);
    if (result.ok) return [result.lineup];
    console.error(
      `[parseLineups] Skipped entry ${index} in ${source}: ${result.error}`,
    );
    return [];
  });
}

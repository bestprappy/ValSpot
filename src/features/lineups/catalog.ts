/**
 * Maps, agents, and lineup categories ValSpot knows about.
 *
 * The slugs here are the folder names under public/lineups/, so they must
 * stay lowercase kebab-case and must never be renamed once images exist.
 * scripts/new-lineup.ts imports this file too, so keep it free of runtime
 * imports and non-erasable TypeScript syntax (enums, namespaces).
 */

export const MAPS = [
  { slug: "abyss", name: "Abyss" },
  { slug: "ascent", name: "Ascent" },
  { slug: "bind", name: "Bind" },
  { slug: "breeze", name: "Breeze" },
  { slug: "corrode", name: "Corrode" },
  { slug: "fracture", name: "Fracture" },
  { slug: "haven", name: "Haven" },
  { slug: "icebox", name: "Icebox" },
  { slug: "lotus", name: "Lotus" },
  { slug: "pearl", name: "Pearl" },
  { slug: "split", name: "Split" },
  { slug: "sunset", name: "Sunset" },
] as const;

export const AGENTS = [
  { slug: "astra", name: "Astra" },
  { slug: "breach", name: "Breach" },
  { slug: "brimstone", name: "Brimstone" },
  { slug: "chamber", name: "Chamber" },
  { slug: "clove", name: "Clove" },
  { slug: "cypher", name: "Cypher" },
  { slug: "deadlock", name: "Deadlock" },
  { slug: "fade", name: "Fade" },
  { slug: "gekko", name: "Gekko" },
  { slug: "harbor", name: "Harbor" },
  { slug: "hush", name: "Hush" },
  { slug: "iso", name: "Iso" },
  { slug: "jett", name: "Jett" },
  { slug: "kay-o", name: "KAY/O" },
  { slug: "killjoy", name: "Killjoy" },
  { slug: "miks", name: "Miks" },
  { slug: "neon", name: "Neon" },
  { slug: "omen", name: "Omen" },
  { slug: "phoenix", name: "Phoenix" },
  { slug: "raze", name: "Raze" },
  { slug: "reyna", name: "Reyna" },
  { slug: "sage", name: "Sage" },
  { slug: "skye", name: "Skye" },
  { slug: "sova", name: "Sova" },
  { slug: "tejo", name: "Tejo" },
  { slug: "veto", name: "Veto" },
  { slug: "viper", name: "Viper" },
  { slug: "vyse", name: "Vyse" },
  { slug: "waylay", name: "Waylay" },
  { slug: "yoru", name: "Yoru" },
] as const;

/**
 * Maps that can be browsed on the site. Each one needs
 * public/maps/valorant-maps-minimap/<slug>-minimap.png and
 * public/maps/valorant-maps-splash/<slug>-splash.png.
 */
export const PLAYABLE_MAPS = [
  "abyss",
  "ascent",
  "bind",
  "breeze",
  "corrode",
  "fracture",
  "haven",
  "icebox",
  "lotus",
  "pearl",
  "split",
  "sunset",
] as const satisfies readonly MapSlug[];

/**
 * - attack: lineups thrown while attacking (entry, post-plant)
 * - defense: lineups thrown while defending (retake, stall)
 * - setup: utility placed before the round starts (Killjoy, Cypher, Vyse setups)
 */
export const LINEUP_CATEGORIES = ["attack", "defense", "setup"] as const;

export type MapSlug = (typeof MAPS)[number]["slug"];
export type AgentSlug = (typeof AGENTS)[number]["slug"];
export type LineupCategory = (typeof LINEUP_CATEGORIES)[number];

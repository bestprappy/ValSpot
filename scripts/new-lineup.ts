/**
 * Creates the folder for a new lineup screenshot under public/lineups/ and
 * prints the entry to paste into src/features/lineups/data.ts.
 *
 *   npm run lineup:new -- <map> <agent> <attack|defense|setup> <lineup-slug>
 *   npm run lineup:new -- haven phoenix defense c-cubby-1
 *
 * Runs on Node's built-in TypeScript support (Node 23.6+), so it only imports
 * files written in erasable TypeScript syntax.
 */
import { mkdirSync } from "node:fs";
import path from "node:path";

import {
  AGENT_ABILITIES,
  AGENTS,
  LINEUP_CATEGORIES,
  MAPS,
} from "../src/features/lineups/catalog.ts";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE_EXTENSION = "png";

const mapSlugs: readonly string[] = MAPS.map((map) => map.slug);
const agentSlugs: readonly string[] = AGENTS.map((agent) => agent.slug);
const categories: readonly string[] = LINEUP_CATEGORIES;

class UsageError extends Error {}

function pickOneOf(
  value: string | undefined,
  allowed: readonly string[],
  label: string,
): string {
  if (!value) throw new UsageError(`Missing ${label}.`);
  const normalized = value.toLowerCase();
  if (!allowed.includes(normalized)) {
    throw new UsageError(
      `Unknown ${label} "${value}". Expected one of: ${allowed.join(", ")}.`,
    );
  }
  return normalized;
}

function createLineup(args: readonly string[]): void {
  const [mapArg, agentArg, categoryArg, slug] = args;

  const map = pickOneOf(mapArg, mapSlugs, "map");
  const agent = pickOneOf(agentArg, agentSlugs, "agent");
  const category = pickOneOf(categoryArg, categories, "category");

  if (!slug) throw new UsageError("Missing lineup slug.");
  if (!SLUG_PATTERN.test(slug)) {
    throw new UsageError(
      `Lineup slug "${slug}" must be lowercase kebab-case, e.g. "c-cubby-1".`,
    );
  }

  const relativeDir = path.posix.join(
    "public",
    "lineups",
    map,
    agent,
    category,
  );
  mkdirSync(path.resolve(relativeDir), { recursive: true });

  const entry = [
    "  {",
    `    id: "${map}-${agent}-${category}-${slug}",`,
    `    map: "${map}",`,
    `    agent: "${agent}",`,
    `    category: "${category}",`,
    `    slug: "${slug}",`,
    `    title: "",`,
    `    ability: "", // one of: ${AGENT_ABILITIES[agent as keyof typeof AGENT_ABILITIES].map((item) => item.slug).join(", ")}`,
    `    technique: "",`,
    "    position: { x: 50, y: 50 },",
    "  },",
  ].join("\n");

  console.log(
    `\n  Save the screenshot as: ${relativeDir}/${slug}.${IMAGE_EXTENSION}`,
  );
  console.log(
    "\n  Then add this to LINEUPS in src/features/lineups/data.ts:\n",
  );
  console.log(entry);
  console.log("");
}

try {
  createLineup(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof UsageError)) throw error;
  console.error(`\n  ${error.message}\n`);
  console.error(
    "  Usage: npm run lineup:new -- <map> <agent> <attack|defense|setup> <lineup-slug>",
  );
  console.error(`  Maps:   ${mapSlugs.join(", ")}`);
  console.error(`  Agents: ${agentSlugs.join(", ")}\n`);
  process.exitCode = 1;
}

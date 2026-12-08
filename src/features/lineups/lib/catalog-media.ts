import {
  AGENTS,
  MAPS,
  type AgentSlug,
  type MapSlug,
} from "@/features/lineups/catalog";
import { withBasePath } from "@/lib/base-path";

const agentNames = new Map<AgentSlug, string>(
  AGENTS.map((agent) => [agent.slug, agent.name]),
);
const mapNames = new Map<MapSlug, string>(
  MAPS.map((map) => [map.slug, map.name]),
);

export function getAgentName(slug: AgentSlug): string {
  return agentNames.get(slug) ?? slug;
}

export function getMapName(slug: MapSlug): string {
  return mapNames.get(slug) ?? slug;
}

/** `/agents/sova-icon.png` */
export function getAgentIconSrc(slug: AgentSlug): string {
  return withBasePath(`/agents/${slug}-icon.png`);
}

/** `/maps/valorant-maps-minimap/haven-minimap.png` */
export function getMapMinimapSrc(slug: MapSlug): string {
  return withBasePath(`/maps/valorant-maps-minimap/${slug}-minimap.png`);
}

/** `/maps/valorant-maps-splash/haven-splash.png` */
export function getMapSplashSrc(slug: MapSlug): string {
  return withBasePath(`/maps/valorant-maps-splash/${slug}-splash.png`);
}

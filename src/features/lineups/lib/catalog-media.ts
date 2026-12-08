import {
  AGENT_ABILITIES,
  AGENT_ROLES,
  AGENTS,
  MAPS,
  type AgentAbility,
  type AgentRole,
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

const agentRoles = new Map<AgentSlug, AgentRole>(
  AGENTS.map((agent) => [agent.slug, agent.role]),
);
const roleNames = new Map<AgentRole, string>(
  AGENT_ROLES.map((role) => [role.slug, role.name]),
);

export function getAgentRole(slug: AgentSlug): AgentRole {
  return agentRoles.get(slug) ?? "duelist";
}

export function getRoleName(slug: AgentRole): string {
  return roleNames.get(slug) ?? slug;
}

/** `/role/duelist-icon.svg` (single color; drawn with `<RoleIcon>`). */
export function getRoleIconSrc(slug: AgentRole): string {
  return withBasePath(`/role/${slug}-icon.svg`);
}

export function getAgentName(slug: AgentSlug): string {
  return agentNames.get(slug) ?? slug;
}

export function getMapName(slug: MapSlug): string {
  return mapNames.get(slug) ?? slug;
}

/** The agent's four abilities, for the /add selector. */
export function getAgentAbilities(agent: AgentSlug): readonly AgentAbility[] {
  return AGENT_ABILITIES[agent];
}

export function findAbility(
  agent: AgentSlug,
  ability: string,
): AgentAbility | undefined {
  return getAgentAbilities(agent).find((item) => item.slug === ability);
}

/** "hot-hands" -> "Hot Hands"; unknown slugs are shown as-is. */
export function getAbilityName(agent: AgentSlug, ability: string): string {
  return findAbility(agent, ability)?.name ?? ability;
}

/** `/valorant-abilities-icon/phoenix-hot-hands.png` (a white glyph). */
export function getAbilityIconSrc(agent: AgentSlug, ability: string): string {
  return withBasePath(`/valorant-abilities-icon/${agent}-${ability}.png`);
}

/** `/agents/sova-icon.png` */
export function getAgentIconSrc(slug: AgentSlug): string {
  return withBasePath(`/agents/${slug}-icon.png`);
}

/** `/valorant-agents-full/sova-full.png` (transparent full-body render) */
export function getAgentFullSrc(slug: AgentSlug): string {
  return withBasePath(`/valorant-agents-full/${slug}-full.png`);
}

/** `/maps/valorant-maps-minimap/haven-minimap.png` */
export function getMapMinimapSrc(slug: MapSlug): string {
  return withBasePath(`/maps/valorant-maps-minimap/${slug}-minimap.png`);
}

/** `/maps/valorant-maps-splash/haven-splash.png` */
export function getMapSplashSrc(slug: MapSlug): string {
  return withBasePath(`/maps/valorant-maps-splash/${slug}-splash.png`);
}

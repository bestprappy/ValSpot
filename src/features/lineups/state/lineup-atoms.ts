import { atom } from "jotai";

import {
  AGENTS,
  type AgentRole,
  type AgentSlug,
  type MapSlug,
} from "@/features/lineups/catalog";
import { LINEUPS } from "@/features/lineups/data";
import {
  getAgentAbilities,
  getAgentRole,
} from "@/features/lineups/lib/catalog-media";
import {
  groupLineupsBySpot,
  type LineupSpot,
} from "@/features/lineups/lib/lineup-spots";
import {
  getLineupSide,
  type Lineup,
  type LineupSide,
} from "@/features/lineups/types";

const selectedLineupIdAtom = atom<string | null>(null);

/** Picked abilities as `getAbilityKey()` keys. Empty shows every ability. */
const abilityKeysBaseAtom = atom<readonly string[]>([]);

/** `phoenix/hot-hands`: ability slugs are only unique within an agent. */
export function getAbilityKey(lineup: Pick<Lineup, "agent" | "ability">) {
  return `${lineup.agent}/${lineup.ability}`;
}

/**
 * A filter atom that closes the open lineup card and clears the ability
 * filter whenever it changes, so a card never reappears after switching away
 * and back, and picked abilities never outlive the agents they belong to.
 */
function filterAtom<Value>(initialValue: Value) {
  const valueAtom = atom(initialValue);
  return atom(
    (get) => get(valueAtom),
    (get, set, next: Value) => {
      if (Object.is(get(valueAtom), next)) return;
      set(valueAtom, next);
      set(selectedLineupIdAtom, null);
      set(abilityKeysBaseAtom, []);
    },
  );
}

export const mapAtom = filterAtom<MapSlug>("haven");
export const sideAtom = filterAtom<LineupSide>("attack");
/** `null` shows lineups for every agent. */
export const agentAtom = filterAtom<AgentSlug | null>(null);
const roleFilterAtom = filterAtom<AgentRole | null>(null);

/**
 * `null` shows every role. Picking a role drops a selected agent from
 * another role, so the two filters never contradict each other.
 */
export const roleAtom = atom(
  (get) => get(roleFilterAtom),
  (get, set, next: AgentRole | null) => {
    set(roleFilterAtom, next);
    const agent = get(agentAtom);
    if (next && agent && getAgentRole(agent) !== next) set(agentAtom, null);
  },
);

/** Selects an agent, or clears the filter when it is already selected. */
export const toggleAgentAtom = atom(null, (get, set, slug: AgentSlug) => {
  set(agentAtom, get(agentAtom) === slug ? null : slug);
});

/** Every saved lineup on the current map, both sides. */
export const mapLineupCountAtom = atom<number>((get) => {
  const map = get(mapAtom);
  return LINEUPS.filter((lineup) => lineup.map === map).length;
});

/** Lineups on the current map and side, for every agent. */
const mapSideLineupsAtom = atom<readonly Lineup[]>((get) => {
  const map = get(mapAtom);
  const side = get(sideAtom);
  return LINEUPS.filter(
    (lineup) => lineup.map === map && getLineupSide(lineup.category) === side,
  );
});

/** How many lineups each agent has on the current map and side. */
export const agentLineupCountsAtom = atom<ReadonlyMap<AgentSlug, number>>(
  (get) => {
    const counts = new Map<AgentSlug, number>();
    for (const lineup of get(mapSideLineupsAtom)) {
      counts.set(lineup.agent, (counts.get(lineup.agent) ?? 0) + 1);
    }
    return counts;
  },
);

/** How many lineups each role has on the current map and side. */
export const roleLineupCountsAtom = atom<ReadonlyMap<AgentRole, number>>(
  (get) => {
    const counts = new Map<AgentRole, number>();
    for (const lineup of get(mapSideLineupsAtom)) {
      const role = getAgentRole(lineup.agent);
      counts.set(role, (counts.get(role) ?? 0) + 1);
    }
    return counts;
  },
);

/**
 * Lineups matching the map, side, agent, and role (the agent wins over the
 * role), before the ability filter. Ability counts come from here.
 */
export const scopeLineupsAtom = atom<readonly Lineup[]>((get) => {
  const agent = get(agentAtom);
  const role = get(roleAtom);
  const lineups = get(mapSideLineupsAtom);
  if (agent) return lineups.filter((lineup) => lineup.agent === agent);
  if (role) {
    return lineups.filter((lineup) => getAgentRole(lineup.agent) === role);
  }
  return lineups;
});

/** The dots on the minimap and the tiles in the grid. */
export const visibleLineupsAtom = atom<readonly Lineup[]>((get) => {
  const lineups = get(scopeLineupsAtom);
  const keys = get(abilityKeysBaseAtom);
  if (keys.length === 0) return lineups;
  return lineups.filter((lineup) => keys.includes(getAbilityKey(lineup)));
});

/**
 * The ability filter (multi-select; empty shows every ability). Closes the
 * open card if its lineup is filtered out, so it can't reappear later.
 */
export const abilityKeysAtom = atom(
  (get) => get(abilityKeysBaseAtom),
  (get, set, next: readonly string[]) => {
    set(abilityKeysBaseAtom, next);
    const openId = get(selectedLineupIdAtom);
    if (
      openId &&
      !get(visibleLineupsAtom).some((lineup) => lineup.id === openId)
    ) {
      set(selectedLineupIdAtom, null);
    }
  },
);

export interface AbilityOption {
  key: string;
  agent: AgentSlug;
  ability: string;
  name: string;
  /** Lineups using it on the current map and side. */
  count: number;
}

/**
 * Abilities to filter by. With an agent picked: their whole kit, unused
 * abilities included (count 0). Otherwise: every ability that has a lineup
 * in scope, grouped by agent in catalog order.
 */
export const abilityOptionsAtom = atom<readonly AbilityOption[]>((get) => {
  const counts = new Map<string, number>();
  for (const lineup of get(scopeLineupsAtom)) {
    const key = getAbilityKey(lineup);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const selected = get(agentAtom);
  const agents = selected ? [selected] : AGENTS.map((agent) => agent.slug);
  return agents.flatMap((agent) =>
    getAgentAbilities(agent)
      .map(({ slug, name }) => {
        const key = getAbilityKey({ agent, ability: slug });
        return { key, agent, ability: slug, name, count: counts.get(key) ?? 0 };
      })
      .filter((option) => selected || option.count > 0),
  );
});

/** The markers on the minimap: lineups sharing an agent and spot merge. */
export const visibleSpotsAtom = atom<readonly LineupSpot[]>((get) =>
  groupLineupsBySpot(get(visibleLineupsAtom)),
);

const MAX_GLOW_AGENTS = 3;

/**
 * Agents whose colors tint the glow behind the minimap: the selected agent,
 * or else the (up to three) agents with the most lineups on screen. Empty
 * falls back to the brand grey.
 */
export const glowAgentsAtom = atom<readonly AgentSlug[]>((get) => {
  const agent = get(agentAtom);
  if (agent) return [agent];
  const counts = new Map<AgentSlug, number>();
  for (const lineup of get(visibleLineupsAtom)) {
    counts.set(lineup.agent, (counts.get(lineup.agent) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, MAX_GLOW_AGENTS)
    .map(([slug]) => slug);
});

/** The lineup whose card is open, or `null`. */
export const activeLineupAtom = atom(
  (get) => {
    const id = get(selectedLineupIdAtom);
    if (!id) return null;
    return get(visibleLineupsAtom).find((lineup) => lineup.id === id) ?? null;
  },
  (_get, set, id: string | null) => set(selectedLineupIdAtom, id),
);

/** The spot holding the open lineup, so its card can switch between them. */
export const activeSpotAtom = atom<LineupSpot | null>((get) => {
  const active = get(activeLineupAtom);
  if (!active) return null;
  return (
    get(visibleSpotsAtom).find((spot) =>
      spot.lineups.some((lineup) => lineup.id === active.id),
    ) ?? null
  );
});

"use client";

import { useCallback, useRef } from "react";
import { useAtom, useAtomValue } from "jotai";

import { AgentGlow } from "@/features/lineups/components/AgentGlow";
import { AgentShowcase } from "@/features/lineups/components/AgentShowcase";
import { LineupCard } from "@/features/lineups/components/LineupCard";
import { LineupGrid } from "@/features/lineups/components/lineup-grid/LineupGrid";
import { LineupMarker } from "@/features/lineups/components/LineupMarker";
import {
  MapStage,
  MapStageAside,
  MapStageConnector,
  MapStageMinimap,
} from "@/features/lineups/components/map-stage/MapStage";
import { StageHint } from "@/features/lineups/components/StageHint";
import {
  getAgentName,
  getMapMinimapSrc,
  getMapName,
  getRoleName,
} from "@/features/lineups/lib/catalog-media";
import {
  activeLineupAtom,
  activeSpotAtom,
  agentAtom,
  glowAgentsAtom,
  mapAtom,
  roleAtom,
  sideAtom,
  visibleLineupsAtom,
  visibleSpotsAtom,
} from "@/features/lineups/state/lineup-atoms";

/**
 * The minimap with a dot per lineup and the card for the selected dot, then
 * a grid of every lineup matching the filters.
 */
export function LineupMap() {
  const map = useAtomValue(mapAtom);
  const side = useAtomValue(sideAtom);
  const agent = useAtomValue(agentAtom);
  const role = useAtomValue(roleAtom);
  const lineups = useAtomValue(visibleLineupsAtom);
  const spots = useAtomValue(visibleSpotsAtom);
  const [activeLineup, setActiveLineup] = useAtom(activeLineupAtom);
  const activeSpot = useAtomValue(activeSpotAtom);
  const glowAgents = useAtomValue(glowAgentsAtom);

  const stageRef = useRef<HTMLDivElement>(null);

  const closeLineup = useCallback(
    () => setActiveLineup(null),
    [setActiveLineup],
  );

  // "Show on map" from the grid's viewer scrolls back up to the card.
  const openFromGrid = useCallback(
    (id: string) => {
      setActiveLineup(id);
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      stageRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    },
    [setActiveLineup],
  );

  const mapName = getMapName(map);
  const scope = agent
    ? `${getAgentName(agent)} ${side}`
    : role
      ? `${getRoleName(role)} ${side}`
      : side;
  const lineupCount = `${lineups.length} ${scope} ${lineups.length === 1 ? "lineup" : "lineups"}`;

  return (
    <section
      aria-label={`${mapName} lineups`}
      className="flex min-w-0 flex-col gap-section"
    >
      {/* Fills the screen; the grid scrolls in below. */}
      <div ref={stageRef} className="scroll-mt-group lg:h-[calc(100dvh-3rem)]">
        <MapStage focused={activeLineup !== null}>
          <MapStageMinimap
            src={getMapMinimapSrc(map)}
            alt={`${mapName} minimap`}
            backdrop={<AgentGlow agents={glowAgents} />}
          >
            {spots.map((spot) => (
              <LineupMarker
                key={spot.id}
                spot={spot}
                active={spot.id === activeSpot?.id}
                onSelect={setActiveLineup}
              />
            ))}
          </MapStageMinimap>

          <MapStageAside>
            {activeLineup ? (
              // Keyed by spot, so switching lineups at one spot keeps the
              // card (and focus on its chips) instead of remounting it.
              <LineupCard
                key={activeSpot?.id ?? activeLineup.id}
                lineup={activeLineup}
                spotLineups={activeSpot?.lineups}
                onSelect={setActiveLineup}
                onClose={closeLineup}
              />
            ) : (
              // The agent the filters point at (or the one with the most
              // lineups here) stands over the hint.
              <AgentShowcase agent={glowAgents[0]}>
                {lineups.length > 0 ? (
                  <StageHint
                    title={`${lineupCount} on ${mapName}`}
                    description="Pick a dot on the map to see where to stand, where to aim, and where it lands."
                  />
                ) : (
                  <StageHint
                    title={`No ${scope} lineups on ${mapName} yet`}
                    description="Switch the side or pick another agent to see more."
                  />
                )}
              </AgentShowcase>
            )}
          </MapStageAside>

          {activeLineup && (
            // display:contents keeps the connector positioned against the
            // stage while data-agent passes the dot's color down to it.
            <div data-agent={activeLineup.agent} className="contents">
              <MapStageConnector
                drawKey={activeSpot?.id ?? activeLineup.id}
                className="text-agent"
              />
            </div>
          )}
        </MapStage>
      </div>

      <LineupGrid
        // Collapse "See more" again whenever the filters change.
        key={`${map}-${side}-${agent ?? "all"}`}
        title={`${mapName} ${scope} lineups`}
        onShowOnMap={openFromGrid}
      />
    </section>
  );
}

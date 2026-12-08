"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useAtomValue } from "jotai";

import { LineupTile } from "@/features/lineups/components/lineup-grid/LineupTile";
import { SeeMoreTile } from "@/features/lineups/components/lineup-grid/SeeMoreTile";
import {
  activeLineupAtom,
  agentAtom,
  visibleLineupsAtom,
} from "@/features/lineups/state/lineup-atoms";

/** Tiles shown before "See more" (two rows of four, minus the button). */
const COLLAPSED_COUNT = 7;

interface LineupGridProps {
  /** Heading above the grid, e.g. "Phoenix defense lineups". */
  title: string;
  onSelect: (id: string) => void;
}

/**
 * Every lineup that matches the sidebar filters, as a grid of screenshots.
 * Long lists start collapsed behind a "See more" tile. Key it by the
 * filters so it collapses again when they change.
 */
export function LineupGrid({ title, onSelect }: LineupGridProps) {
  const lineups = useAtomValue(visibleLineupsAtom);
  const activeId = useAtomValue(activeLineupAtom)?.id ?? null;
  const showAgent = useAtomValue(agentAtom) === null;
  const [expanded, setExpanded] = useState(false);
  const firstRevealedRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();

  // The "See more" button unmounts on click; move focus to the first tile
  // it revealed so keyboard users keep their place.
  useEffect(() => {
    if (expanded) firstRevealedRef.current?.focus();
  }, [expanded]);

  if (lineups.length === 0) return null;

  // Collapsing to hide a single tile would only swap it for the button.
  const collapsible = lineups.length > COLLAPSED_COUNT + 1;
  const shown =
    collapsible && !expanded ? lineups.slice(0, COLLAPSED_COUNT) : lineups;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-base">
      <h2
        id={headingId}
        className="flex items-baseline gap-tight font-heading text-title font-semibold"
      >
        {title}
        <span className="font-mono text-body-sm font-normal text-subtle-foreground">
          {lineups.length}
        </span>
      </h2>

      <ul className="grid grid-cols-1 gap-base sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {shown.map((lineup, index) => (
          <li key={lineup.id}>
            <LineupTile
              ref={index === COLLAPSED_COUNT ? firstRevealedRef : undefined}
              lineup={lineup}
              index={index + 1}
              active={lineup.id === activeId}
              showAgent={showAgent}
              onSelect={onSelect}
            />
          </li>
        ))}
        {collapsible && !expanded && (
          <li className="flex">
            <SeeMoreTile
              hiddenCount={lineups.length - COLLAPSED_COUNT}
              onClick={() => setExpanded(true)}
            />
          </li>
        )}
      </ul>
    </section>
  );
}

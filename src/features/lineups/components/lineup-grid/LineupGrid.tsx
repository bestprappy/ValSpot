"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAtomValue } from "jotai";
import { SearchIcon, SearchXIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { AbilityFilter } from "@/features/lineups/components/lineup-grid/AbilityFilter";
import { LineupTile } from "@/features/lineups/components/lineup-grid/LineupTile";
import { LineupViewer } from "@/features/lineups/components/lineup-grid/LineupViewer";
import { SeeMoreTile } from "@/features/lineups/components/lineup-grid/SeeMoreTile";
import {
  getAbilityName,
  getAgentName,
} from "@/features/lineups/lib/catalog-media";
import {
  activeLineupAtom,
  agentAtom,
  scopeLineupsAtom,
  visibleLineupsAtom,
} from "@/features/lineups/state/lineup-atoms";
import type { Lineup } from "@/features/lineups/types";

/** Tiles shown before "See more" (two rows of four, minus the button). */
const COLLAPSED_COUNT = 7;

const normalize = (text: string) => text.toLowerCase().normalize("NFKD");

/** Title, ability, throw, and agent, so "vine jump" finds Razorvine jump throws. */
function getSearchText(lineup: Lineup): string {
  return normalize(
    [
      lineup.title,
      getAbilityName(lineup.agent, lineup.ability),
      lineup.technique,
      getAgentName(lineup.agent),
    ].join(" "),
  );
}

interface LineupGridProps {
  /** Heading above the grid, e.g. "Phoenix defense lineups". */
  title: string;
  /** Open a lineup's card on the map (from the full-screen viewer). */
  onShowOnMap: (id: string) => void;
}

/**
 * Every lineup that matches the sidebar filters, as a searchable grid of
 * screenshots with ability chips to narrow it further. Clicking one opens them full screen. Long lists start
 * collapsed behind a "See more" tile. Key it by the filters so it collapses
 * (and clears the search) when they change.
 */
export function LineupGrid({ title, onShowOnMap }: LineupGridProps) {
  const lineups = useAtomValue(visibleLineupsAtom);
  const scopeCount = useAtomValue(scopeLineupsAtom).length;
  const activeId = useAtomValue(activeLineupAtom)?.id ?? null;
  const showAgent = useAtomValue(agentAtom) === null;
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [viewerId, setViewerId] = useState<string | null>(null);
  const firstRevealedRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const headingId = useId();
  const searchId = useId();

  // The "See more" button unmounts on click; move focus to the first tile
  // it revealed so keyboard users keep their place.
  useEffect(() => {
    if (expanded) firstRevealedRef.current?.focus();
  }, [expanded]);

  const searchIndex = useMemo(
    () => lineups.map((lineup) => [lineup, getSearchText(lineup)] as const),
    [lineups],
  );
  const terms = useMemo(
    () => normalize(query).split(/\s+/).filter(Boolean),
    [query],
  );
  const searching = terms.length > 0;
  const matches = useMemo(
    () =>
      terms.length > 0
        ? searchIndex
            .filter(([, text]) => terms.every((term) => text.includes(term)))
            .map(([lineup]) => lineup)
        : lineups,
    [searchIndex, lineups, terms],
  );

  const closeViewer = useCallback(() => setViewerId(null), []);
  const showOnMap = useCallback(
    (id: string) => {
      setViewerId(null);
      onShowOnMap(id);
    },
    [onShowOnMap],
  );

  if (lineups.length === 0) return null;

  const clearSearch = () => {
    setQuery("");
    searchRef.current?.focus();
  };

  // Search results are never collapsed. Collapsing to hide a single tile
  // would only swap it for the button.
  const collapsible = !searching && matches.length > COLLAPSED_COUNT + 1;
  const shown =
    collapsible && !expanded ? matches.slice(0, COLLAPSED_COUNT) : matches;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-base">
      <div className="flex flex-wrap items-center justify-between gap-snug">
        <h2
          id={headingId}
          className="flex items-baseline gap-tight font-heading text-title font-semibold"
        >
          {title}
          <span className="font-mono text-body-sm font-normal text-subtle-foreground">
            {matches.length < scopeCount
              ? `${matches.length} of ${scopeCount}`
              : scopeCount}
          </span>
        </h2>

        <InputGroup className="h-9 w-full bg-surface sm:w-72">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            ref={searchRef}
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                setQuery("");
              }
            }}
            placeholder="Search lineups"
            aria-label={`Search ${title}`}
            aria-controls={`${searchId}-results`}
            autoComplete="off"
            spellCheck={false}
            className="[&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label="Clear search"
                onClick={clearSearch}
              >
                <XIcon />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>

      <AbilityFilter />

      <p className="sr-only" aria-live="polite">
        {searching &&
          `${matches.length} ${matches.length === 1 ? "lineup matches" : "lineups match"} “${query.trim()}”.`}
      </p>

      {matches.length === 0 ? (
        <div className="flex flex-col items-center gap-tight rounded-xl border border-dashed border-border px-base py-section text-center">
          <SearchXIcon className="size-5 text-subtle-foreground" aria-hidden />
          <p className="font-heading text-body font-semibold">
            No lineups match “{query.trim()}”
          </p>
          <p className="text-body-sm text-muted-foreground">
            Search by title, ability, throw, or agent.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={clearSearch}
            className="mt-hairline"
          >
            Clear search
          </Button>
        </div>
      ) : (
        <ul
          id={`${searchId}-results`}
          className="grid grid-cols-1 gap-base sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
          {shown.map((lineup, index) => (
            <li key={lineup.id}>
              <LineupTile
                ref={index === COLLAPSED_COUNT ? firstRevealedRef : undefined}
                lineup={lineup}
                index={index + 1}
                active={lineup.id === activeId}
                showAgent={showAgent}
                onSelect={setViewerId}
              />
            </li>
          ))}
          {collapsible && !expanded && (
            <li className="flex">
              <SeeMoreTile
                hiddenCount={matches.length - COLLAPSED_COUNT}
                onClick={() => setExpanded(true)}
              />
            </li>
          )}
        </ul>
      )}

      <LineupViewer
        lineups={matches}
        openId={viewerId}
        onClose={closeViewer}
        onShowOnMap={showOnMap}
      />
    </section>
  );
}

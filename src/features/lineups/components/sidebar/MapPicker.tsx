"use client";

import { useState } from "react";
import Image from "next/image";
import { useAtom, useAtomValue } from "jotai";
import { ChevronDownIcon } from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MapTileGroup } from "@/features/lineups/components/MapTileGroup";
import {
  getMapName,
  getMapSplashSrc,
} from "@/features/lineups/lib/catalog-media";
import {
  mapAtom,
  mapLineupCountAtom,
} from "@/features/lineups/state/lineup-atoms";

/**
 * The current map's splash art and name, which is the page's main heading.
 * The whole banner opens a grid of every map's splash art to switch maps.
 */
export function MapPicker() {
  const [map, setMap] = useAtom(mapAtom);
  const lineupCount = useAtomValue(mapLineupCountAtom);
  const [open, setOpen] = useState(false);
  const mapName = getMapName(map);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative aspect-video shrink-0 overflow-hidden">
        <Image
          key={map}
          src={getMapSplashSrc(map)}
          alt=""
          fill
          sizes="(min-width: 1024px) 20rem, 100vw"
          loading="eager"
          className="object-cover motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-t from-surface via-surface/40 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-hairline px-group pb-base">
          <h1 className="text-display font-bold tracking-tight">{mapName}</h1>
          <p className="text-body-sm text-muted-foreground">
            {lineupCount === 0
              ? "No lineups saved yet"
              : `${lineupCount} ${lineupCount === 1 ? "lineup" : "lineups"} saved`}
          </p>
        </div>

        {/* Covers the banner so the art itself is the button. */}
        <PopoverTrigger
          aria-label={`Change map, showing ${mapName}`}
          className="group/map absolute inset-0 cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          <span className="absolute right-group bottom-base inline-flex items-center gap-hairline rounded-full bg-base/60 py-hairline pr-tight pl-snug text-caption font-semibold text-foreground ring-1 ring-foreground/10 backdrop-blur-sm transition-colors group-hover/map:bg-base/85 group-data-popup-open/map:bg-primary group-data-popup-open/map:text-primary-foreground">
            Change map
            <ChevronDownIcon
              aria-hidden
              className="size-3.5 transition-transform group-data-popup-open/map:rotate-180 motion-reduce:transition-none"
            />
          </span>
        </PopoverTrigger>
      </div>

      <PopoverContent
        aria-label="Maps"
        align="center"
        sideOffset={8}
        className="w-[calc(var(--anchor-width)-3rem)] gap-0 p-tight shadow-overlay"
      >
        <MapTileGroup
          value={map}
          onValueChange={setMap}
          onPick={() => setOpen(false)}
        />
      </PopoverContent>
    </Popover>
  );
}

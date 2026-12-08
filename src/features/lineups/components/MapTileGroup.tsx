"use client";

import Image from "next/image";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PLAYABLE_MAPS, type MapSlug } from "@/features/lineups/catalog";
import {
  getMapName,
  getMapSplashSrc,
} from "@/features/lineups/lib/catalog-media";
import { cn } from "@/lib/utils";

interface MapTileGroupProps {
  value: MapSlug;
  onValueChange: (map: MapSlug) => void;
  /** Called on any tile click, including the map that is already picked. */
  onPick?: () => void;
  className?: string;
}

/**
 * Every playable map as a tile of its splash art. Unpicked maps sit dim and
 * grey; the picked one is in full color with a bright edge.
 */
export function MapTileGroup({
  value,
  onValueChange,
  onPick,
  className,
}: MapTileGroupProps) {
  return (
    <ToggleGroup
      aria-label="Map"
      value={[value]}
      onValueChange={([next]) => {
        const match = PLAYABLE_MAPS.find((slug) => slug === next);
        if (match) onValueChange(match);
      }}
      className={cn(
        "grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-2",
        className,
      )}
    >
      {PLAYABLE_MAPS.map((slug) => (
        <ToggleGroupItem
          key={slug}
          value={slug}
          onClick={onPick}
          className="relative isolate aspect-[5/2] h-auto items-end justify-start overflow-hidden bg-middle p-0"
        >
          <Image
            src={getMapSplashSrc(slug)}
            alt=""
            fill
            sizes="(min-width: 640px) 10rem, 50vw"
            className="-z-10 object-cover opacity-40 grayscale transition-[opacity,filter] duration-300 group-hover/toggle:opacity-70 group-hover/toggle:grayscale-0 group-data-pressed/toggle:opacity-100 group-data-pressed/toggle:grayscale-0 motion-reduce:transition-none"
          />
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-linear-to-t from-base/85 via-base/25 to-transparent"
          />
          <span className="px-tight pb-hairline font-heading text-body-sm font-semibold text-muted-foreground transition-colors group-hover/toggle:text-foreground group-data-pressed/toggle:text-foreground">
            {getMapName(slug)}
          </span>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-foreground/10 ring-inset group-data-pressed/toggle:ring-2 group-data-pressed/toggle:ring-primary"
          />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

"use client";

import Image from "next/image";
import { useAtomValue } from "jotai";

import {
  getMapName,
  getMapSplashSrc,
} from "@/features/lineups/lib/catalog-media";
import {
  mapAtom,
  mapLineupCountAtom,
} from "@/features/lineups/state/lineup-atoms";

/** The current map's splash art and name. This is the page's main heading. */
export function CurrentMapBanner() {
  const map = useAtomValue(mapAtom);
  const lineupCount = useAtomValue(mapLineupCountAtom);
  const mapName = getMapName(map);

  return (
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
        className="absolute inset-0 bg-linear-to-t from-base via-base/40 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-hairline px-group pb-base">
        <h1 className="text-display font-bold tracking-tight">{mapName}</h1>
        <p className="text-body-sm text-muted-foreground">
          {lineupCount === 0
            ? "No lineups saved yet"
            : `${lineupCount} ${lineupCount === 1 ? "lineup" : "lineups"} saved`}
        </p>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOffIcon, Maximize2Icon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getLineupImageSrc } from "@/features/lineups/lib/lineup-media";
import type { Lineup } from "@/features/lineups/types";

interface LineupImageProps {
  lineup: Lineup;
}

/**
 * The lineup screenshot. It is one image with the stand spot, the aim point,
 * and the result, so it opens full size on click to make the crosshair
 * readable.
 */
export function LineupImage({ lineup }: LineupImageProps) {
  const src = getLineupImageSrc(lineup);
  const alt = `${lineup.title}: where to stand, where to aim, and where it lands`;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return <MissingImage src={src} />;
  }

  return (
    <Dialog>
      <DialogTrigger
        aria-label={`Open ${lineup.title} screenshot full size`}
        className="group/shot relative block aspect-video w-full cursor-zoom-in overflow-hidden rounded-xl bg-middle outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 55vw, 100vw"
          // Only rendered after a click, so there is nothing to defer.
          loading="eager"
          className="object-cover transition-transform duration-300 group-hover/shot:scale-[1.03]"
          onError={() => {
            console.warn(`[LineupImage] Missing screenshot: ${src}`);
            setFailedSrc(src);
          }}
        />
        <span
          aria-hidden
          className="glass-strong absolute right-tight bottom-tight grid size-8 place-items-center rounded-full opacity-0 transition-opacity group-hover/shot:opacity-100 group-focus-visible/shot:opacity-100"
        >
          <Maximize2Icon className="size-4" />
        </span>
      </DialogTrigger>

      <DialogContent className="max-w-[calc(100%-2rem)] gap-snug p-snug sm:max-w-[min(90vw,calc((100dvh-6rem)*16/9))]">
        <DialogTitle className="pr-block font-heading text-title font-semibold">
          {lineup.title}
        </DialogTitle>
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-middle">
          <Image
            src={src}
            alt={alt}
            fill
            sizes="90vw"
            className="object-contain"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function MissingImage({ src }: { src: string }) {
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-tight rounded-xl bg-middle p-base text-center text-body-sm text-subtle-foreground">
      <ImageOffIcon className="size-5" aria-hidden />
      <p>No screenshot yet</p>
      {process.env.NODE_ENV === "development" && (
        <p className="text-caption break-all">Add public{src}</p>
      )}
    </div>
  );
}

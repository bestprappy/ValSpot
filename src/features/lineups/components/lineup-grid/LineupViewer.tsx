"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import { ImageOffIcon, MapPinIcon, MoveUpRightIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { AbilityIcon } from "@/features/lineups/components/AbilityIcon";
import { SideBadge } from "@/features/lineups/components/SideBadge";
import {
  getAbilityName,
  getAgentIconSrc,
  getAgentName,
} from "@/features/lineups/lib/catalog-media";
import { getLineupImageSrc } from "@/features/lineups/lib/lineup-media";
import { getLineupSide, type Lineup } from "@/features/lineups/types";
import { cn } from "@/lib/utils";

interface LineupViewerProps {
  /** The lineups to page through, in grid order. */
  lineups: readonly Lineup[];
  /** The lineup to open on, or `null` when the viewer is closed. */
  openId: string | null;
  onClose: () => void;
  /** Close the viewer and open this lineup's card on the map. */
  onShowOnMap: (id: string) => void;
}

/**
 * Full-screen screenshots for the lineup grid. Arrows, swipes, the arrow
 * keys, and the filmstrip move between lineups in the same order as the
 * grid.
 */
export function LineupViewer({
  lineups,
  openId,
  onClose,
  onShowOnMap,
}: LineupViewerProps) {
  // The body stays mounted while the dialog animates closed, and restarts
  // on the clicked lineup each time the viewer opens.
  const [prevOpenId, setPrevOpenId] = useState(openId);
  const [startId, setStartId] = useState(openId);
  const [session, setSession] = useState(0);
  // "Show on map" scrolls up to the map; handing focus back to the tile
  // would scroll the page right back down to the grid.
  const keepScrollRef = useRef(false);
  // Focus starts on the carousel itself, so the arrow keys work at once.
  const carouselRef = useRef<HTMLDivElement>(null);
  if (openId !== prevOpenId) {
    setPrevOpenId(openId);
    if (openId) {
      setStartId(openId);
      setSession((count) => count + 1);
    }
  }

  return (
    <Dialog
      open={openId !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        initialFocus={carouselRef}
        finalFocus={() => {
          const keepScroll = keepScrollRef.current;
          keepScrollRef.current = false;
          return !keepScroll;
        }}
        className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none bg-base/95 p-0 text-foreground ring-0 supports-backdrop-filter:backdrop-blur-md sm:max-w-none"
      >
        {startId && (
          <ViewerBody
            key={session}
            carouselRef={carouselRef}
            lineups={lineups}
            startId={startId}
            onShowOnMap={(id) => {
              keepScrollRef.current = true;
              onShowOnMap(id);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface ViewerBodyProps {
  carouselRef: RefObject<HTMLDivElement | null>;
  lineups: readonly Lineup[];
  startId: string;
  onShowOnMap: (id: string) => void;
}

function ViewerBody({
  carouselRef,
  lineups,
  startId,
  onShowOnMap,
}: ViewerBodyProps) {
  const startIndex = Math.max(
    0,
    lineups.findIndex((lineup) => lineup.id === startId),
  );
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(startIndex);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const [reduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!api) return;
    const handleSelect = () => setSelected(api.selectedScrollSnap());
    api.on("select", handleSelect);
    return () => {
      api.off("select", handleSelect);
    };
  }, [api]);

  // Keep the current thumbnail in view as the slides move.
  useEffect(() => {
    thumbRefs.current[selected]?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [selected, reduceMotion]);

  const current = lineups[selected] ?? lineups[0];
  if (!current) return null;

  const markFailed = (src: string) => {
    console.warn(`[LineupViewer] Missing screenshot: ${src}`);
    setFailed((previous) => new Set(previous).add(src));
  };

  const position = (index: number) => String(index + 1).padStart(2, "0");

  return (
    <Carousel
      ref={carouselRef}
      tabIndex={-1}
      setApi={setApi}
      opts={{ startIndex, duration: reduceMotion ? 0 : 24 }}
      aria-label="Lineup screenshots"
      className="flex min-h-0 flex-1 flex-col outline-none"
    >
      <header
        data-agent={current.agent}
        className="flex flex-wrap items-center gap-x-base gap-y-tight border-b px-base py-snug sm:px-group"
      >
        <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-middle ring-2 ring-agent">
          <Image
            src={getAgentIconSrc(current.agent)}
            alt=""
            fill
            sizes="2.5rem"
            className="object-cover"
          />
        </span>
        {/* At least 16rem wide, so on phones the controls wrap below. */}
        <div className="flex min-w-0 flex-1 basis-64 flex-col gap-hairline">
          <div className="flex flex-wrap items-center gap-tight">
            <DialogTitle className="font-heading text-title leading-tight font-semibold">
              {current.title}
            </DialogTitle>
            <SideBadge side={getLineupSide(current.category)} />
          </div>
          <DialogDescription
            render={<ul />}
            className="flex flex-wrap gap-hairline"
          >
            <li>
              <Badge className="h-6 bg-agent/15 text-agent">
                {getAgentName(current.agent)}
              </Badge>
            </li>
            <li>
              <Badge
                variant="outline"
                className="h-6 border-agent/40 pl-1.5 text-agent"
              >
                <AbilityIcon
                  agent={current.agent}
                  ability={current.ability}
                  className="size-5"
                />
                {getAbilityName(current.agent, current.ability)}
              </Badge>
            </li>
            <li>
              <Badge className="h-6 bg-primary/15 text-primary-soft">
                <MoveUpRightIcon data-icon="inline-start" aria-hidden />
                {current.technique}
              </Badge>
            </li>
          </DialogDescription>
        </div>

        <div className="ml-auto flex items-center gap-tight">
          <p
            aria-live="polite"
            className="font-mono text-body-sm text-muted-foreground tabular-nums"
          >
            <span className="sr-only">Lineup </span>
            <span className="text-foreground">{position(selected)}</span>
            <span aria-hidden> / </span>
            <span className="sr-only"> of </span>
            {String(lineups.length).padStart(2, "0")}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onShowOnMap(current.id)}
          >
            <MapPinIcon data-icon="inline-start" aria-hidden />
            Show on map
          </Button>
          <DialogClose
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Close screenshots"
                aria-keyshortcuts="Escape"
              />
            }
          >
            <XIcon />
          </DialogClose>
        </div>
      </header>

      <div className="relative min-h-0 flex-1 py-base *:data-[slot=carousel-content]:h-full">
        <CarouselContent className="h-full">
          {lineups.map((lineup, index) => {
            const src = getLineupImageSrc(lineup);
            // Only the current slide and its neighbors load a screenshot.
            const near = Math.abs(index - selected) <= 1;
            return (
              <CarouselItem
                key={lineup.id}
                aria-label={`${position(index)} of ${lineups.length}: ${lineup.title}`}
                className="h-full px-base sm:px-section"
              >
                <div className="relative size-full">
                  {failed.has(src) ? (
                    <div className="flex size-full flex-col items-center justify-center gap-tight text-body-sm text-subtle-foreground">
                      <ImageOffIcon className="size-6" aria-hidden />
                      No screenshot yet
                    </div>
                  ) : (
                    near && (
                      <Image
                        src={src}
                        alt={`${lineup.title}: where to stand, where to aim, and where it lands`}
                        fill
                        sizes="100vw"
                        loading={index === selected ? "eager" : "lazy"}
                        className="object-contain"
                        onError={() => markFailed(src)}
                      />
                    )
                  )}
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <CarouselPrevious
          variant="secondary"
          size="icon-lg"
          className="left-tight bg-surface/80 shadow-overlay backdrop-blur-sm disabled:opacity-0 sm:left-base"
        />
        <CarouselNext
          variant="secondary"
          size="icon-lg"
          className="right-tight bg-surface/80 shadow-overlay backdrop-blur-sm disabled:opacity-0 sm:right-base"
        />
      </div>

      {current.instructions && (
        <p className="mx-auto max-w-prose px-base pb-snug text-center text-body-sm text-muted-foreground">
          {current.instructions}
        </p>
      )}

      {lineups.length > 1 && (
        <nav
          aria-label="All lineups"
          className="flex justify-center-safe gap-tight overflow-x-auto border-t px-base py-snug"
        >
          {lineups.map((lineup, index) => (
            <button
              key={lineup.id}
              ref={(node) => {
                thumbRefs.current[index] = node;
              }}
              type="button"
              data-agent={lineup.agent}
              aria-label={`${position(index)}: ${lineup.title}`}
              aria-current={index === selected || undefined}
              onClick={() => api?.scrollTo(index, reduceMotion)}
              className={cn(
                "relative aspect-video h-12 shrink-0 cursor-pointer overflow-hidden rounded-md bg-middle opacity-45 transition-opacity outline-none hover:opacity-90 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/60 motion-reduce:transition-none sm:h-14",
                index === selected && "opacity-100 ring-2 ring-agent",
              )}
            >
              <Image
                src={getLineupImageSrc(lineup)}
                alt=""
                fill
                sizes="6.5rem"
                className="object-cover"
              />
              <span
                aria-hidden
                className="absolute top-hairline left-hairline rounded-sm bg-base/75 px-1 font-mono text-caption leading-4 font-semibold"
              >
                {position(index)}
              </span>
            </button>
          ))}
        </nav>
      )}
    </Carousel>
  );
}

"use client";

import {
  createContext,
  useContext,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";

import { useConnectorGeometry } from "@/features/lineups/hooks/useConnectorGeometry";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Context                                                                   */
/* -------------------------------------------------------------------------- */

type AnchorRef = (element: HTMLElement | null) => void;

interface MapStageContextValue {
  stage: HTMLElement | null;
  origin: HTMLElement | null;
  target: HTMLElement | null;
  /** Attach to the active marker: the connector starts here. */
  originRef: AnchorRef;
  /** Attach to the open card: the connector ends here. */
  targetRef: AnchorRef;
}

const MapStageContext = createContext<MapStageContextValue | null>(null);

export function useMapStageContext(): MapStageContextValue {
  const context = useContext(MapStageContext);
  if (!context) {
    throw new Error(
      "useMapStageContext: MapStage parts (MapStageMinimap, MapStageAside, MapStageConnector, or a component using useMapStageContext) must be rendered inside <MapStage>.",
    );
  }
  return context;
}

/* -------------------------------------------------------------------------- */
/*  Root                                                                      */
/* -------------------------------------------------------------------------- */

interface MapStageProps {
  children: ReactNode;
  /**
   * Gives the aside most of the width (the map shrinks to fit), so the open
   * card's screenshot is readable without opening it full size.
   */
  focused?: boolean;
  className?: string;
}

/**
 * Minimap on the left, a detail slot on the right, and a connector drawn
 * between an anchor on the map and an anchor in the slot.
 *
 *   <MapStage>
 *     <MapStageMinimap src alt>{markers}</MapStageMinimap>
 *     <MapStageAside>{card}</MapStageAside>
 *     <MapStageConnector drawKey={id} />
 *   </MapStage>
 */
export function MapStage({ children, focused, className }: MapStageProps) {
  const [stage, setStage] = useState<HTMLElement | null>(null);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  const [target, setTarget] = useState<HTMLElement | null>(null);

  const value = useMemo<MapStageContextValue>(
    () => ({
      stage,
      origin,
      target,
      originRef: setOrigin,
      targetRef: setTarget,
    }),
    [stage, origin, target],
  );

  return (
    <MapStageContext.Provider value={value}>
      <div
        ref={setStage}
        data-focused={focused || undefined}
        className={cn(
          "map-stage group/stage relative flex flex-col items-center gap-group lg:h-full lg:flex-row",
          className,
        )}
      >
        {children}
      </div>
    </MapStageContext.Provider>
  );
}

/* -------------------------------------------------------------------------- */
/*  Parts                                                                     */
/* -------------------------------------------------------------------------- */

interface MapStageMinimapProps {
  src: string;
  alt: string;
  /** Drawn behind the minimap image, e.g. a color glow. */
  backdrop?: ReactNode;
  /** Markers, positioned in percent of the minimap. */
  children?: ReactNode;
}

/** Square minimap that fills the free space on desktop. */
export function MapStageMinimap({
  src,
  alt,
  backdrop,
  children,
}: MapStageMinimapProps) {
  useMapStageContext();

  return (
    // On desktop the wrapper is a size container, so the square can take the
    // largest size that fits both its width and height.
    <div className="map-stage-minimap flex w-full min-w-0 justify-center lg:[container-type:size] lg:h-full lg:flex-1 lg:items-center">
      <div className="relative aspect-square w-full lg:w-[min(100cqw,100cqh)]">
        {backdrop}
        <Image
          key={src}
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          loading="eager"
          className="object-contain drop-shadow-[0_18px_40px_var(--shadow-drop)] select-none motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in"
          draggable={false}
        />
        {children}
      </div>
    </div>
  );
}

interface MapStageAsideProps {
  children: ReactNode;
}

/**
 * Slot to the right of the map (below it on small screens). Narrow while it
 * holds a hint; widens to 55% of the stage when the stage is focused.
 */
export function MapStageAside({ children }: MapStageAsideProps) {
  useMapStageContext();

  return (
    <div className="map-stage-aside relative z-20 w-full max-w-md shrink-0 group-data-focused/stage:max-w-none motion-reduce:transition-none lg:w-80 lg:transition-[width] lg:duration-300 lg:ease-out lg:group-data-focused/stage:w-[55%] 2xl:w-96">
      {children}
    </div>
  );
}

interface MapStageConnectorProps {
  /** Change it to replay the draw-in (e.g. the active lineup id). */
  drawKey: string;
  /** Text color utility; the line and arrowhead use currentColor. */
  className?: string;
}

/** Dashed arrow from the origin anchor to the target anchor. */
export function MapStageConnector({
  drawKey,
  className,
}: MapStageConnectorProps) {
  const { stage, origin, target } = useMapStageContext();
  const geometry = useConnectorGeometry(stage, origin, target);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  if (!geometry) return null;

  const maskId = `${id}-reveal`;
  const arrowId = `${id}-arrow`;

  return (
    <svg
      aria-hidden
      width={geometry.width}
      height={geometry.height}
      className={cn(
        "map-stage-connector pointer-events-none absolute inset-0 z-10 hidden overflow-visible lg:block",
        className,
      )}
    >
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="10"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
        </marker>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={geometry.width}
          height={geometry.height}
        >
          <path
            key={drawKey}
            d={geometry.path}
            pathLength={1}
            fill="none"
            stroke="white"
            strokeWidth={20}
            className="[stroke-dasharray:1] motion-safe:animate-connector-draw"
          />
        </mask>
      </defs>
      <path
        d={geometry.path}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeDasharray="7 6"
        strokeLinecap="round"
        markerEnd={`url(#${arrowId})`}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

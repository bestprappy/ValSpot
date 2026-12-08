"use client";

import { memo, useState, type Ref } from "react";
import Image from "next/image";
import { ImageOffIcon } from "lucide-react";

import { AbilityIcon } from "@/features/lineups/components/AbilityIcon";
import {
  getAbilityName,
  getAgentIconSrc,
  getAgentName,
} from "@/features/lineups/lib/catalog-media";
import { getLineupImageSrc } from "@/features/lineups/lib/lineup-media";
import type { Lineup } from "@/features/lineups/types";
import { cn } from "@/lib/utils";

interface LineupTileProps {
  lineup: Lineup;
  /** 1-based position in the list, shown as "01", "02", ... */
  index: number;
  /** Its card is open on the map. */
  active: boolean;
  /** Show the agent's icon next to the title (when every agent is listed). */
  showAgent: boolean;
  onSelect: (id: string) => void;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A lineup in the grid under the map: numbered screenshot, title, and how
 * to throw it. Clicking it opens the screenshots full screen.
 */
export const LineupTile = memo(function LineupTile({
  lineup,
  index,
  active,
  showAgent,
  onSelect,
  ref,
}: LineupTileProps) {
  const src = getLineupImageSrc(lineup);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const agentName = getAgentName(lineup.agent);

  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="dialog"
      data-agent={lineup.agent}
      onClick={() => onSelect(lineup.id)}
      className={cn(
        "group/tile flex w-full cursor-pointer flex-col overflow-hidden rounded-xl border bg-surface text-left shadow-surface transition-colors outline-none hover:bg-raised focus-visible:ring-3 focus-visible:ring-ring/60",
        active && "border-transparent ring-2 ring-agent hover:bg-surface",
      )}
    >
      <span className="relative block aspect-video w-full overflow-hidden bg-middle">
        {failedSrc === src ? (
          <span className="flex size-full flex-col items-center justify-center gap-hairline text-caption text-subtle-foreground">
            <ImageOffIcon className="size-5" aria-hidden />
            No screenshot yet
          </span>
        ) : (
          <Image
            src={src}
            alt=""
            fill
            sizes="(min-width: 1536px) 22vw, (min-width: 1280px) 28vw, (min-width: 640px) 45vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover/tile:scale-[1.03] motion-reduce:transition-none"
            onError={() => {
              console.warn(`[LineupTile] Missing screenshot: ${src}`);
              setFailedSrc(src);
            }}
          />
        )}
        <span
          aria-hidden
          className={cn(
            "glass-strong absolute top-tight left-tight grid size-8 place-items-center rounded-full font-mono text-caption font-semibold",
            active && "ring-2 ring-agent",
          )}
        >
          {String(index).padStart(2, "0")}
        </span>
      </span>

      <span className="flex items-center gap-snug p-base">
        {showAgent && (
          <span className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-middle ring-2 ring-agent">
            <Image
              src={getAgentIconSrc(lineup.agent)}
              alt={agentName}
              fill
              sizes="2.25rem"
              className="object-cover"
            />
          </span>
        )}
        <span className="flex min-w-0 flex-col gap-hairline">
          <span className="truncate font-heading text-body font-semibold">
            {lineup.title}
          </span>
          <span className="flex min-w-0 items-center gap-hairline font-mono text-caption text-muted-foreground">
            <AbilityIcon
              agent={lineup.agent}
              ability={lineup.ability}
              className="size-4 text-agent"
            />
            <span className="truncate">
              {getAbilityName(lineup.agent, lineup.ability)} ·{" "}
              {lineup.technique}
            </span>
          </span>
        </span>
      </span>
    </button>
  );
});

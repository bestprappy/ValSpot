"use client";

import { memo } from "react";
import Image from "next/image";

import type { AgentSlug } from "@/features/lineups/catalog";
import { getAgentIconSrc } from "@/features/lineups/lib/catalog-media";
import { cn } from "@/lib/utils";

interface AgentOptionProps {
  slug: AgentSlug;
  name: string;
  /** Lineups this agent has on the current map and side. */
  lineupCount: number;
  selected: boolean;
  onToggle: (slug: AgentSlug) => void;
}

/**
 * Agent portrait button in the agent's signature color (count badge and
 * selected highlight). Agents without lineups here are dimmed and disabled,
 * except while selected (after a map or side switch), so the filter can
 * still be cleared.
 */
export const AgentOption = memo(function AgentOption({
  slug,
  name,
  lineupCount,
  selected,
  onToggle,
}: AgentOptionProps) {
  const isEmpty = lineupCount === 0;
  const disabled = isEmpty && !selected;

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      data-agent={slug}
      onClick={() => onToggle(slug)}
      className="group/agent flex w-full cursor-pointer flex-col items-center gap-hairline rounded-xl py-hairline text-caption text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 enabled:hover:bg-accent enabled:hover:text-foreground disabled:cursor-not-allowed disabled:text-subtle-foreground aria-pressed:bg-agent/15 aria-pressed:text-foreground"
    >
      <span className="relative">
        <Image
          src={getAgentIconSrc(slug)}
          alt=""
          width={48}
          height={48}
          className={cn(
            "size-12 rounded-lg bg-middle object-cover ring-1 ring-border transition-[opacity,filter] group-aria-pressed/agent:ring-2 group-aria-pressed/agent:ring-agent",
            disabled && "opacity-40 grayscale",
          )}
        />
        {!isEmpty && (
          <span
            aria-hidden
            className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-agent px-hairline text-caption font-semibold text-primary-foreground ring-2 ring-base"
          >
            {lineupCount}
          </span>
        )}
      </span>
      <span className="max-w-full truncate">{name}</span>
      <span className="sr-only">
        , {lineupCount} {lineupCount === 1 ? "lineup" : "lineups"}
      </span>
    </button>
  );
});

import type { AgentSlug } from "@/features/lineups/catalog";

interface AgentDotSwatchProps {
  slug: AgentSlug;
  name: string;
}

/** An agent's map dot (halo + dot), drawn the same way LineupMarker draws it. */
export function AgentDotSwatch({ slug, name }: AgentDotSwatchProps) {
  return (
    <div
      data-agent={slug}
      className="flex items-center gap-snug rounded-lg border bg-surface px-snug py-tight shadow-surface"
    >
      <span className="relative grid size-9 shrink-0 place-items-center">
        <span
          aria-hidden
          className="absolute inset-1 rounded-full bg-agent/25"
        />
        <span
          aria-hidden
          className="relative size-3.5 rounded-full bg-agent ring-2 ring-base"
        />
      </span>
      <span className="min-w-0 truncate text-body-sm font-medium text-agent">
        {name}
      </span>
    </div>
  );
}

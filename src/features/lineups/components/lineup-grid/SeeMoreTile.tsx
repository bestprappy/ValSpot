import { ArrowRightIcon } from "lucide-react";

interface SeeMoreTileProps {
  /** How many lineups are still hidden. */
  hiddenCount: number;
  onClick: () => void;
}

/** Last slot of a collapsed grid: reveals the rest of the lineups. */
export function SeeMoreTile({ hiddenCount, onClick }: SeeMoreTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Show ${hiddenCount} more ${hiddenCount === 1 ? "lineup" : "lineups"}`}
      className="group/more flex min-h-40 w-full cursor-pointer items-center justify-center gap-tight rounded-xl border border-dashed border-border font-heading text-body-sm font-semibold tracking-widest text-primary-soft uppercase transition-colors outline-none hover:border-primary/50 hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring/60"
    >
      See more · {hiddenCount}
      <ArrowRightIcon
        aria-hidden
        className="size-4 transition-transform group-hover/more:translate-x-hairline motion-reduce:transition-none"
      />
    </button>
  );
}

import { cn } from "@/lib/utils";
import type { SpacingToken } from "@/features/style-guide/data";

interface SpacingBarProps {
  token: SpacingToken;
}

/** One spacing token drawn to scale. */
export function SpacingBar({ token }: SpacingBarProps) {
  return (
    <div className="grid grid-cols-[6rem_4rem_1fr] items-center gap-base sm:grid-cols-[6rem_6rem_4rem_1fr]">
      <code className="font-mono text-body-sm text-foreground">
        {token.name}
      </code>
      <span className="hidden font-mono text-caption text-subtle-foreground sm:block">
        {token.value} · {token.px}px
      </span>
      <div className="flex h-6 items-center">
        <div
          className={cn("h-full rounded-sm bg-primary/80", token.widthClass)}
          aria-hidden
        />
      </div>
      <span className="text-body-sm text-muted-foreground">{token.usage}</span>
    </div>
  );
}

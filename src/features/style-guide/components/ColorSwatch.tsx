import { cn } from "@/lib/utils";
import type { ColorToken } from "@/features/style-guide/data";

interface ColorSwatchProps {
  token: ColorToken;
}

/** One color token: a swatch, its utility name, and what it is for. */
export function ColorSwatch({ token }: ColorSwatchProps) {
  return (
    <figure className="flex flex-col overflow-hidden rounded-lg border bg-surface shadow-surface">
      <div
        className={cn(
          "flex h-20 items-end border-b p-snug",
          token.swatchClass,
          token.foregroundClass,
        )}
      >
        {token.foregroundClass ? (
          <span className="font-heading text-body-sm font-semibold">Aa</span>
        ) : null}
      </div>
      <figcaption className="flex flex-col gap-hairline p-snug">
        <code className="font-mono text-body-sm text-foreground">
          {token.name}
        </code>
        <span className="text-caption text-muted-foreground">
          {token.usage}
        </span>
      </figcaption>
    </figure>
  );
}

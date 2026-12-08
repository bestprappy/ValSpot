import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { ElevationToken } from "@/features/style-guide/data";

interface ElevationStackProps {
  layers: ElevationToken[];
}

/**
 * Nests each tonal layer inside the previous one so the depth steps
 * (base -> middle -> surface -> raised) read the way they will in real UI.
 */
export function ElevationStack({ layers }: ElevationStackProps) {
  return layers.reduceRight<ReactNode>(
    (inner, layer) => (
      <div
        key={layer.name}
        className={cn(
          "flex flex-col gap-snug rounded-xl border p-group",
          layer.layerClass,
          layer.shadowClass,
        )}
      >
        <div className="flex items-baseline justify-between gap-base">
          <code className="font-mono text-body-sm text-foreground">
            bg-{layer.name}
          </code>
          <span className="text-caption text-muted-foreground">
            {layer.usage}
          </span>
        </div>
        {inner}
      </div>
    ),
    null,
  );
}

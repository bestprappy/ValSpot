import { CrosshairIcon, MapPinIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SideBadge } from "@/features/lineups/components/SideBadge";
import type { LineupPreview } from "@/features/style-guide/data";

interface LineupCardPreviewProps {
  lineup: LineupPreview;
}

/**
 * Prototype of the lineup card, used to test tokens on a realistic widget.
 * Promote it to src/features/lineups when the real data model exists.
 */
export function LineupCardPreview({ lineup }: LineupCardPreviewProps) {
  return (
    <Card className="group/lineup shadow-surface transition-[box-shadow,background-color] hover:bg-raised hover:shadow-raised">
      <div
        className="relative mx-base flex aspect-video items-center justify-center overflow-hidden rounded-md bg-middle"
        aria-hidden
      >
        <CrosshairIcon className="size-8 text-subtle-foreground transition-colors group-hover/lineup:text-primary-soft" />
        <span className="absolute bottom-tight left-tight font-mono text-caption text-subtle-foreground">
          screenshot
        </span>
      </div>
      <CardHeader>
        <CardTitle className="font-heading text-title font-semibold">
          {lineup.agent} · {lineup.ability}
        </CardTitle>
        <CardDescription className="flex items-center gap-hairline">
          <MapPinIcon className="size-3.5" aria-hidden />
          {lineup.map}, {lineup.site}
        </CardDescription>
      </CardHeader>
      <CardContent className="text-body-sm text-muted-foreground">
        {lineup.throwType}
      </CardContent>
      <CardFooter className="flex flex-wrap gap-tight">
        <SideBadge side={lineup.side} />
        <Badge variant="outline">{lineup.difficulty}</Badge>
      </CardFooter>
    </Card>
  );
}

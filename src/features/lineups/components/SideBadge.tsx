import { ShieldIcon, SwordIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { LineupSide } from "@/features/lineups/types";
import { cn } from "@/lib/utils";

interface SideBadgeProps {
  side: LineupSide;
  className?: string;
}

const sideStyles = {
  attack: {
    label: "Attack",
    Icon: SwordIcon,
    className: "bg-attack/15 text-attack",
  },
  defense: {
    label: "Defense",
    Icon: ShieldIcon,
    className: "bg-defense/15 text-defense",
  },
} as const;

/** Attack/defense marker. Uses an icon and label, not color alone. */
export function SideBadge({ side, className }: SideBadgeProps) {
  const { label, Icon, className: sideClassName } = sideStyles[side];

  return (
    <Badge className={cn(sideClassName, className)}>
      <Icon data-icon="inline-start" aria-hidden />
      {label}
    </Badge>
  );
}

"use client";

import { useAtom } from "jotai";
import { ShieldIcon, SwordIcon } from "lucide-react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SidebarSection } from "@/features/lineups/components/sidebar/SidebarSection";
import { sideAtom } from "@/features/lineups/state/lineup-atoms";
import type { LineupSide } from "@/features/lineups/types";

const sides = [
  {
    value: "attack",
    label: "Attack",
    Icon: SwordIcon,
    pressedClassName:
      "data-pressed:border-attack/50 data-pressed:bg-attack/15 data-pressed:text-attack",
  },
  {
    value: "defense",
    label: "Defense",
    Icon: ShieldIcon,
    pressedClassName:
      "data-pressed:border-defense/50 data-pressed:bg-defense/15 data-pressed:text-defense",
  },
] as const satisfies readonly {
  value: LineupSide;
  label: string;
  Icon: typeof SwordIcon;
  pressedClassName: string;
}[];

function isLineupSide(value: unknown): value is LineupSide {
  return value === "attack" || value === "defense";
}

/** Attack or defense. Setups are listed under defense. */
export function SideToggle() {
  const [side, setSide] = useAtom(sideAtom);

  return (
    <SidebarSection label="Side">
      <ToggleGroup
        aria-label="Side"
        variant="outline"
        value={[side]}
        onValueChange={([next]) => {
          if (isLineupSide(next)) setSide(next);
        }}
        className="grid w-full grid-cols-2"
      >
        {sides.map(({ value, label, Icon, pressedClassName }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className={`h-9 ${pressedClassName}`}
          >
            <Icon data-icon="inline-start" aria-hidden />
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </SidebarSection>
  );
}

"use client";

import { useAtom } from "jotai";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PLAYABLE_MAPS, type MapSlug } from "@/features/lineups/catalog";
import { SidebarSection } from "@/features/lineups/components/sidebar/SidebarSection";
import { getMapName } from "@/features/lineups/lib/catalog-media";
import { mapAtom } from "@/features/lineups/state/lineup-atoms";

const playableMaps: readonly string[] = PLAYABLE_MAPS;

/** Labels for the select, so the closed trigger shows "Haven", not "haven". */
const mapItems = PLAYABLE_MAPS.map((slug) => ({
  value: slug,
  label: getMapName(slug),
}));

function isPlayableMap(value: unknown): value is MapSlug {
  return typeof value === "string" && playableMaps.includes(value);
}

/** Dropdown of every map with a minimap. */
export function MapSwitcher() {
  const [map, setMap] = useAtom(mapAtom);

  return (
    <SidebarSection label="Map">
      <Select
        items={mapItems}
        value={map}
        onValueChange={(next) => {
          if (isPlayableMap(next)) setMap(next);
        }}
      >
        <SelectTrigger aria-label="Map" className="h-9 w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {mapItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </SidebarSection>
  );
}

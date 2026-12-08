import { AgentPicker } from "@/features/lineups/components/sidebar/AgentPicker";
import { CurrentMapBanner } from "@/features/lineups/components/sidebar/CurrentMapBanner";
import { MapSwitcher } from "@/features/lineups/components/sidebar/MapSwitcher";
import { SideToggle } from "@/features/lineups/components/sidebar/SideToggle";

/**
 * Current map, map switch, side switch, and agent filter. On desktop it
 * sticks below the header while the lineup grid scrolls.
 */
export function LineupSidebar() {
  return (
    <aside
      aria-label="Lineup filters"
      className="lineup-sidebar flex flex-col overflow-hidden rounded-xl border bg-surface shadow-surface lg:sticky lg:top-[calc(3.5rem+1px+1.5rem)] lg:h-[calc(100dvh-3.5rem-1px-3rem)]"
    >
      <CurrentMapBanner />
      <div className="flex min-h-0 flex-1 flex-col gap-group p-group">
        <MapSwitcher />
        <SideToggle />
        <AgentPicker className="flex-1" />
      </div>
    </aside>
  );
}

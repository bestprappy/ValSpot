import { AddLineupLink } from "@/components/layout/AddLineupLink";
import { SidebarBrand } from "@/components/layout/SidebarBrand";
import { AbilityPicker } from "@/features/lineups/components/sidebar/AbilityPicker";
import { AgentPicker } from "@/features/lineups/components/sidebar/AgentPicker";
import { MapPicker } from "@/features/lineups/components/sidebar/MapPicker";
import { SideToggle } from "@/features/lineups/components/sidebar/SideToggle";

/**
 * The site's only chrome: logo, the current map (which switches maps), side,
 * the role and agent filters, and (with an agent picked) their abilities. On desktop it sticks while the lineup
 * grid scrolls.
 */
export function LineupSidebar() {
  return (
    <aside
      aria-label="Lineup filters"
      className="lineup-sidebar flex flex-col overflow-hidden rounded-xl border bg-surface shadow-surface lg:sticky lg:top-group lg:h-[calc(100dvh-3rem)]"
    >
      <SidebarBrand>
        <AddLineupLink />
      </SidebarBrand>
      <MapPicker />
      <div className="flex min-h-0 flex-1 flex-col gap-group p-group">
        <SideToggle />
        <AgentPicker className="flex-1" />
        <AbilityPicker />
      </div>
    </aside>
  );
}

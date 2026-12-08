import { AmbientBackdrop } from "@/features/lineups/components/AmbientBackdrop";
import { LineupMap } from "@/features/lineups/components/LineupMap";
import { LineupSidebar } from "@/features/lineups/components/sidebar/LineupSidebar";

export default function HomePage() {
  return (
    <>
      <AmbientBackdrop />
      <div className="lineup-workspace grid w-full flex-1 gap-group px-base py-group lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
        <LineupSidebar />
        <LineupMap />
      </div>
    </>
  );
}

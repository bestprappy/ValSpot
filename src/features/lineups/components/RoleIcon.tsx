import type { AgentRole } from "@/features/lineups/catalog";
import { GlyphIcon } from "@/features/lineups/components/GlyphIcon";
import { getRoleIconSrc } from "@/features/lineups/lib/catalog-media";

interface RoleIconProps {
  role: AgentRole;
  className?: string;
}

/** A role emblem in the current text color. */
export function RoleIcon({ role, className }: RoleIconProps) {
  return <GlyphIcon src={getRoleIconSrc(role)} className={className} />;
}

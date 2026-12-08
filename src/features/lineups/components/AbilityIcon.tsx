import type { AgentSlug } from "@/features/lineups/catalog";
import { GlyphIcon } from "@/features/lineups/components/GlyphIcon";
import { getAbilityIconSrc } from "@/features/lineups/lib/catalog-media";

interface AbilityIconProps {
  agent: AgentSlug;
  ability: string;
  className?: string;
}

/** An ability glyph in the current text color (e.g. `text-agent`). */
export function AbilityIcon({ agent, ability, className }: AbilityIconProps) {
  return (
    <GlyphIcon src={getAbilityIconSrc(agent, ability)} className={className} />
  );
}

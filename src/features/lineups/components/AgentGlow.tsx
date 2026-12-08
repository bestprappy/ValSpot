import type { CSSProperties } from "react";

import type { AgentSlug } from "@/features/lineups/catalog";

/** Center (percent of the minimap) and diameter of each glow, by count. */
const LAYOUTS: Record<number, readonly CSSProperties[]> = {
  1: [{ left: "50%", top: "50%", width: "100%" }],
  2: [
    { left: "36%", top: "38%", width: "80%" },
    { left: "64%", top: "62%", width: "80%" },
  ],
  3: [
    { left: "33%", top: "36%", width: "72%" },
    { left: "67%", top: "40%", width: "72%" },
    { left: "50%", top: "66%", width: "72%" },
  ],
};

interface AgentGlowProps {
  /** Up to three agents; empty shows the brand grey. */
  agents: readonly AgentSlug[];
}

/**
 * A soft wash of agent color behind the minimap (Phoenix orange, Jett light
 * blue, ...), so the grey map doesn't sit flat on the black page. Remounts
 * and fades in whenever the agents change.
 */
export function AgentGlow({ agents }: AgentGlowProps) {
  const blobs: readonly (AgentSlug | undefined)[] =
    agents.length > 0 ? agents : [undefined];
  const layout = LAYOUTS[blobs.length] ?? LAYOUTS[1];

  return (
    <div
      key={blobs.join(",")}
      aria-hidden
      className="pointer-events-none absolute inset-0 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in"
    >
      {blobs.map((agent, index) => (
        <div
          key={agent ?? "brand"}
          data-agent={agent}
          style={layout[index]}
          className="absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full agent-glow"
        />
      ))}
    </div>
  );
}

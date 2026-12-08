import type { ReactNode } from "react";
import Image from "next/image";

import type { AgentSlug } from "@/features/lineups/catalog";
import {
  getAgentFullSrc,
  getAgentName,
} from "@/features/lineups/lib/catalog-media";

interface AgentShowcaseProps {
  /** The agent to stand in the slot; `undefined` shows only the children. */
  agent: AgentSlug | undefined;
  /** The hint under the figure. Its card overlaps the figure's faded legs. */
  children: ReactNode;
}

/**
 * The agent's full-body render in the empty card slot, standing on the hint
 * below it, with their name outlined up the edge and a floor glow in their
 * color. Remounts per agent, so a new agent slides in once.
 */
export function AgentShowcase({ agent, children }: AgentShowcaseProps) {
  if (!agent) return children;

  return (
    <div data-agent={agent} className="flex flex-col">
      {/* Decorative: the hint's title already names the agent and count. */}
      <div
        key={agent}
        aria-hidden
        className="relative aspect-[2048/1860] w-full overflow-hidden lg:aspect-auto lg:h-[min(56dvh,32rem)]"
      >
        <div className="absolute inset-0 agent-floor" />
        <span className="absolute top-0 right-0 font-heading text-hero agent-name-outline font-bold uppercase select-none [writing-mode:vertical-rl] motion-safe:animate-in motion-safe:delay-150 motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in">
          {getAgentName(agent)}
        </span>
        <Image
          src={getAgentFullSrc(agent)}
          alt=""
          fill
          sizes="(min-width: 1024px) 40rem, 90vw"
          draggable={false}
          className="agent-figure-fade object-contain object-bottom select-none motion-safe:animate-in motion-safe:duration-700 motion-safe:ease-out motion-safe:fade-in motion-safe:slide-in-from-right-6 lg:object-cover"
        />
      </div>
      <div className="relative -mt-section">{children}</div>
    </div>
  );
}

"use client";

import type { CSSProperties } from "react";
import { useAtomValue } from "jotai";

import type { AgentSlug } from "@/features/lineups/catalog";
import { glowAgentsAtom } from "@/features/lineups/state/lineup-atoms";

/**
 * Where each wash sits (percent of the viewport) and how far it drifts.
 * They hug the edges so the middle of the page, where the map is, stays dark.
 */
const WASHES: readonly CSSProperties[] = [
  {
    left: "32%",
    top: "-4%",
    width: "58vmax",
    "--drift-x": "7vmax",
    "--drift-y": "5vmax",
    "--drift-duration": "38s",
  } as CSSProperties,
  {
    left: "94%",
    top: "22%",
    width: "52vmax",
    "--drift-x": "-6vmax",
    "--drift-y": "9vmax",
    "--drift-duration": "46s",
  } as CSSProperties,
  {
    left: "74%",
    top: "104%",
    width: "64vmax",
    "--drift-x": "8vmax",
    "--drift-y": "-7vmax",
    "--drift-duration": "54s",
  } as CSSProperties,
];

/**
 * A slow, low-contrast page backdrop: a faint dot grid plus three soft washes
 * of the agents on screen that drift around the edges. Each wash keeps its
 * element when the agents change, so the color cross-fades instead of
 * popping. Motion stops under prefers-reduced-motion.
 */
export function AmbientBackdrop() {
  const agents = useAtomValue(glowAgentsAtom);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {WASHES.map((style, index) => {
        // Spread 1–3 agents over the three washes; none falls back to the brand grey.
        const agent: AgentSlug | undefined =
          agents.length > 0 ? agents[index % agents.length] : undefined;
        return (
          <div
            key={index}
            data-agent={agent}
            style={style}
            className="absolute aspect-square ambient-wash rounded-full"
          />
        );
      })}
      <div className="absolute inset-0 ambient-grid" />
    </div>
  );
}

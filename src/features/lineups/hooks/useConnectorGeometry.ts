"use client";

import { useEffect, useState } from "react";

export interface ConnectorGeometry {
  /** SVG path data in the stage's coordinate space. */
  path: string;
  width: number;
  height: number;
}

/** Space between the arrow tip and the card edge, in px. */
const TARGET_GAP = 10;
/** Keeps the arrow off the card's rounded corners, in px. */
const TARGET_INSET = 28;
/** Below this horizontal distance the layout is stacked; draw nothing. */
const MIN_SPAN = 48;

function measure(
  stage: HTMLElement,
  origin: HTMLElement,
  target: HTMLElement,
): ConnectorGeometry | null {
  const stageRect = stage.getBoundingClientRect();
  const originRect = origin.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();

  const startX = originRect.left + originRect.width / 2 - stageRect.left;
  const startY = originRect.top + originRect.height / 2 - stageRect.top;
  const endX = targetRect.left - stageRect.left - TARGET_GAP;

  if (endX - startX < MIN_SPAN) return null;

  // Meet the card at the dot's height when possible, so short hops stay flat.
  const minY = targetRect.top - stageRect.top + TARGET_INSET;
  const maxY = targetRect.bottom - stageRect.top - TARGET_INSET;
  const endY = Math.min(Math.max(startY, minY), Math.max(minY, maxY));

  const span = endX - startX;
  const path = [
    `M ${startX} ${startY}`,
    `C ${startX + span * 0.5} ${startY},`,
    `${endX - span * 0.35} ${endY},`,
    `${endX} ${endY}`,
  ].join(" ");

  return { path, width: stageRect.width, height: stageRect.height };
}

/**
 * Measures a curve from the centre of `origin` to the left edge of `target`,
 * relative to `stage`. Re-measures when any of them resizes or the window
 * changes size. Returns `null` while an element is missing or when the
 * target is not to the right of the origin (stacked mobile layout).
 */
export function useConnectorGeometry(
  stage: HTMLElement | null,
  origin: HTMLElement | null,
  target: HTMLElement | null,
): ConnectorGeometry | null {
  const [geometry, setGeometry] = useState<ConnectorGeometry | null>(null);

  useEffect(() => {
    if (!stage || !origin || !target) return;

    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setGeometry(measure(stage, origin, target));
      });
    };

    schedule();
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    observer.observe(target);
    // The origin moves when the map around it resizes, not when it does.
    observer.observe(origin.parentElement ?? origin);
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [stage, origin, target]);

  return stage && origin && target ? geometry : null;
}

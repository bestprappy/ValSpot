import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

interface GlyphIconProps {
  /** A single-color image (PNG or SVG); only its shape is used. */
  src: string;
  className?: string;
}

/**
 * Paints an icon file in the current text color by using it as a mask, so
 * white or red source art follows the theme and tokens like `text-agent`
 * or `text-primary-soft`. Decorative; put a text label next to it.
 */
export function GlyphIcon({ src, className }: GlyphIconProps) {
  const mask = `url("${src}")`;
  const style: CSSProperties = { maskImage: mask, WebkitMaskImage: mask };

  return (
    <span
      aria-hidden
      style={style}
      className={cn(
        "inline-block size-4 shrink-0 bg-current mask-contain mask-center mask-no-repeat",
        className,
      )}
    />
  );
}

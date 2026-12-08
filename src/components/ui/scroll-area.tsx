"use client";

import * as React from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { cn } from "@/lib/utils";

interface ScrollAreaProps extends ScrollAreaPrimitive.Root.Props {
  /** Classes for the scrolling viewport, e.g. `scroll-fade-y`. */
  viewportClassName?: string;
}

function ScrollArea({
  className,
  viewportClassName,
  children,
  ...props
}: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className={cn(
          "size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1",
          viewportClassName,
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

/**
 * A slim rail that floats over the content. The thumb is faint at rest,
 * firms up while the area is hovered or scrolling, and turns brighter when
 * the rail itself is hovered or dragged.
 */
function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "group/scrollbar z-10 flex touch-none p-0.5 select-none",
        "data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:px-hairline",
        "data-vertical:h-full data-vertical:w-2.5 data-vertical:py-hairline",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className={cn(
          "relative flex-1 rounded-full bg-foreground/12 transition-colors duration-200",
          "group-data-hovering/scrollbar:bg-foreground/25 group-data-scrolling/scrollbar:bg-foreground/25",
          "group-hover/scrollbar:bg-primary-soft/70 active:bg-primary-soft",
          // A wider invisible hit area so the slim thumb is easy to grab.
          "before:absolute before:-inset-1 before:content-['']",
        )}
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };

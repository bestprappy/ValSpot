"use client";

import Link from "next/link";
import { PlusIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Opens the /add page. Adding lineups writes files, so the link only exists
 * under `npm run dev`.
 */
export function AddLineupLink() {
  if (process.env.NODE_ENV !== "development") return null;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href="/add"
            aria-label="Add a lineup"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          />
        }
      >
        <PlusIcon aria-hidden />
      </TooltipTrigger>
      <TooltipContent>Add a lineup</TooltipContent>
    </Tooltip>
  );
}

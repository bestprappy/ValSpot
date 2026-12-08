import type { ReactNode } from "react";

import { SiteLogo } from "@/components/layout/SiteLogo";
import { cn } from "@/lib/utils";

interface SidebarBrandProps {
  /** Icon buttons shown to the right of the logo. */
  children?: ReactNode;
  className?: string;
}

/** Logo and icon buttons at the top of a page's sidebar. There is no top bar. */
export function SidebarBrand({ children, className }: SidebarBrandProps) {
  return (
    <div
      className={cn(
        "flex h-14 shrink-0 items-center justify-between gap-tight pr-snug pl-group",
        className,
      )}
    >
      <SiteLogo />
      {children && (
        <div className="flex items-center gap-hairline">{children}</div>
      )}
    </div>
  );
}

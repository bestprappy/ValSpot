import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SidebarSectionProps {
  label: string;
  /** Optional control shown at the end of the label row, e.g. a reset button. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A labelled group of controls in the lineup sidebar. */
export function SidebarSection({
  label,
  action,
  children,
  className,
}: SidebarSectionProps) {
  const labelId = useId();

  return (
    <section
      aria-labelledby={labelId}
      className={cn("flex flex-col gap-tight", className)}
    >
      <div className="flex min-h-6 items-center justify-between gap-tight">
        <h2
          id={labelId}
          className="font-sans text-body-sm font-semibold text-muted-foreground"
        >
          {label}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

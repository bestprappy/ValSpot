import Link from "next/link";
import { PlusIcon } from "lucide-react";

import { SiteLogo } from "@/components/layout/SiteLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { buttonVariants } from "@/components/ui/button";

/** Top bar shared by every page. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="flex h-14 w-full items-center justify-between px-base">
        <SiteLogo />
        <div className="flex items-center gap-tight">
          {/* Adding lineups writes files, so it only exists in local dev. */}
          {process.env.NODE_ENV === "development" && (
            <Link
              href="/add"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <PlusIcon data-icon="inline-start" aria-hidden />
              Add lineup
            </Link>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

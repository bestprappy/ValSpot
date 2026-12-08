import Link from "next/link";

import { siteConfig } from "@/config/site";

/** ValSpot wordmark: a map-pin crosshair plus the site name. Links home. */
export function SiteLogo() {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} home`}
      className="inline-flex items-center gap-tight rounded-md font-heading text-title font-semibold tracking-tight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-6 text-primary-soft"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        aria-hidden
      >
        <circle cx="12" cy="12" r="7" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
      </svg>
      <span>
        Val<span className="text-primary-soft">Spot</span>
      </span>
    </Link>
  );
}

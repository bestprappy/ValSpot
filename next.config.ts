import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

/**
 * `STATIC_EXPORT=true` builds a static site into out/ for GitHub Pages (see
 * .github/workflows/deploy-pages.yml). It needs `NEXT_PUBLIC_BASE_PATH`
 * when the site is served under a sub-path such as /ValSpot.
 */
const staticExport = process.env.STATIC_EXPORT === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function nextConfig(phase: string): NextConfig {
  const dev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    // `*.dev.tsx` / `*.dev.ts` routes (/add and /api/lineups) write into the
    // repo, so they only exist under `next dev` and never ship in a build.
    pageExtensions: dev ? ["dev.tsx", "dev.ts", "tsx", "ts"] : ["tsx", "ts"],
    ...(staticExport
      ? {
          output: "export",
          basePath,
          // Emits /style/index.html, which static hosts serve at /style/.
          trailingSlash: true,
          // There is no server to resize images; they ship as they are.
          images: { unoptimized: true },
        }
      : {
          // Not supported with `output: "export"` yet.
          cacheComponents: true,
          partialPrefetching: true,
        }),
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };
}

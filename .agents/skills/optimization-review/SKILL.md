---
name: optimization-review
description: "Review ValSpot code for performance and efficiency issues across the Next.js + TypeScript app (rendering, data fetching, images/media, bundle size), then provide prioritized, low-risk optimization recommendations."
---

# Optimization Review Skill

## Use When

Use this skill when the user asks for performance review, optimization, bottleneck detection, scaling risk analysis, or render/query efficiency improvements.

## Review Objectives

1. Identify the biggest performance bottlenecks first.
2. Prioritize low-risk, high-impact improvements.
3. Preserve existing behavior unless explicitly asked to change it.
4. Keep recommendations measurable and testable.

## ValSpot Optimization Rules To Enforce

1. Client state and data flow expectations (see `.claude/rule/code-style.md`):
   - Jotai for UI state (selected agent, map, side, ability filters).
   - TanStack Query for API/server-state caching and invalidation.
2. Next.js App Router boundaries:
   - Keep server/client boundaries correct.
   - Avoid unnecessary client components; static agent/map/lineup content should render on the server where possible.
3. Media is the main cost driver: lineup screenshots, clips, agent portraits, and map images must be sized, compressed, and lazy-loaded appropriately.
4. Do not trade away accessibility or the design-token system for speed.

## Review Workflow

1. Map hotspots from changed code paths (page rendering, filtering/search, data fetching, media loading).
2. Estimate impact and frequency (hot path vs rare path).
3. Identify root causes (not just symptoms).
4. Propose minimal changes with expected impact, complexity, and risk.
5. Add verification guidance (Lighthouse, Web Vitals, React Profiler, bundle analyzer, regression checks).

## Client Optimization Checklist

1. Rendering:
   - Unnecessary re-renders from unstable props/callbacks or over-broad Jotai atoms.
   - Missing memoization for expensive derived values (e.g. filtering a large lineup list on every keystroke).
2. State:
   - Over-broad global state or duplicated state.
   - Misuse of client state for server state.
   - Filter state that should live in the URL (shareable, cacheable) instead of memory.
3. Data Fetching:
   - Missing TanStack Query caching/invalidation strategy.
   - Duplicate requests and unbounded refetching.
   - Fetching all lineups when only one agent/map combination is needed.
4. App Router:
   - Incorrect client/server split causing extra JS payload.
   - Missed opportunities for static generation (`generateStaticParams`) for agent and map pages.
5. Media:
   - Images not using `next/image` or missing `sizes`, causing oversized downloads.
   - Video clips autoplaying or preloading off-screen; missing `poster`, `preload="none"`, or lazy mounting.
   - Uncompressed or wrong-format assets (prefer AVIF/WebP for stills, compressed MP4/WebM for clips).
   - Layout shift from media without fixed dimensions or aspect ratio.
6. Bundle/UI:
   - Large client bundles, missing code-splitting/lazy loading.
   - Long lineup grids rendered without pagination or virtualization.

## Server / Data Optimization Checklist

Apply only to the backend pieces that actually exist in the repo (API routes, server actions, database, CMS). Do not invent infrastructure.

1. Data Layer:
   - N+1 query risks, over-fetching, missing pagination.
   - Missing indexes for common filters (agent, map, site, side, ability).
2. Request Handling:
   - Blocking or repeated expensive work on hot paths.
   - Missing caching (`fetch` cache, `revalidate`, CDN headers) for content that rarely changes.
3. External Calls:
   - Missing timeouts and retry strategy for third-party APIs (e.g. game asset APIs).

## Required Output Format

1. Bottleneck summary (top issues first).
2. Findings by severity and impact: Critical, High, Medium, Low.
3. For each finding provide:
   - Title
   - File and line reference
   - Root cause
   - Performance impact (latency/payload/resource cost)
   - Minimal optimization recommendation
   - Risk level and rollback note
   - Verification method (profile/benchmark/test)
4. Prioritized optimization plan (quick wins first).
5. Residual risks and measurement gaps.

## If No Findings

1. Explicitly state no significant optimization issues found.
2. Provide monitoring recommendations for future regressions.

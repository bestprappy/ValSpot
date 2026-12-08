<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# ValSpot

ValSpot is a personal collection of my Valorant lineups for every agent on every map. Each lineup shows where to stand, where to aim, and how to throw (smokes, mollies, recon darts, flashes, and more) for attack and defense.

The site is a fan project and is not affiliated with Riot Games.

## Tech stack

- **Next.js 16** (App Router, Turbopack, `cacheComponents` on) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** with design tokens in `src/app/globals.css`
- **shadcn/ui** (`base-nova` style, built on **Base UI**, not Radix) + `lucide-react` icons
- **Jotai** for UI state, **TanStack Query** for server state. Dark theme only (`class="dark"` on `<html>`, tokens on `:root`; there is no light mode)
- ESLint + Prettier (with `prettier-plugin-tailwindcss`)

This version of Next.js may differ from your training data. Check `node_modules/next/dist/docs/` before using an API you are unsure about.

## Commands

```bash
npm run dev           # start the dev server (http://localhost:3000)
npm run build         # production build
npm run start         # serve the production build
# GitHub Pages: .github/workflows/deploy-pages.yml builds with STATIC_EXPORT=true on push to main
npm run lint          # ESLint
npm run typecheck     # generate route types, then tsc --noEmit
npm run format        # Prettier (write)
npm run format:check  # Prettier (check only)
npm run lineup:new -- haven phoenix defense c-cubby-1  # create a lineup folder + data entry
```

Run `npm run lint`, `npm run typecheck`, and `npm run build` before calling work done.

## Project structure

Intermediate structure (see `.agents/rule/code-style.md`):

```
src/
  app/                 routes, layouts, error.tsx, not-found.tsx, icon.svg, globals.css
    style/             TEMPORARY style sandbox route (/style)
  components/
    ui/                shadcn primitives (generated, edit sparingly)
    layout/            SidebarBrand, SiteLogo, AddLineupLink (no top bar)
    providers/         AppProviders (TanStack Query, Jotai, tooltips)
  config/site.ts       site name, tagline, description
  features/            feature-local UI, hooks, state, data.ts
    lineups/           home page: map stage, sidebar filters, Jotai atoms, catalog.ts (slugs), data.ts (mock lineups)
    style-guide/       TEMPORARY components + token catalog for /style
  lib/                 utils.ts (cn), query-client.ts
public/lineups/        lineup screenshots: <map>/<agent>/<attack|defense|setup>/<lineup>.png
public/maps/valorant-maps-minimap/   <map>-minimap.png
public/maps/valorant-maps-splash/    <map>-splash.png (add the map to PLAYABLE_MAPS)
public/agents/         <agent>-icon.png
public/valorant-agents-full/  <agent>-full.png (full-body render, shown by <AgentShowcase>)
public/role/           <role>-icon.svg (single color, drawn with <RoleIcon>)
public/valorant-abilities-icon/  <agent>-<ability>.png (drawn with <AbilityIcon>)
scripts/new-lineup.ts  scaffolds a lineup folder (npm run lineup:new)
```

## Conventions

- **Rules:** follow `.agents/rule/code-style.md` (architecture, components, state, errors), `.agents/rule/styling-guide.md` (tokens, color, type, spacing), and `.agents/rule/git-commit.md` (commits and branches).
- **Design tokens only.** Never use Tailwind's default palette (`bg-zinc-900`, `text-red-500`, ...). Use the tokens from `globals.css`:
  - Layers: `bg-base` → `bg-middle` → `bg-surface` → `bg-raised` (lighter = higher). The base is pure black; the other neutrals (layers, text, borders) are cool greys (`#212529` ... `#f8f9fa`), never purple-tinted.
  - Text tiers: `text-foreground`, `text-muted-foreground`, `text-subtle-foreground`
  - Brand: neutral, no hue. `primary` (`#e9ecef`, dark text) is the fill for key actions; `primary-soft` (`#f8f9fa`) is for accent text, icons, links and selected states. Color comes only from agents and attack/defense; don't add a brand hue.
  - Sides / semantic: `attack`, `defense`, `success`, `warning`, `info`, `destructive`
  - Agent colors: each agent has a signature color for their map dot (Phoenix orange, Jett light blue, Viper green, ...). Put `data-agent="<slug>"` on an element and use `bg-agent` / `text-agent` / `ring-agent` inside it. Values live in the "Agent colors" block of `globals.css`; add a rule there whenever an agent is added to `AGENTS` in `catalog.ts`. The `agent-glow` utility paints a soft radial wash of `--agent`; `<AgentGlow>` uses it behind the minimap.
  - Spacing: `hairline` 4px, `tight` 8px, `snug` 12px, `base` 16px, `group` 24px, `block` 32px, `section` 48px, `page` 64px (e.g. `gap-tight`, `p-base`, `py-section`)
  - Type: `text-caption`, `text-body-sm`, `text-body`, `text-lead`, `text-title`, `text-heading`, `text-display`, `text-hero`
  - Elevation: `shadow-surface`, `shadow-raised`, `shadow-overlay`
  - Fonts: `font-heading` (Chakra Petch), `font-sans` (Barlow), `font-mono` (Geist Mono)
- **`cn` must come from `@/lib/utils`.** It is configured to know the custom tokens. `npx shadcn add` writes `import { cn } from "cn"` into new components; change it to `@/lib/utils`, or class merging will drop classes (e.g. `text-body-sm` removes `text-muted-foreground`). When you add a token to `globals.css`, add it to `src/lib/utils.ts` too.
- **Never use `text-base`.** `base` is a color token here (the page background), so `text-base` paints text black instead of setting 16px. Use `text-body`. `npx shadcn add` often writes `text-base`; replace it.
- **Base UI, not Radix:** compose with the `render` prop (`<TooltipTrigger render={<Button />}>`), not `asChild`. `Select` takes an `items` prop so `SelectValue` shows labels.
- **Next 16 specifics:** `error.tsx` receives `retry` (not `reset`). `LayoutProps` / `PageProps` are global types generated by `next typegen`.
- Mock data goes in a typed `data.ts` next to the feature.
- **Lineups** are one combined screenshot each at `public/lineups/<map>/<agent>/<attack|defense|setup>/<lineup-slug>.png`, plus an entry in `src/features/lineups/lineups.json` (validated on load by `lib/lineup-schema.ts`). Add them with the dev-only `/add` page (`npm run dev`, then the + button next to the logo in the sidebar); it saves the screenshot to the right folder and appends the entry. Click a saved dot on its map to edit the lineup (moving the screenshot if the map, agent, side, or title changes) or delete it with its screenshot. `/add` and `/api/lineups` (POST, PATCH, DELETE) are `page.dev.tsx` / `route.dev.ts`: `next.config.ts` only picks up `*.dev.*` routes under `next dev`, so they never ship in a build. `npm run lineup:new -- <map> <agent> <category> <slug>` creates the folder and prints the entry. `ability` is a slug from `AGENT_ABILITIES` in `catalog.ts` (e.g. `"hot-hands"`); its icon is `public/valorant-abilities-icon/<agent>-<ability>.png` (white glyphs, drawn with `<AbilityIcon>` as a mask so `text-agent` tints them). Build URLs with `getLineupImageSrc()`, never by hand. Any other file from `public/` (maps, agent icons) goes through `withBasePath()` from `@/lib/base-path`, because GitHub Pages serves the site under `/<repo>` and `next/image` does not add it. See `docs/lineup-images.md`.
- Keep `.agents/` and `.claude/` copies of rules and skills in sync.

## Style sandbox (temporary)

`/style` shows every token and core component. It is not indexed. It is only reachable by URL. To remove it, delete `src/app/style/` and `src/features/style-guide/`. `SideBadge` already lives in `src/features/lineups/`; `LineupCardPreview` can go with the sandbox.

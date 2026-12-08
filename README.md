# ValSpot

ValSpot is my personal collection of Valorant lineups for every agent on every map.

Pick an agent and a map to see my lineups: where to stand, where to aim, and when to throw. It covers smokes, mollies, recon darts, flashes, and more, for both attack and defense.

## Features (planned)

- **All agents**: lineups for every agent's utility
- **All maps**: guides for the full map pool
- **Filter and search**: by agent, map, site, side (attack/defense), and ability
- **Step-by-step guides**: stand position, aim point, and throw type, with screenshots or clips

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/) with OKLCH design tokens
- [shadcn/ui](https://ui.shadcn.com/) on [Base UI](https://base-ui.com/)
- [Jotai](https://jotai.org/) for UI state, [TanStack Query](https://tanstack.com/query) for server state
- [next-themes](https://github.com/pacocoursey/next-themes) for light/dark mode

## Getting Started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The temporary style sandbox is at [/style](http://localhost:3000/style).

## Scripts

| Command                | What it does                           |
| ---------------------- | -------------------------------------- |
| `npm run dev`          | Start the dev server                   |
| `npm run build`        | Production build                       |
| `npm run start`        | Serve the production build             |
| `npm run lint`         | Run ESLint                             |
| `npm run typecheck`    | Generate route types and run `tsc`     |
| `npm run format`       | Format with Prettier                   |
| `npm run format:check` | Check formatting without writing files |

## Deploy (GitHub Pages)

The site deploys as static files to GitHub Pages. `.github/workflows/deploy-pages.yml` builds it with `STATIC_EXPORT=true` on every push to `main` and publishes `out/`.

One-time setup: in the repo settings, set **Pages > Source** to **GitHub Actions**.

The live site is read-only. The `/add` page and `/api/lineups` are `*.dev.tsx` / `*.dev.ts` routes that exist only under `npm run dev`, so they never ship in a build. To add lineups, run the site locally, add them on `/add`, then commit and push to `main`.

## Disclaimer

ValSpot is a fan-made project and is not affiliated with or endorsed by Riot Games. Valorant and all related assets are trademarks of Riot Games, Inc.

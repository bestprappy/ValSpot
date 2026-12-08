/**
 * Where the site is served from. Empty locally and on a root domain; set
 * at build time for GitHub Pages, where the site lives under the repo name
 * (e.g. "/ValSpot"). Next adds it to links and its own assets, but not to
 * `next/image` sources or other files from public/, so wrap those.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** `/agents/sova-icon.png` -> `/ValSpot/agents/sova-icon.png` on Pages. */
export function withBasePath(path: string): string {
  return `${BASE_PATH}${path}`;
}

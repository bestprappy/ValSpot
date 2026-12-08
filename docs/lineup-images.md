# Lineup images

Lineup screenshots ship with the site as static files in `public/lineups/`. Only the site owner adds them, so there is no upload flow: add the file, add the entry, commit, deploy.

## Folder hierarchy

```
public/lineups/
  <map>/                    haven, abyss, ...
    <agent>/                phoenix, sova, killjoy, ...
      attack/               thrown while attacking (entry, post-plant)
      defense/              thrown while defending (retake, stall)
      setup/                utility placed before the round (Killjoy, Cypher, Vyse)
        <lineup-slug>.png   one screenshot per lineup, e.g. c-cubby-1.png
```

Each lineup is one combined screenshot that shows where to stand, where to aim, and where the utility lands. The site shows it on the lineup card and opens it full size on click.

Example: `public/lineups/haven/phoenix/defense/c-cubby-1.png` is served at `/lineups/haven/phoenix/defense/c-cubby-1.png`.

## Adding a lineup

1. Run the script. It checks the map, agent, and category against `src/features/lineups/catalog.ts`, creates the folder, and prints the entry to paste:

   ```bash
   npm run lineup:new -- haven phoenix defense c-cubby-1
   ```

2. Save the screenshot as the file name it prints.
3. Paste the printed entry into `LINEUPS` in `src/features/lineups/data.ts` and fill in the title, ability (a slug from `AGENT_ABILITIES` in `catalog.ts`, e.g. "hot-hands"), technique (e.g. "Jump throw"), and position.
4. Commit and deploy.

`position` is where to stand, in percent of the minimap: `{ x: 0, y: 0 }` is the top-left corner and `{ x: 100, y: 100 }` the bottom-right.

## Several lineups from one spot

Lineups thrown from the same place should share the exact same `position`. On the home map, lineups with the same agent and position merge into one dot with a count. The dot's card has chips to switch between those lineups.

On `/add`, placing a spot within 2% of a saved one shows **Use the same spot**, which copies that exact position. When the spot already matches a saved one, the sidebar lists the lineups there. The rule lives in `src/features/lineups/lib/lineup-spots.ts`.

## Editing or deleting a lineup

On the dev-only `/add` page, click a saved dot on the map. The form loads that lineup (the first one, if the spot has several; the others are listed under Spot):

- **Save changes** rewrites its entry in `lineups.json`. Changing the map, agent, side, or title moves the screenshot to its new path. Dropping a new screenshot replaces the old one.
- **Delete** removes the entry and its screenshot, after a confirmation.
- **Cancel** goes back to adding a new lineup.

Renaming changes the slug, so the rule below about permanent slugs still applies.

## Rules

- **Names:** lowercase kebab-case everywhere (`c-cubby-1`, not `C Cubby 1`). Agent and map folders use the slugs from `catalog.ts` (`phoenix`, `kay-o`). URLs are case-sensitive on the server even when your disk is not.
- **Slugs are permanent.** Renaming a file breaks every link to it. Add new maps or agents to `catalog.ts` first.
- **Format:** `.png`, 16:9 (1920×1080). GitHub Pages has no image server, so visitors download the original file as it is. Keep files small (a compressed `.webp` or `.jpg` works too).
- **In code:** never write the path by hand. Use `getLineupImageSrc()` from `src/features/lineups/lib/lineup-media.ts`. It adds the GitHub Pages base path (`/ValSpot`).
- A map folder can hold a `.gitkeep` so the tree exists before it has images. Delete it once the map has a real lineup.

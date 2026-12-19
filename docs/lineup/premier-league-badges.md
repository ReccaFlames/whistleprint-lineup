# Whistleprint · Premier League badges

**2026/27 · 20 clubs · React, TypeScript and Vite**

The pack contains unofficial fan drawings for the [20 clubs in the 2026/27 Premier League](https://www.premierleague.com/en/news/4365156). The approved Arsenal v2 drawing is included unchanged under its permanent filename. [View the full set](Whistleprint-PL-2026-27.png).

The files follow the Whistleprint lineup design handoff and Vite's default public folder. Check the current repository for an existing badge catalogue and player model before connecting them. These instructions assume npm and the app served at the root of `lineup.whistleprint.dev`.

## 1. Add the files

In your local `whistleprint-lineup` working copy, open a terminal in the folder containing `package.json`. On macOS or Linux, run these commands if the ZIP is in Downloads.

```bash
unzip -n "$HOME/Downloads/Whistleprint-PL-2026-27.zip"
git status --short --untracked-files=all -- public/badges docs/lineup
```

The archive starts with `public/` and `docs/`. The `-n` option skips any existing files. If you already have files at those paths, extract the ZIP to a temporary folder and compare them. Merge existing club records by ID, keeping any IDs used in saved drafts. If your browser already extracted the ZIP, copy its `public/badges` and `docs/lineup` contents into the matching folders, keeping unrelated files.

| Location in the repository | Contents |
| --- | --- |
| `public/badges/clubs/` | 20 transparent, self-contained SVGs |
| `public/badges/clubs.json` | Searchable club catalogue with names, aliases and relative paths |
| `docs/lineup/` | This guide and the preview sheet, kept outside the production asset directory |

Run `npm run dev` with the project's usual dependencies installed. At the local address Vite prints, open `/badges/clubs.json` and `/badges/clubs/arsenal.svg`. The first should show JSON, the second the crooked cannon with googly eyes. If you see the app's HTML, check the extraction location and any custom `publicDir` setting.

**This step makes the files available.** The player editor still needs to read the catalogue, display the selection and include the badge in exports.

## 2. Give Copilot this planning prompt

> Inspect the current repository, including any existing project instructions, the lineup design docs if present, docs/lineup/premier-league-badges.md and public/badges/clubs.json. Trace the existing club picker, player assignment, pitch rendering, local draft and PNG export paths. Identify which parts exist and which are missing. Plan the smallest change that connects this pack. List the exact files you would change, how you will preserve existing player data and flags, and how you will test it. Treat the 20 fan badges as the club options in place of the old fictional example. Preserve any existing IDs that saved lineups depend on. Stop after the plan. Do not edit files or install anything.

Once you have reviewed the plan, use this implementation prompt.

> Implement the agreed badge integration using the conventions already in this repository. Follow sections 3–5 of docs/lineup/premier-league-badges.md. Use the local JSON catalogue as the only list of these clubs. Reuse the current selection, storage, rendering and export logic where possible. Keep the approved drawings unchanged. Keep one optional badge per player and preserve flags, None, manual name entry, player swaps and draft recovery. Avoid new dependencies, backend calls and unrelated changes. Run the existing tests, type checks and production build where available. Report changed files, results and any checks that still need manual verification. Do not commit, push or deploy.

## 3. Connect the picker and draft

Load `badges/clubs.json` once and reuse the result. The JSON root is an object. Read its `clubs` array. The top-level `schemaVersion` is 1, `competition` is Premier League and `season` is 2026/27.

An example entry from the array is shown below.

```json
{
  "id": "arsenal",
  "name": "Arsenal",
  "aliases": ["Arsenal FC", "AFC", "Gunners"],
  "src": "badges/clubs/arsenal.svg"
}
```

- **URL resolution.** Prefix the catalogue path and each `club.src` with `import.meta.env.BASE_URL`. On the proposed subdomain that gives `/badges/clubs/arsenal.svg`. Each path is relative to the app root. Adding `public/` or resolving it relative to the JSON file would give the wrong URL.
- **Search.** Match `name`, `id` and `aliases` case-insensitively. Ignore extra spaces and punctuation. Display the full club name beside a 36–40 px badge. Keep the choice usable with a keyboard and a touchscreen.
- **Selection.** Keep one optional badge per player. Use the existing draft format if one exists. For a new format, an example reference is `{"kind":"club","id":"arsenal"}`. Keep the SVG contents and URLs out of local storage. The badge follows its player on a move or swap. Selecting a flag or None replaces the club without clearing the name.
- **Pitch.** Resolve the ID through the catalogue. Draw a square SVG image at about 24 px on desktop, preserving its aspect ratio. Keep the name legible and include the club name in the accessible player label. The tiny drawing's lettering is decorative.
- **Missing data.** Keep manual entry and flags usable if the catalogue fails. If an ID or image is missing, show the player's name alone and preserve the stored reference so a later retry can recover it.

The IDs are local, stable identifiers. Match them explicitly if you connect the Football API later. Keep the season out of filenames and saved IDs. When a club leaves the league, retain its SVG and lookup entry for old drafts and filter the active picker separately.

## 4. Include badges in a PNG

An SVG displayed as an image can lose nested external images during export. For the planned SVG-to-canvas workflow, make the export copy self-contained.

1. Collect the unique badge URLs used by the current XI. Fetch those local files and check each response is an SVG. Convert each Blob to a data URL with `FileReader.readAsDataURL`.
2. In a copy of the clean lineup SVG, set the relevant image links to those data URLs. Reuse a single result for repeated clubs. Keep the live editor and saved draft unchanged.
3. Wait for the fonts and the composed image to finish loading. Draw the final artwork to the planned 1080 × 1350 canvas and download the PNG. Omit a failed image while keeping the player name. If the current exporter draws straight to canvas, it can draw each decoded local image directly instead.

## 5. Verify the change and serve it

| Check | Expected result |
| --- | --- |
| Open Club and search for `Spurs`, `Gunners`, `Man Utd` and `Seagulls` | The results include Tottenham Hotspur, Arsenal, Manchester United and Brighton & Hove Albion respectively. |
| Search for Coventry, Hull and Ipswich | All three promoted sides appear. There are 20 clubs in this pack. |
| Put Arsenal on two players and a flag on a third, then swap two players and reload | Names, numbers and badge assignments remain paired. |
| Change Club to Flag and then None | Each choice replaces the previous badge and preserves the player name. |
| Download a PNG with Arsenal, Sunderland and Tottenham | All three appear at the correct positions on the dark labels, including the repeated Arsenal badge if selected twice. |
| Simulate a missing image | Editing and export still work. No broken image icon appears. |

Run the standard Vite production check from the project root.

```bash
npm run build
npm run preview
```

Repeat the asset and download checks on the preview URL. The preview uses a different origin from the dev server, so create a new test lineup there. Deploy the contents of `dist/` through the existing static server, including `dist/badges/`. Keep the catalogue and its SVGs together. The pack requires no extra container, database, external image host or live Football API request.

### References

- [Premier League season membership](https://www.premierleague.com/en/news/4365156)
- [Vite public directory](https://vite.dev/guide/assets.html#the-public-directory) and [public base path](https://vite.dev/guide/build.html#public-base-path)
- [Vite static deployment](https://vite.dev/guide/static-deploy.html)
- [MDN on SVG image restrictions](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image#restrictions) and [data URL conversion](https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL)

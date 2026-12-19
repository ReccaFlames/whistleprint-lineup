# Whistleprint · Professional / Uniwersum

**One lineup, two drawing styles.** Let someone build their XI, move a winger, then switch to Uniwersum and download the same players on a page from a child's exercise book. Switching back restores the professional look without resetting any work.

## 1. Put the pack in the local repository

The archive supplies graphics, a font, reference screens and instructions. It contains no application implementation. Use the existing React, TypeScript and Vite project. The references follow the previous Whistleprint design handoff. Inspect the current checkout for the actual components, paths and data model.

From the folder with `package.json`, with the downloaded ZIP in Downloads, run the following on macOS or Linux.

```bash
unzip -n "$HOME/Downloads/Whistleprint-Uniwersum.zip"
git status --short --untracked-files=all -- public/styles/uniwersum docs/lineup/uniwersum
```

If your browser already extracted the archive, merge its `public/` and `docs/` folders into the corresponding folders in the repository. The command above skips existing files. Compare any same-named files before replacing them.

- `public/styles/uniwersum/` contains the runtime art. All file paths in the [art guide](art-direction.md) start here.
- `docs/lineup/uniwersum/` contains the design handoff. Keep the large artboards and previews out of the web bundle.
- Existing Whistleprint brand files, flags and the recently added club catalogue stay in their current locations. There is no second copy of the club catalogue in the pack.

With the project's dependencies installed, start `npm run dev`. At the root of the local site, open `/styles/uniwersum/pitch.svg` and `/styles/uniwersum/shirts/keeper.svg`. The first shows the empty crayon pitch. The second shows the goalkeeper with raised gloves. The style selector appears only after integration.

## 2. Paste this into Copilot first

> Read the repository instructions, any current lineup docs, docs/lineup/uniwersum/copilot-uniwersum.md, art-direction.md and acceptance.md in that folder. Compare the Professional and Uniwersum desktop reference PNGs and look at the mobile, compact, details and export images. Inspect the actual code for the draft, player identity, selection, movement, badges, theme settings and PNG export. Plan a Professional / Uniwersum style selector for the existing lineup builder. The old design remains the Professional default. The new design applies to the whole editor and download. Both use the same lineup, positions and club and flag data. Identify the smallest set of files to change, explain how to avoid remounting the editor, and show how you will preserve existing drafts and exports. Call out differences between the checkout and the mockups. Propose testable steps. Stop after the plan. Do not edit files, install anything, commit, push or deploy.

Attach the images directly if your Copilot client cannot view repository images. Review the plan before sending the next prompt.

## 3. Implement in reviewable steps

Use the following prompt once for each step, replacing **N** with 1, 2 or 3.

> Implement only step N from docs/lineup/uniwersum/copilot-uniwersum.md using the plan we agreed. Follow the art guide, preserve unrelated work and keep the original Professional visuals and interactions. Reuse existing components, storage, field geometry, badge IDs and export pipeline. The graphics are in public/styles/uniwersum. Never ship a screenshot as UI or use a reference artboard as an app asset. Do not add a backend, external asset fetches or new dependencies. Inspect package.json for the actual checks, run the relevant checks in acceptance.md and report the changed files, results and any checks still needed. Stop for review without committing, pushing or deploying.

### Step 1 — Selector and saved preference

- Add one labelled radio group, **Lineup style**, with the visible choices **Professional** and **Uniwersum**. Bind both controls to a single value, `professional` or `uniwersum`. Use a labelled fieldset with native radio inputs, a visible check and a focus indicator. Keep the radios available to keyboards and screen readers. Tab enters or leaves the group. Arrow keys change selection. Keep the two options in the same order in both styles.
- Prefer the current app's preference store. If none exists, use a small separate local preference named `whistleprint.lineup.style.v1` holding the raw lowercase value. A first visit, invalid value or failed read uses Professional. Keep the chosen style in memory if a write fails. A new lineup keeps the device preference. Do not reset or migrate the saved XI just to add this preference.
- Set one style attribute on the stable editor shell. Include sheets, menus and dialogs rendered outside that shell. Avoid keying the app, pitch or inputs by style. Preserve an unfinished edit, focus, active player, undo state, title, badge choices, numbers, positions and the formation's adjusted status.
- Professional retains the existing light and dark treatments. Uniwersum deliberately uses a light notebook page even when the OS prefers dark. Keep user high-contrast settings usable. Edit only the selector and style wiring in this step. Switch the page surface to the paper pattern as a visible check.

### Step 2 — Editor, pitch and controls

- Apply the [visual specification](art-direction.md) to the page, header, form fields, segmented choices, picker, dialogs, player sheet, statuses and pitch. Use the original Whistleprint logo, compact mark and favicon. Keep all existing editor actions, including any features added since the original design.
- Keep a single list of eleven slots, a single drag model and one set of player controls. Branch only where artwork and styling differ. The existing relative slot coordinates are the source of truth. Switching styles must never regenerate a formation or move a player to avoid a larger drawing.
- Use the existing badge resolver for all clubs and flags in both styles. If the repository still contains instructions about fictional clubs, the current badge catalogue takes precedence for this feature. Missing artwork should leave the player editable.
- Use the local font and assets. For the host-root layout a sample public URL is `/styles/uniwersum/shirts/wink.svg`. If the app already supports subpaths, use its existing base-path helper consistently. Do not include `public` in runtime URLs.
- At review time, check the exact same edited lineup in both styles at desktop and phone widths. For this intermediate step, identify export work still pending before release.

### Step 3 — Download the selected style

- Pass the selected style into the existing clean render path. Capture the lineup and the style together when **Download PNG** is pressed. Preserve the existing Professional export. The reference download is 1080 × 1350 with the same pitch scale, player coordinates and badge selections as the editor.
- Draw the notebook page, title, any applicable formation label, field, optional snail, assigned players, badges, handwritten names, numbers and original footer branding. Omit empty slots, focus rings, editor hints, orange selected shirts, selection rays, highlighted labels and the style controls. A selected player returns to their own normal expression in the download. Omit the formation text and its highlight when positions are adjusted, following the original design.
- Reuse the same label measurements as the clean preview at export size. Load the local 700-weight Caveat face before measuring. If rendering SVG into an image, put the font bytes and all nested images inside the export copy or draw the text directly on canvas with the loaded font. Page CSS alone cannot be relied on inside an isolated image. Preserve the embedded JPEG in `pitch.svg`. Reuse resolved images when the same club appears twice. If the current pipeline already uses canvas directly, draw decoded local images in the same layer order.
- A failed optional doodle or badge can be skipped. For missing core assets, show a clear retry action and keep the draft. Never silently export the wrong style. Keep manual names as text, including characters such as `&`, apostrophes and angle brackets.
- Run the [release checks](acceptance.md) and compare the actual PNG with the reference before shipping.

## Visual references

| Open | What to compare |
| --- | --- |
| [Professional desktop](references/professional-desktop.png) | Existing visual style plus the new switch |
| [Uniwersum desktop](references/uniwersum-desktop.png) | Same players and selection on graph paper |
| [Phone and bottom sheet](references/uniwersum-mobile.png) | Two states of the same 390 px screen |
| [Compact phone](references/uniwersum-compact.png) | 320 px first visit after choosing Uniwersum |
| [Players, picker and confirmation](references/uniwersum-details.png) | Marker states, long names, search, dialog and decorative drawings |
| [Clean PNG](references/uniwersum-export.png) | Completed XI after filling the vacant right-back slot |

Each reference also has an [editable SVG artboard](artboards/). The PNGs are the visual baseline if a vector editor substitutes a font. The examples illustrate manual player entries. There is no roster import.

## Technical references

- [Vite public directory](https://vite.dev/guide/assets.html#the-public-directory)
- [W3C radio group keyboard pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)
- [Font loading](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/load) and [SVG image restrictions](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image#restrictions)

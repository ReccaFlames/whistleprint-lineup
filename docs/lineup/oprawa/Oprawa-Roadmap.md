# Add Oprawa to Whistleprint Lineup

**Goal** — Let someone open a saved XI, choose **Oprawa**, move a player and download a clean 1080 × 1350 poster. Switching back must restore the same players, positions, badges and lineup name. The third style uses a fixed red ULTRAS stand for every club.

**First review** — Ask Copilot for Phase 0 only. Review its map of the local checkout before authorising implementation. A working style switch with an incorrect PNG is incomplete.

## Bring the handoff into the project

Run once from the root of `ReccaFlames/whistleprint-lineup` on macOS or Linux. Skip this step if this file is already under `docs/lineup/oprawa/`.

```bash
tar -xkf "$HOME/Downloads/Whistleprint-Oprawa-Copilot.tar.gz"
git status --short --untracked-files=all -- .github/skills docs/lineup/oprawa
```

The archive adds three project skills and a template under `.github/skills/`, plus the roadmap, assets, fonts and visual references under `docs/lineup/oprawa/`. It leaves `src/`, `public/` and `.github/copilot-instructions.md` untouched. The `-k` option preserves existing files. If tar reports a collision, compare the affected paths before continuing. The reference links below resolve in the extracted folder. Include the project skills in the same version-controlled workflow as the docs so other contributors can use them.

| Start here | Use it for |
| --- | --- |
| [Design brief](design.md) | Layout, assets, measurements and overlay rules |
| [Acceptance checks](acceptance.md) | Fixed test lineup, movement examples, export checks and release decision |
| [Desktop](references/Oprawa-Desktop.png) · [Mobile](references/Oprawa-Mobile.png) | Editor layout and selection states |
| [Finished poster](references/Oprawa-Ultras.png) · [Style reference](references/Design-Reference.png) | Clean download, colours and typography |

## First Copilot prompt

Use a local Copilot agent session in the project. In VS Code, type `/` and select the skill if it appears. In a client without slash commands, ask Copilot to read the matching `.github/skills/<name>/SKILL.md` and follow the same request.

```text
/plan-lineup-style Read docs/lineup/oprawa/Oprawa-Roadmap.md and complete Phase 0 only. Inspect the checkout and the approved references. Show the real files and symbols, the smallest changes, the coordinate mapping and a test for accidental shirt replacement during PNG export. Flag differences from the roadmap. Return a plan in chat and stop. No edits or installs.
```

## What the repository already does

Read-only review of [main at 5f1785a](https://github.com/ReccaFlames/whistleprint-lineup/tree/5f1785ad4403ee30381c367807e0f1d3f3df270c). Confirm names and behaviour against your checkout.

| Location | Relevant finding |
| --- | --- |
| `src/App.tsx` | Two explicit radio options, `handleStyleChange`, a stable shell with `data-style`, a title field, mobile sheet and download handler. |
| `src/App.css` · `src/index.css` | Two-column selector, 342 px desktop cap, compact rules around 360 px, brand colours, local fonts and theme overrides. |
| `src/lineup/stylePreference.ts` | `LineupStyle` and `isLineupStyle` accept two IDs. The preference is separate from the XI. |
| `src/lineup/styleAssets.ts` | The URL helper assumes `styles/uniwersum/`. Preserve its base URL handling and the existing expression selection. |
| `src/lineup/Pitch.tsx` | The root SVG uses 400 × 500 units. Pointer percentages currently cover the whole SVG. Markers use `x * 4` and `y * 5`. |
| `src/lineup/pngExport.ts` | `preparePitchClone` resets positions and can replace the first non-badge image with a shirt. `createExportSvg` adds an inset frame, title and footer. Both require explicit handling. |
| `src/lineup/model.ts` · `src/lineup/storage.ts` | Shared validation also runs when restoring a draft. Changing its coordinate system risks rejecting valid saved lineups. |
| `src/lineup/PlayerEditor.tsx` · `src/lineup/badges.ts` | Existing assigned-player badge controls and swap behaviour must survive the visual change. |

## Phase 0 · Read the checkout and establish a baseline

- [ ] Read the repository instructions, `package.json`, existing lineup docs, [design brief](design.md) and [checks](acceptance.md). Record the revision and any local changes.
- [ ] Trace style switching, one drag and one download end to end. Find two-choice assumptions, including CSS, the dark wordmark, storage guards, fallback branches and filename generation.
- [ ] Identify a baseline comparison for Professional and Uniwersum. If the app is already running locally, use a throwaway browser profile. Otherwise list captures for the first implementation session.
- [ ] Map each phase to concrete files, tests and open decisions. Report differences from the reviewed revision. Stop with a plan.

**Review point** — Copilot can explain why a player at 50%, 50% belongs at (540, 802) on this poster and how a selected pennant could accidentally become a shirt.

## Phase 1 · Make the current two styles extensible

- [ ] Capture the baseline before editing. Derive selector choices and ID validation from the same small typed list or existing equivalent. Keep visual differences explicit where the pitch and export choose artwork. Avoid a new plugin system.
- [ ] Retain `whistleprint.lineup.style.v1` and `whistleprint.lineup.v1`. Use Professional for absent or invalid preferences. A failed preference write should leave the current session usable.
- [ ] Parameterise only the asset path that assumes Uniwersum. Keep the existing paths, expression choices, draft parser and old exports intact.
- [ ] Let the selector size itself for a third choice. Keep the two current styles available while the new renderer is under construction.

**Review point** — Compare the two original styles before and after the change. Verify the same XI, undo, dark mode and both downloaded images. A fourth style should be able to reuse this route.

## Phase 2 · Prepare the local art and pitch geometry

- [ ] Add the Oprawa presentation definition and a pure mapping helper in the existing lineup area. Keep it out of the public selector until its export is ready. Exercise it with fixtures or a local preview.
- [ ] Use the [asset table](design.md) to move the chosen runtime files into `public/styles/oprawa/` following the current project convention. Preserve the font notices. Keep reference PNGs in docs. Load large artwork only when needed.
- [ ] Map the existing percentage positions into the playable rectangle (42, 354)–(1038, 1250). Convert pointer positions back through the same mapping. Leave preset coordinates, model validation and saved values intact.
- [ ] Check the numeric examples in [acceptance.md](acceptance.md). Confirm that the stand and footer never become valid drop targets.

**Review point** — The reference field renders once. Forward and inverse coordinates round-trip at two sizes. No new runtime service or remote font request is required.

## Phase 3 · Render and edit the same XI

- [ ] Add a distinct Oprawa drawing branch inside the existing pitch and share the original focus, selection, drag, keyboard and swap handlers. Use the existing player IDs and slots.
- [ ] Apply the dark page, responsive selector, formation row, red and gold pennants, badges, name strips and selection cues. Use the same editor on desktop and phone. Show only ULTRAS on the stand.
- [ ] Hide the lineup-name field only in Oprawa. Keep its saved value. Maintain badge search, number entry, swap, reset, undo, confirmation and error states even where the mockups omit them.
- [ ] Test all formations, especially the five across in 3-5-2 and the tight vertical gap in 3-4-2-1. Fit the artwork to the available space. Do not shift saved positions to make the mockup match.

**Review point** — Use a local test entry or the unmerged working branch to compare the desktop and phone views. Keep unfinished export behaviour out of a release.

## Phase 4 · Finish export and expose the third option

- [ ] Capture the lineup, style and render state at download time. In `preparePitchClone` remove editor-only layers, restore the normal plate, keep the correct pennant and reapply the shared anchor. Prevent the existing generic shirt replacement from touching Oprawa.
- [ ] Compose Oprawa across the full 1080 × 1350 frame. Skip the old inset, title and fallback “My XI”. Add the dark-background wordmark and conditional formation once. Use a neutral filename such as `whistleprint-oprawa.png`.
- [ ] Load and embed local fonts and images before rasterising. Preserve optional badge failure handling. A missing essential asset should offer retry while preserving the XI.
- [ ] Expose **Professional · Uniwersum · Oprawa** in that order. Accept and persist `oprawa`. Avoid remounting the form or clearing an edit during a style switch.

**Review point** — Open the real downloaded files from a partial and complete XI. No shirts, title, plus signs, selection brackets, placeholders or extra frame appear in Oprawa. Other styles retain their original framing.

## Phase 5 · Review the change

- [ ] Run the [acceptance matrix](acceptance.md) against the production preview. At the reviewed revision, `npm run lint` and `npm run build` exist and no `test` script is declared. Recheck locally.
- [ ] Collect the results, screenshots and actual downloads. List failed and unverified cases separately. Review the diff for changes outside the feature.
- [ ] Keep release and deployment separate. If the new style needs to be withdrawn, remove it from available choices and preference recognition together. Let the existing fallback recover while leaving saved lineups intact.

**Review point** — The original styles pass, the new editor matches its download and there is evidence for each critical check.

## Continue one phase at a time

Replace `N` with 1 through 4. Review the diff and evidence after each response.

```text
/add-lineup-style Implement only Phase N of docs/lineup/oprawa/Oprawa-Roadmap.md using our reviewed plan. Follow design.md and run the relevant acceptance.md checks. Preserve unrelated work. Report the changed files, results and any unverified behaviour. Stop for review without committing, pushing or deploying.
```

Use a fresh chat for the final review.

```text
/review-lineup-style Review the Oprawa change against docs/lineup/oprawa/Oprawa-Roadmap.md, design.md and acceptance.md. Perform Phase 5. Inspect the real PNG downloads if possible. Report findings with paths, reproduction steps and evidence. Mark anything you cannot run as unverified. Do not edit files or deploy.
```

## Use the same skills for the fourth style

Keep the three folders under `.github/skills/` in version control. Give the next style its own folder under `docs/lineup/` and fill the [brief template](../../../.github/skills/plan-lineup-style/references/style-brief.md). Keep theme-specific measurements, artwork and decisions in that folder. Each new brief can reuse this sequence.

```text
/plan-lineup-style Plan a fourth style called Retro from docs/lineup/retro/brief.md. Compare the brief with the existing styles. Identify what to reuse and what to change. Return a staged plan and stop before coding.
```

Retro is an example for later. The current scope ends with Oprawa.

[GitHub project skills](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills) · [Using skills in VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills)

# Technical design

## Boundaries

Use the React and TypeScript starter created with Vite and npm. The app serves a single page. Keep ordinary form controls in HTML and the pitch in a reusable SVG view. React state is sufficient for the POC. Keep the saved data separate from temporary interface state.

| Area | Responsibility |
| --- | --- |
| Lineup model | Apply edits, swaps, moves, resets and formation changes. Keep this logic independent of the browser and React. |
| Pitch | Draw the current layout. Map pointer coordinates into the pitch. Show focus, selection and vacancy cues only in the editor. |
| Controls | Provide the same fields and actions in the desktop panel and mobile sheet. |
| Storage | Validate, load and save one versioned draft. Surface failures to the editor. |
| Export | Render a clean snapshot of the same lineup, compose its title and footer, then offer a PNG download. |

These are responsibilities. Introduce files as each milestone needs them. Keep the project as one package.

## Draft and slot identity

Store one draft under the existing `whistleprint.lineup.v1` key. The payload version identifies its schema: version 2 adds an optional player badge, while the loader continues to accept version 1 drafts. A slot has a stable key, its current relative position and an optional player assignment. A player has an independent identity, display name, optional number and one optional badge reference. A badge reference is a category and catalogue ID. Keep binary images outside the draft.

Derive the current role and starting coordinates from the preset. Keep selection, focus, pointer coordinates, open menus and one-step undo outside the saved draft. A player can appear in at most one slot. Two players can have identical names.

Validate a restored draft before displaying it. Reject non-finite coordinates, unknown preset IDs and duplicate assignments. If the stored data is damaged or from an unsupported version, explain that the previous draft could not be opened. Avoid overwriting it simply by mounting a blank editor. A missing badge can fall back to a plain label.

## Formation map

Each cell gives a football role followed by the proposed centre of the shirt-and-label group in **percent of pitch width and height**, measured from the top left. Persist relative positions, independent of screen pixels. Each row represents the same slot across all six presets. Slot keys have no connection to shirt numbers.

| Stable slot | 4-3-3 | 4-4-2 | 4-2-3-1 | 3-5-2 | 3-4-2-1 | 3-4-3 |
| --- | --- | --- | --- | --- | --- | --- |
| Keeper | GK (50, 88) | GK (50, 88) | GK (50, 88) | GK (50, 88) | GK (50, 88) | GK (50, 88) |
| Left back | LB (14, 67) | LB (14, 67) | LB (14, 67) | LCB (25, 67) | LCB (25, 67) | LCB (25, 67) |
| Left centre back | LCB (38, 67) | LCB (38, 67) | LCB (38, 67) | CB (50, 67) | CB (50, 67) | CB (50, 67) |
| Right centre back | RCB (62, 67) | RCB (62, 67) | RCB (62, 67) | RCB (75, 67) | RCB (75, 67) | RCB (75, 67) |
| Right back | RB (86, 67) | RB (86, 67) | RB (86, 67) | LWB (12, 42) | LWB (14, 42) | LWB (14, 42) |
| Midfield A | LCM (18, 42) | LCM (38, 42) | LDM (34, 48) | LCM (31, 42) | LCM (38, 42) | LCM (38, 42) |
| Midfield B | CM (50, 42) | RCM (62, 42) | RDM (66, 48) | CM (50, 42) | RCM (62, 42) | RCM (62, 42) |
| Support | RCM (82, 42) | RS (65, 17) | CAM (50, 29) | RCM (69, 42) | RWB (86, 42) | RWB (86, 42) |
| Left wide | LW (18, 17) | LM (14, 42) | LAM (18, 29) | RWB (88, 42) | LAM (34, 29) | LW (18, 17) |
| Forward | ST (50, 17) | LS (35, 17) | ST (50, 11) | LS (38, 17) | ST (50, 11) | ST (50, 17) |
| Right wide | RW (82, 17) | RM (86, 42) | RAM (82, 29) | RS (62, 17) | RAM (66, 29) | RW (82, 17) |

When switching formation, reuse the assignment for every stable slot. For example, Rossi at RCM in the reference 4-3-3 becomes RS in 4-4-2 and CAM in 4-2-3-1. Undo restores the previous formation and all manually adjusted positions. Use the preset's row order for keyboard traversal even after a drag.

### Movement checks

Convert pointer positions through the SVG's actual drawing bounds. Include the label, badge and shirt when checking edges and collisions. A direct drop on the target marker swaps occupants and leaves both slot coordinates unchanged. A free move changes only the source coordinates. Keep the starting state for cancellation. Use the same position constraints for keyboard moves.

## Catalogue and PNG

Follow the [asset guide](brand-guide.md). Keep the site CSS and the complete design boards as reference material. Use only the necessary assets in the application. The local Inter file, original SVG logo and generated grass texture are available in the handoff. Keep the logo as geometry in the exported artwork. Wait for the correct Inter weights and ensure font data is available inside the exported SVG. The download always uses the light logo treatment.

Use locally packaged SVG flags from [flag-icons](https://flagicons.lipis.dev/), retaining its MIT licence notice. Include England, Wales and Scotland as distinct football choices. Start club search with clearly labelled fictional samples. When publishable artwork is available, a small local catalogue can match the slug, name and aliases from [Whistleprint teams](https://football.whistleprint.dev/docs#/Competitions/list_teams). The editor never needs a live lookup.

Use one layout and one set of text-fitting rules for the screen and export. Clone the pitch SVG, remove vacancies and interaction states, restore the normal shirt colours and use the persisted positions. Inline its computed styles and local image assets, and wait for Inter before rasterizing the 1080 × 1350 composition. Avoid embedding editor HTML in the SVG. Generate a PNG blob, trigger a download and release temporary object URLs. Omit a failed badge so one image cannot block the download; report failures for required artwork.

## Homelab target

The proposed public URL is **https://lineup.whistleprint.dev/**. Keep Vite's normal root base. The eventual deployment serves the contents of `dist/` through a static server such as Nginx. A reverse proxy can route this hostname to an independent container. The existing site can link to the public URL once it works. Keep DNS, certificates, Docker configuration and any changes to the existing site outside the feature work.

Browser storage is scoped to the origin. A local development draft will not automatically appear on the homelab hostname. Changing browsers or clearing site data also affects access to the draft.

### Reference documentation

- [Vite static deployment](https://vite.dev/guide/static-deploy.html)
- [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [MDN canvas PNG generation](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob)

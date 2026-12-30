# Drawing Uniwersum

A child drew a starting XI in a maths exercise book. The shirts look back at you. Marker ink overshoots, the grass is crayon and the goalkeeper is frightened of the ball. Keep the controls predictable and the names easy to read.

Start with the [desktop](references/uniwersum-desktop.png) and the [finished lineup](references/uniwersum-export.png). The [Professional reference](references/professional-desktop.png) has the same selection and positions. Preserve the actual app's layout if it has evolved since these mockups.

## Palette and type

| Use | Value |
| --- | --- |
| Warm graph paper | `#FFFEF7` with `#DDE9F1` grid lines |
| Name tape and input fill | `#FFFDF5` |
| Pen outlines and main text | `#101A50` |
| Links, underlines and focus | `#1849EF` |
| Marker highlight | `#FFE648` |
| Excited shirt | `#FF712B` |
| Next action | `#FF8352` with ink text |
| Original Whistleprint | Use the current brand assets unchanged |

Use the bundled `fonts/caveat-bold.woff` as Caveat at weight 700. Keep `fonts/OFL.txt` alongside it. Give the local face a distinct CSS family name and retain Inter and a system sans serif as fallbacks for missing glyphs. Do not fetch web fonts. The primary desktop heading is 62 px, editor title 38 px, labels 22 px, values 25 px, actions 22–24 px and helper text 19–21 px. Set comfortable line heights for accents and descenders. Match the size visually, then test long translated labels if the app supports them.

## Composition

- Desktop reference is 1440 × 900. Keep the original 1120 px working area. The 592 × 740 pitch starts at (160,128), with a 56 px gutter before a 472 px editor. The logo, style switch, save status and download share a header. The switch is approximately 342 × 52. Put a hand-drawn check inside the active half. Use yellow marker behind Uniwersum when selected. On Professional retain the current checked treatment with a small star as a hint of the alternate style.
- If the header becomes crowded, move the selector to its own full row. At 390 px, use 16 px gutters, a 358 px selector, title and formation row, then the 358 × 447.5 pitch. The [mobile reference](references/uniwersum-mobile.png) shows an unobstructed pitch on the left and a modal sheet on the right. Render just one screen at a time. At 320 px use the compact whistle, retain both selector labels and check the formation chevron has room.
- Each interactive target is at least 44 CSS px on either axis. The irregular drawings sit behind native controls. Use real labels, keyboard focus, readable selected states and an accessible name on icon-only controls. Keep the active marker distinct from keyboard focus. Avoid animation and random changes at render time. Decorative objects ignore pointer events and assistive technology.
- Use [the picker and confirmation](references/uniwersum-details.png) to style the current equivalents. Draw a taped note behind an existing modal. Preserve its close, cancel, download and confirmation behaviour. Allow the phone sheet to scroll when the keyboard opens. Drop margin art first when available space shrinks.

## Asset map

All paths below start at `public/styles/uniwersum/`. There are 29 runtime SVGs and one local font with its notice. The pitch contains a compressed crayon texture inside the SVG. Other graphics are vector drawings. Keep the shipped SVGs intact. Use the existing app assets for the Whistleprint identity, football clubs and country flags.

| Path | Use |
| --- | --- |
| `pitch.svg` | Full 960 × 1200 field with grass, chalk lines, goals, edge and flowers. Hide the Professional markings underneath. |
| `shirts/raspberry.svg`, `surprise.svg`, `grin.svg`, `wink.svg` | Four normal outfield expressions. Pick once per player using a stable identifier. |
| `shirts/keeper.svg` | Normal goalkeeper, always determined by the slot |
| `shirts/selected.svg`, `keeper-selected.svg` | Temporary orange editor versions for outfield and goalkeeper |
| `ui/nameplate.svg`, `nameplate-selected.svg` | Stretch horizontally behind the live name and optional badge |
| `ui/vacancy.svg` | Empty marker including its plus. Add the live position label below the plus. |
| `ui/selection-rays.svg` | Editor-only strokes behind the active shirt |
| `ui/grid.svg` | Repeat at 48 × 48 CSS px for 24 px squares |
| `ui/field.svg`, `short.svg` | Input frames for medium and narrow controls. Use a matching aspect ratio and scale to fit. |
| `ui/highlight.svg`, `underline.svg`, `rule.svg` | Selected option, title flourish and section divider |
| `ui/download.svg`, `action.svg` | Yellow and orange button backgrounds. Keep labels and icons live. |
| `ui/panel.svg`, `tape.svg` | Paper overlay and removable decorative tape |
| `icons/` | 6 pen icons with 24 × 24 view boxes. Show at 20–26 px within the full target. |
| `decor/` | Snail for PNG export. Keep margins sparse on narrow screens. |

The [original design extras](artwork/) include nine decorations, six additional icons and the wide input frame. Keep these out of the public directory unless the editor starts using them.

The full path for every item in a row uses that row's directory. The frames and labels allow stretching. Keep all characters and club badges in their original proportions.

## Player drawing order

Use the existing pitch space and transform the drawing as a group. The figures below use a 960 × 1200 drawing surface. Adapt once at the pitch boundary if the code uses a different view box. For a player at 18% across and 17% down, the local origin is (172.8, 204). Every value below is relative to that origin.

| Layer | Position and dimensions in pitch units |
| --- | --- |
| Selection rays | Editor selection only, x −109, y −116, 218 × 162. Clip decorative strokes at the pitch edge. |
| Shirt | x −79, y −108, 158 × 158. Apply a slight fixed tilt, up to 5 degrees, around (0,−18). |
| Shirt number | Centre at x 0, baseline y 16. Use 62 px for one digit, 55 px for two, 58 px for a single keeper digit. A slight ink stroke helps. Nudge 3–4 units left on the tongue and surprised shirts. Rotate with the shirt. Skip the entire number if blank. |
| Paper label | Centre horizontally at y 64, height 60. Use a modest opposite tilt up to 2.5 degrees. Start at about 170 units wide and measure the actual text plus padding. |
| Optional badge | A 40 × 40 box inset 12 from the label's left edge, y 42. Contain flags with their original proportions. |
| Display name | Centre at x 22 with a badge or 0 without one. Baseline y 74. Use Caveat 700 at 40 units, or 43 on small screens if space permits. Rotate with the label. |
| Vacancy | x −76, y −76, 152 × 152. Put the position code at x 0, baseline y 45 in 38–43 units. Never include a vacancy in a download. |

Fit names in the existing space between neighbours, with a working limit around 210 units on a four-player line. The artwork can occupy less area than its touch target. Reserve about 70 units for the badge and padding, or 22 units without a badge. Measure after font load. Shrink the text slightly before adding an ellipsis at a grapheme boundary. Keep the unshortened name in the draft, editor and accessible label. Scale a drawing down or remove the tilt at tight edges before changing any underlying coordinates.

A player keeps their expression across edits, swaps, reloads and exports. A stable player ID can choose a repeatable variant without an extra draft field. Use the app's persistent slot identity as a fallback if there is no player ID. Never derive an expression from the name, jersey number, current coordinates or a random value on each render. A keeper always wears gloves, including when a different player takes the goalkeeper slot.

## Export and visual test fixture

The [1080 × 1350 reference](references/uniwersum-export.png) uses a 96 px title band, a 960 × 1200 pitch at (60,96) and a 54 px footer. Use the original Whistleprint wordmark centred at 186 px wide. Draw the title in ink with a blue underline. Fit the title before adding optional stars. Keep the ground and the title legible if the formation is adjusted or the title is long. The small snail occupies the lower-left margin, behind players at pitch (57,1048) in a 114-unit square. Hide it if it competes with a player.

For a matching example, use the title **Kraków XI** and **4-3-3**. The editor has Saka selected and RB vacant. The finished export adds Lis at RB. These are sample names with manually assigned illustrations, independent of real squads.

| Line | Left to right |
| --- | --- |
| Attack | Silva 11 · Manchester City, Kowalski 9 · Poland, Saka 7 · Arsenal |
| Midfield | Martin 8 · Chelsea, Nowak 6 · Nottingham Forest, Rossi 10 · Italy |
| Defence | Lopez 3 · Brighton, Klein 4 · no badge, Mazur 5 · Brentford, Lis 2 · Newcastle |
| Goal | Weber 1 · Liverpool |

The exact normal expressions in this fixture are tongue, grin, wink, wink, surprise, tongue, grin, tongue, wink, surprise and keeper. A different stable assignment in the finished app is fine. Never hard-code this example into a new lineup.

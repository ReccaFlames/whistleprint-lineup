# Oprawa · Implementation brief

The [poster](references/Oprawa-Ultras.png) defines the composition. The [desktop](references/Oprawa-Desktop.png) and [mobile](references/Oprawa-Mobile.png) images show the intended interaction states. [Design reference](references/Design-Reference.png) shows the marker variants and colours. Earlier illustrated and team-name banners are superseded.

## Approved appearance

| Element | Decision |
| --- | --- |
| Selector | Label **Oprawa**, ID `oprawa`, third after Professional and Uniwersum. Use the existing labelled radio group, a visible active state and a flag icon. |
| Stand | Use the same red, black and cream ULTRAS lettering for every XI. No team-name strip, club artwork generation, palette picker or second header. |
| Editor | Dark charcoal page, existing dark-background Whistleprint wordmark, cream controls, red accents and a full-width Formation control. Hide the title input and its label while preserving the original value. |
| Pitch | Black cloth with restrained field lines, flares at the sides and a crowd along the lower edge. The background contains no players. |
| Markers | Red outfield pennant and gold keeper pennant. Cream strip with dark player name. Selected player gets the bright strip and four corner marks. Empty slot gets the dashed pennant, plus and current role. |
| Footer | Whistleprint at the lower left. Formation at the lower right for an unmodified preset. |
| Share image | 1080 × 1350 with the active XI. No team title, vacancies or editor controls. |

### Recommended compatibility decisions

The approved mockups show players without badges. Keep the existing club, flag, swap and number controls. For an assigned badge, reserve a small space at the leading edge of the nameplate and use the same local badge in the PNG. Fit the remaining text after reserving that space. Preserve the saved badge reference if its artwork cannot load.

Keep the existing adjusted-formation rule. Suppress the formation in both the poster preview and download when `isLineupAdjusted` is true. Keep the form's formation picker available. Use a neutral download filename so a hidden title never surfaces in the file list. These details cover states the approved artwork does not show.

## Local artwork

The input folder is `docs/lineup/oprawa/assets/`. When implementing Phase 2, put the shipping files under `public/styles/oprawa/` or the checkout's equivalent. Keep original case. Preserve the existing Vite base path logic. Keep only one tracked runtime copy of each file.

| Asset | Use |
| --- | --- |
| `Stand-and-Pitch.svg` | Full shared background. It already includes the ULTRAS stand, text outlines, fabric, lights, field markings and crowd. Draw it once. It contains embedded image data. |
| `Terrace-Fabric.png` | Optional darkened page surround behind the editor. It is already present inside the pitch artwork. Avoid a second layer over the pitch or in the PNG. |
| `Pennant-Red.svg` and `Pennant-Gold.svg` | Blank pennants. Overlay the actual number if present. Gold follows the `gk` slot even after a swap. |
| `Nameplate.svg` and `Nameplate-Selected.svg` | Normal and active strips. Size to the measured label. Always use the normal strip in the PNG. |
| `Vacant.svg` | Dashed outline and plus. Add the formation-specific role below the plus. Entirely editor-only. |
| `fonts/Oswald_700Bold.ttf` | Heading and shirt numbers, weight 700. Ship with `fonts/oswald-OFL.txt`. |
| `fonts/BarlowCondensed_700Bold.ttf` | Player names and formation, weight 700. Ship with `fonts/barlow-condensed-OFL.txt`. |
| Existing brand assets | Reuse `src/assets/brand/inter-variable.woff2` for controls and `whistleprint-logo-dark.svg` for the dark surface. Check contrast and the existing small-screen mark. |

The supplied display fonts include Polish glyphs. Keep them local. Use their actual TrueType format in font declarations and any embedded export copy. Reuse shared project assets if the checkout already provides the same faces. Keep the reference PNGs outside the application bundle. The app should not need a connection to an image generator, football service or font host.

## Geometry

The existing lineup stores pitch positions as percentages in the range 0–100. Preserve that contract. All measurements here use the 1080 × 1350 artwork coordinate system. The stand occupies the first 329 units. The playable rectangle has origin (42, 354), width 996 and height 896, ending at (1038, 1250).

| Direction | Horizontal | Vertical |
| --- | --- | --- |
| Stored percentages to poster | `X = 42 + 996 × x / 100` | `Y = 354 + 896 × y / 100` |
| Poster to stored percentages | `x = 100 × (X − 42) / 996` | `y = 100 × (Y − 354) / 896` |
| Poster to a 400 × 500 SVG | `X / 2.7` | `Y / 2.7` |

Use one shared forward function for marker position, selection, drag preview and export. Use its inverse for pointers after mapping the browser coordinates into the actual SVG drawing area. A 400 × 500 viewBox and a 1080 × 1350 viewBox are both valid if the conversion happens exactly once. Account for scaling and any letterboxing. Keep the anchor as a floating-point value.

Convert pointer coordinates before calculating the existing grab offset. Keep the offset until release. Preserve target-drop swaps, pointer capture, Escape cancellation and keyboard nudges. Use the model's existing percentage inputs for clamping and collision checks. Ignore the decorative stand and footer as targets. After a drop beyond the field, retain the last valid preview or use the existing edge clamp without inventing a swap.

### Fit the artwork to the lineup

- The poster's hand-placed example is a visual reference. Live player positions come from `getSlotPosition`. Never store new offsets just to reproduce a reference screenshot.
- The model currently checks 74 × 77 logical units in a 400 × 500 space. In this frame that projects to roughly 184 × 138 poster units. Use this as a sizing reference, then inspect neighbouring markers and edge limits. The visual footprint includes the strip and badge.
- In 3-5-2 the middle row has 19 percentage points between centres, about 189 poster units. In 3-4-2-1 the two attacking midfielders are only 13 vertical percentage points, about 116 units, above their closest central midfielders. Use compact vertical spacing or smaller pennants where needed. Keep IDs, formation coordinates and keyboard behaviour stable.
- Fit labels after the correct font has loaded. Adjust plate width, then reduce type within readable bounds, then ellipsise if necessary. Keep the full original spelling in the draft, editor and accessible label. Preserve diacritics and treat names as plain text.
- The reference wordmark starts near (46, 1275) at width 225. Right-align the formation near (1035, 1319). Keep both outside the playable rectangle.

## Style and export details

Use stand red `#E8341E`, pennant red `#D42C1A`, keeper gold `#E7B45A`, cream `#F6E8CC`, charcoal `#101113` and selection red `#FF5034`. Keep focus visible in addition to colour. Keep the mobile editor reachable with the software keyboard open. Avoid applying Professional image filters to the new artwork.

In `pngExport.ts`, preserve the current download, cloning, local image resolution and error flow. Handle Oprawa before generic shirt substitution. Clean the selected plate and custom corner marks. Preserve the committed position during an in-progress drag. Ensure the detached export SVG has the right style, font metrics and embedded assets even if the user switches style during download.

The old 960 × 1200 inset at (60, 96) belongs to the existing export framing. A full-size Oprawa frame already contains its pitch and header. Avoid adding the generic title, inset, duplicate logo, duplicate formation or fallback “My XI”.

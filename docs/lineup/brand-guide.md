# Whistleprint identity

The [brand folder](brand/) contains the six supplied files. Their contents are unchanged. The duplicate-download suffix has been removed from the SVG and ICO filenames.

## Which asset goes where

| Placement | File | Treatment |
| --- | --- | --- |
| Light desktop header | [whistleprint-logo.svg](brand/whistleprint-logo.svg) | 272 px wide, matching the website's 17 rem width. Keep its natural height. |
| Regular phone header | [whistleprint-logo.svg](brand/whistleprint-logo.svg) | 178 px wide at a 390 px viewport. Keep the download action on the same row. |
| Dark header | [whistleprint-logo-dark.svg](artwork/whistleprint-logo-dark.svg) | Companion asset using the original geometry. Only the lettering changes to #F4EFE6. |
| Header below 360 px or when space runs out | [whistleprint-mark.svg](brand/whistleprint-mark.svg) | Standalone square mark in a 45 px box. Give the image the accessible name “Whistleprint”. |
| Browser tab | [favicon.ico](brand/favicon.ico) | Use the supplied multi-size icon and remove the starter favicon reference during implementation. |
| Download footer | [whistleprint-logo.svg](brand/whistleprint-logo.svg) | Centre the full light-background logo at 186 px wide in the 54 px footer. Use the same logo when the editor is dark. |
| UI and lineup text | [inter-variable.woff2](brand/inter-variable.woff2) | Load locally. Keep the [Inter licence](brand/inter-OFL.txt) with the distributed font. |
| Website design reference | [style.css](brand/style.css) | Use the palette, typography and field styles. Keep the homepage layout, hero pitch masks and unrelated selectors out of the editor. |

Preserve the spacing between the whistle and letters, all original SVG paths and the transparent fingerprint cutouts. The whistle uses **#D73F23**. **#FF5C35** belongs to the interface. Preserve the wordmark as vector lettering. Leave the whistle out of individual player badges and controls.

The dark companion file is useful for image elements, where page-level CSS cannot reach inside the SVG. Inline SVGs can use the site's wordmark colour rule directly. Avoid duplicate element IDs when rendering multiple copies inline.

## Action icons

The added [controls](artwork/icons/) use a 24 × 24 view box, a 2.15-unit stroke, round caps and round joins. Display them at 18–22 px. Leave room for a 44 px hit target. Colour an inline icon with its surrounding text. Give icon-only buttons accessible names and hide purely decorative icons from assistive technology.

| Action | Asset | Action | Asset |
| --- | --- | --- | --- |
| Download | [Download](artwork/icons/download.svg) | Save status | [Check](artwork/icons/check.svg) |
| Reset positions | [Reset](artwork/icons/reset.svg) | Add or start a lineup | [Plus](artwork/icons/plus.svg) |
| Next position | [Arrow](artwork/icons/arrow-right.svg) | Open picker | [Chevron](artwork/icons/chevron-down.svg) |
| Edit title | [Pencil](artwork/icons/edit.svg) | Dismiss sheet | [Close](artwork/icons/close.svg) |
| Move hint | [Move](artwork/icons/move.svg) | | |

## Pitch elements

The [grass texture](artwork/pitch.png) is a new image derived from the first mockup. It contains no lines or names. Draw pitch markings separately so the pitch can scale. The [outfield shirt](artwork/shirt.svg), [keeper shirt](artwork/shirt-keeper.svg) and [selected shirt](artwork/shirt-selected.svg) share a silhouette. Draw numbers as separate live text. The [sample crest](artwork/example-crest.svg) is fictional.

## Handoff

The [PNG previews](references/) show the intended result. The [editable SVGs](artboards/) embed the texture and font for review. A vector editor that ignores embedded web fonts may need Inter Variable installed locally. Use the PNGs for visual comparison. Keep these full-screen artboards in documentation. Only individual brand and artwork assets belong in the deployed site.

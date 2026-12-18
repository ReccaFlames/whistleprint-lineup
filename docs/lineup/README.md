# Whistleprint Lineup Builder

**POC design handoff · v0.3 · 18 December 2026**

A visitor should be able to pick a starting XI made up of friends, move a winger, come back to the draft and download a graphic to share in a group chat. The experience starts on the pitch.

## Start here

1. Keep the clean Vite starter in its own commit. Add this design pack in a second commit. When upgrading an earlier pack, merge any local edits to [repository instructions](../../.github/copilot-instructions.md) and docs/lineup. These are the only two locations the pack touches.
2. Read [Milestones and review checks](milestones.md). Use one milestone per supervised change. The first prompt below only asks for a plan.
3. Use the [asset guide](brand-guide.md) for the original brand files, [Interaction rules](interactions.md) for user behaviour, [Visual design](visual-design.md) for layout and [Technical design](technical-design.md) for the draft, formation coordinates and export.

### First Copilot prompt

> Read .github/copilot-instructions.md and docs/lineup/README.md. Review brand-guide.md, visual-design.md, interactions.md, technical-design.md and milestones.md in docs/lineup. Inspect the Vite starter and the desktop and mobile reference PNGs. Plan milestone 1 only. Identify which supplied brand files you would use, how an empty position becomes a named player and how you would verify the desktop and phone layouts. Flag genuine ambiguities and suggest a default for each. Do not edit files, install anything or implement yet.

If your Copilot client cannot inspect images in the repository, attach the relevant PNGs to the chat. The written specifications also describe each screen.

## Decisions and working defaults

| Topic | Direction |
| --- | --- |
| Confirmed experience | Eleven positions, manual names, draggable players, a local automatic draft and a downloadable image. |
| Badge choice | A player can show one club crest or a flag. A name alone is sufficient. |
| Proposed defaults | Start with 4-3-3, 4-4-2 and 4-2-3-1. Use ivory outfield shirts, a yellow keeper, optional numbers and a 1080 × 1350 PNG. |
| Deployment target | Use a separate repository and static build at the root of **lineup.whistleprint.dev**. This supersedes the earlier suggestion of a subdirectory on the football site. |
| Identity | Use the supplied logo, compact whistle, favicon and Inter font. The illustrated red and gold club crest is fictional. |
| Later possibilities | Saved-lineup libraries, squad import, public links, substitutes, shirt customisation, accounts and a backend. |

## Visual references

The [source artboards](artboards/) are static SVG design files. The sample names demonstrate a mid-edit session. A new draft always opens with eleven empty positions. The optional dark references show the parent site's colour scheme. The export stays light.

| Screen | PNG | Editable SVG |
| --- | --- | --- |
| Desktop | [Light](references/desktop.png) | [Light](artboards/desktop.svg) |
| Desktop | [Dark](references/desktop-dark.png) | [Dark](artboards/desktop-dark.svg) |
| Mobile, sheet closed and open | [Both states](references/mobile.png) | [Both states](artboards/mobile.svg) |
| Compact phone, first visit | [Dark](references/compact.png) | [Dark](artboards/compact.svg) |
| Lineup download | [1080 × 1350](references/export.png) | [Artwork](artboards/export.svg) |

### Desktop · ten players, striker selected

![Desktop editor for Kraków XI with a vacant right-back slot and Kowalski selected](references/desktop.png)

### Mobile · two states of the same editor

![Phone pitch and an open bottom sheet for editing the striker](references/mobile.png)

### Download · eleven players and no editing controls

![Final Kraków XI graphic after adding Lis at right back](references/export.png)

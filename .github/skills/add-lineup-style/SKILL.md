---
name: add-lineup-style
description: Implement a named, approved slice of a Whistleprint lineup style. Use for selector wiring, preference handling, local assets, scoped styling, player markers, pitch geometry or the PNG export of an agreed theme.
---

# Implement a lineup style

1. Read the user's requested scope, repository instructions, relevant style brief, review criteria and working tree. Match them to current code. Use the roadmap's milestones when present. If the task is planning or a review only, stay in that mode.
2. State the slice and the smallest edit surface. Resolve ordinary technical details from the checkout. Surface a conflict only if it affects the approved behaviour, saved data or a decision the user must make.
3. Implement the requested slice using the existing editor. Apply the relevant checks below. Keep unrelated work intact. Avoid introducing a framework or a new dependency just to add a look.

## Protect the lineup

- Use the existing style preference and fallback. Register each supported ID explicitly. Keep one selector, one lineup, one draft and the same selection and undo state. Preserve hidden values. Never key the app or player form by style.
- Keep the goalkeeper treatment with its slot and the player details with the occupant. Use the current club and flag resolver. Preserve optional numbers, valid duplicates and full input strings. Derive casing and abbreviation only when drawing.
- Scope all visual rules, including menus, dialogs and the mobile editor. Keep visible keyboard focus and the existing alternatives to dragging. Ensure decoration cannot intercept input.

## Keep screen and download aligned

- Map stored pitch-relative positions through the style's playable rectangle. Invert that transform after converting client coordinates to the actual SVG or canvas. Apply the same transform to hit targets and downloaded markers. Leave the existing model's units and validation intact.
- Share marker anchors, font metrics and label fitting. Fit dense positions through drawing choices before considering changes to shared constraints. Check off-centre and edge cases at phone size.
- Load only the required local resources. Keep screenshots and mock players out of runtime files. Resolve nested images and fonts for the clean render. Capture lineup, style and positions before awaiting resources. Remove vacancy, hover, selection, preview and focus layers. Prevent fallthrough to a different style's assets, title or framing.

## Finish the slice

Run applicable project checks and the slice's specific acceptance cases. Inspect an actual downloaded image for export work. Report changed paths, observed results, remaining risks, skipped checks and the next review point. Stop at the requested boundary. Commit, push or deploy only when explicitly requested.

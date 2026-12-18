# Visual design

Use the [asset guide](brand-guide.md) together with the [desktop editor](references/desktop.png), [two mobile states](references/mobile.png) and [finished graphic](references/export.png). The [dark desktop](references/desktop-dark.png) and [compact first visit](references/compact.png) show how the identity adapts. All five references use a 4:5 pitch and the same slot coordinates.

## Visual language

Use the original fingerprint whistle and vector wordmark. Keep the field dominant. Place the controls on the page with thin rules and restrained corners. Choose the editor palette from the system colour scheme. The same light export works from either editor theme.

| Purpose | Light | Dark |
| --- | --- | --- |
| Page and sheet | #F6F1E7 | #12221C |
| Secondary surface | #EBE3D3 | #1C3328 |
| Ink and wordmark | #12221C | #F4EFE6 |
| Secondary text | #4A5A53 | #B8C2BC |
| Rules | #D3C9B6 | #3A4D44 |
| Field outlines | #8A968F | #C9CDC4 |
| Whistle | #D73F23 | #D73F23 |
| Download and selection | #FF5C35 | #FF5C35 |
| Text on orange | #12221C | #12221C |
| Accent text | #B5321A | #FF7A59 |

Use the supplied variable Inter family with the system fallbacks from [style.css](brand/style.css). Use weight 800 and –0.025 em tracking for headings, tightening the main title to –0.035 em. Labels and buttons use 700. Use 16–18 px input text, 14–16 px labels and at least 44 px interactive targets. Give fields a 1.5 px border, controls 4 px corners and the desktop pitch 6 px corners. Use the site's 3 px orange focus outline with a 2 px offset. The active badge segment and next button use ink for the background and the page colour for text.

## Desktop

At around 960 px and above, centre the workspace within 1120 px. Use a single header with the full logo left and save status plus **Download PNG** right. Separate it from the workspace with a thin rule.

At 1440 × 900 the pitch is 592 × 740 px, the gap is 56 px and the controls take 472 px. Allow these to scale down together while maintaining the pitch ratio. The right column starts with **Lineup builder**, then the lineup title and formation fields. Keep **Reset positions** and **New lineup** secondary. A divider separates these from player details.

When nothing is selected, show **Select a position to add or edit a player**. On selection, show the role next to **Edit player**, then the name and number fields, badge control, optional picker, next action and clear action. Reserve helper text for concrete gestures.

## Phone and tablet

Below the two-column breakpoint, keep one column. The header has the full logo and download button. Switch to the standalone mark when they would crowd each other, as shown at 320 px. Place the editable title and preset above a nearly full-width pitch. Put secondary actions and save status below the field.

The right half of the mobile image shows a modal bottom sheet over the pitch. It represents the second state of the same single screen. Use an accessible close control, 16 px top corners, a light scrim, visible focus, bottom safe-area spacing and scrolling for the soft keyboard. A closed sheet leaves the full field available for dragging.

## Drawing the field

- Use a top-down pitch. Layer vector touchlines, the halfway line, centre circle, boxes, goals and corners over the [striped texture](artwork/pitch.png). Use #F6F1E7 at 75% opacity for lines. The keeper starts at the bottom.
- The outfield shirts use #FFFCF2, the keeper #FFD34A and the selected shirt #FF5C35. Use #12221C for nameplates and shirt numbers with #FFFCF2 for names.
- Keep each empty slot legible as a dashed circle with a plus and a short role. A filled marker uses a simple shirt outline with collar and sleeve detail, a centred optional number and a dark nameplate below.
- Show at most one small flag or crest before the name. Preserve each badge's proportions. Keep names readable on four-player rows. Reduce the display size slightly before using an ellipsis. Keep full names in the editor, accessible text and saved draft.
- For the selected state, use an orange shirt and outlined nameplate. Restore normal shirt colours for the graphic, even if a player is selected when download starts.

## Export composition

Use a **1080 × 1350 px** portrait canvas. Set a 96 px title band, a 960 × 1200 px pitch centred with 60 px side margins, and a 54 px footer. Align the editable title to the left and formation to the right. Use **My XI** for an empty title. Suppress the formation for an adjusted layout. Centre the original Whistleprint logo at 186 px wide below the field.

## Reproduce the illustrated session

Use this lineup only for design comparison and manual testing. A first visit starts empty.

| Row | Left to right |
| --- | --- |
| Attack | Silva 11, Kowalski 9 with Poland, Costa 7 |
| Midfield | Martin 8, Nowak 6, Rossi 10 with Italy |
| Defence | Lopez 3, Klein 4, Mazur 5, vacant RB |
| Goal | Weber 1 |

Set the title to **Kraków XI** and select Kowalski. Compare with the desktop and phone examples. Fill RB with **Lis**, number **2**, and a sample red and gold shield. The download example now has eleven filled slots.

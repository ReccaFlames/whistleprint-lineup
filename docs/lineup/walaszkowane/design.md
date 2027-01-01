# Walaszkowane · Implementation brief

A space Sunday league, drawn badly with a mouse. The style is a tribute to crude Polish adult cartoons. All artwork here is original. Do not add characters, frames, logos or crests from any show.

Approved references: [poster](references/Walaszkowane-Poster.png), [desktop](references/Walaszkowane-Desktop.png), [mobile](references/Walaszkowane-Mobile.png) and [states and parts](references/Walaszkowane-States.png).

## Approved appearance

| Element | Decision |
| --- | --- |
| Selector | Label **Walaszkowane**, ID `walaszkowane`, last in the list, icon `Icon.svg`. |
| Editor | Keep the existing Whistleprint interface, typography and colour scheme. The joke belongs on the pitch. |
| Pitch | Burgundy ground on a small planet, crooked white lines that overshoot the corners, and plungers for corner flags. |
| Players | Aliens in tight shirts. Six heads and four skin colours. Every alien has a white outline, like a bad cut-out. It keeps dark outlines and shirts readable on burgundy. |
| Goalkeeper | The same aliens with yellow gloves and an orange default shirt. |
| Empty position | A crater with a plus and the role. |
| Selection and drop target | A dashed frame with eight square handles, as in a simple paint program. The shirt keeps its colour. |
| Lettering | Comic Relief Bold for numbers, names, the poster title and the formation. Inter stays in the editor controls. |

## Files

Design sources are in `assets/`. Keep one tracked runtime copy under `public/styles/walaszkowane/` and load it through `styleAssets.ts`. Recoloured templates can be imported as raw text, as the other styles do.

| File | Use |
| --- | --- |
| `Background.svg` | Space, planet, field lines and decorations for the full 1080 × 1350 poster. The pitch in the editor is a crop of it. Lettering on the signs is already outlined. |
| `Alien-1.svg` to `Alien-6.svg` | Outfield player with head, shirt and white outline, without a number. |
| `Keeper-1.svg` to `Keeper-6.svg` | The same six heads with gloves. |
| `Card.svg` | White card held in two hands. Draw it over the alien when a badge, flag or photo replaces the shirt. |
| `Armband.svg` | Captain's armband. |
| `Nameplate.svg`, `Nameplate-Alt.svg` | Two crooked plates. |
| `Vacant.svg` | Crater and plus, without the role. |
| `Selection.svg`, `Selection-Vacant.svg` | Frames for a player and for an empty position. |
| `Icon.svg` | Selector icon. |
| `fonts/ComicRelief_700Bold.ttf` | SIL Open Font License 1.1. Ship it with `fonts/comic-relief-OFL.txt`. It covers Polish letters. |

The files use `shape-rendering="crispEdges"` on purpose. The jagged edges are part of the look.

### Recolouring

Replace exact hex values in the SVG text. Change the skin first, then the shirt, so that a shirt in the placeholder skin colour is not recoloured twice.

| Part | Placeholder | Values |
| --- | --- | --- |
| Skin in `Alien`, `Keeper` and `Card` | `#B5E61D` | `#B5E61D`, `#99D9EA`, `#FFAEC9`, `#FFC90E` |
| Shirt in `Alien` | `#A349A4` | Resolved shirt colour, default `#A349A4` |
| Shirt in `Keeper` | `#FF7F27` | Resolved shirt colour, default `#FF7F27` |

Use the existing priority for shirt colours and the existing `numberColor` for the number.

Choose the head and skin from the player ID with the existing `hashPlayerId`: head `hash % 6`, skin `Math.floor(hash / 6) % 4`. The look then follows the player through swaps and reloads, needs no new saved field and no new control. Repeats within a lineup are expected. Alternate the nameplates by slot.

## Geometry

Positions, dragging and hit testing are the same as in Professional: a 400 × 500 view box with the marker anchor at `x × 4, y × 5`. All values below are in those units, relative to the anchor. Use `preserveAspectRatio="none"` for the parts.

| Part | x | y | Width | Height |
| --- | --- | --- | --- | --- |
| `Alien`, `Keeper`, `Card`, `Armband` | -42.5 | -48.333 | 85 | 68.333 |
| Both nameplates | -39.583 | 10.833 | 79.167 | 26.667 |
| `Vacant` | -33.333 | -25.833 | 66.667 | 51.667 |
| `Selection` | -45 | -50.833 | 90 | 95 |
| `Selection-Vacant` | -39.167 | -31.667 | 78.333 | 64.167 |
| Image on the card | -16.7 | -14.2 | 34.2 | 24.6 |
| Badge beside the name | -32 | 17.5 | 13.5 | 11.5 |

Fit badges, flags and photos inside their boxes with `xMidYMid meet`.

- **Number:** centred, baseline `y = 5`, size 16.667.
- **Name:** centred, size from 12.5 down to 8.5, maximum width 71, then an ellipsis. Baseline `y = 24 + size / 3`. With a badge, centre the name at `x = 9` and use a maximum width of 50.
- **Number without a shirt:** when an image on the card replaces the shirt, show the number before the name, for example `11 Popek`. Follow the setting from issue 65 if it exists.
- **Role in an empty position:** centred, white, baseline `y = 13.3`, size 11.25.
- **Order from back to front:** alien, number or card with its image, armband, nameplate, badge, name, selection frame.
- **Background in the editor:** an image at `x = -25, y = -40`, 450 × 562.5, clipped to the 400 × 500 view box.

Decorations and frames must not receive pointer events. The alien and the nameplate must, because dragging starts there.

### Poster

Draw `Background.svg` once at 1080 × 1350. Place the players with the usual inset: 960 × 1200 at (60, 96). Nothing is drawn behind or around the background, and the crop from the editor is not drawn again.

| Element | Position | Style |
| --- | --- | --- |
| Title | `x = 58`, baseline 68 | White, size 60 down to 40, maximum width 530, then an ellipsis. This keeps it clear of the moons. |
| Formation | Right edge 1020, baseline 66 | `#B5E61D`, size 48. Hidden for an adjusted formation, as in the other styles. |
| Wordmark | 186 × 40 at (447, 1305) | `whistleprint-logo-dark.svg` |

## Known limits

- In 3-4-2-1 the nameplates of the attacking midfielders cover the heads of the central midfielders. The existing draw order keeps every name and number visible. This is accepted.
- In 3-5-2 neighbouring nameplates touch. They must not cover a name.
- The ground is dark, so text drawn directly on it has to be white or light.

## Reference lineup

RKS Huwdu, a fictional club. The numbers and outfield positions were chosen for this design. Use it for comparisons, and as this style's example if the example feature from issue 70 supports one per style.

| Slot id in 4-4-2 | Role | No. | Player |
| --- | --- | --- | --- |
| `gk` | GK | 1 | Borubar |
| `lb` | LB | 3 | Tchórglowski |
| `lcb` | LCB | 4 | Skisło |
| `rcb` | RCB | 5 | Kródlewski |
| `rb` | RB | 2 | Staszak |
| `lw` | LM | 11 | Popek |
| `lcm` | LCM | 8 | Szlam |
| `cm` | RCM | 6 | Kiera |
| `rw` | RM | 7 | Bobryk |
| `st` | LS | 9 | Borixon |
| `rcm` | RS | 10 | Kiełbasa |

The references show a hand-picked head for each player. The live result depends on the player IDs.

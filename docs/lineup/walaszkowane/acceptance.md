# Walaszkowane · Review sheet

Mark each case **Pass**, **Fail** or **Unverified**. Use the [reference lineup](design.md#reference-lineup) with right back empty and Kiełbasa selected for the desktop comparison, and the full eleven for the poster.

## Editor

- [ ] **E1** All five styles are reachable on desktop, at 390 × 844 and at 320 px. The selected label is not clipped. Reloading restores the style and the draft.
- [ ] **E2** Switching through every style and back leaves names, numbers, colours, badges, positions and the captain unchanged.
- [ ] **E3** The pitch matches the [desktop](references/Walaszkowane-Desktop.png) and [mobile](references/Walaszkowane-Mobile.png) references. The background does not spill outside the pitch.
- [ ] **E4** Each player keeps the same head and skin after a swap, a formation change and a reload. Gloves and the keeper colour stay with the goalkeeper slot.
- [ ] **E5** Drag from the alien and from the nameplate, with mouse and touch, to open ground, an empty position and an occupied one. The whole crater is clickable. Decorations never catch a click.
- [ ] **E6** Compare every state with [states and parts](references/Walaszkowane-States.png): player, goalkeeper, selected, empty, drop target, captain, badge beside the name, badge and photo in place of the shirt, custom colour, white shirt, no number and a long name.
- [ ] **E7** Keyboard focus is visible and differs from the selection frame.
- [ ] **E8** Check all six formations. In 3-4-2-1 and 3-5-2 every name and number stays readable.

## PNG

- [ ] **X1** The full eleven matches the [poster](references/Walaszkowane-Poster.png) at exactly 1080 × 1350, apart from the heads and skins chosen by player ID.
- [ ] **X2** A partial lineup exported with a selected player shows no crater, frame, focus or drag state.
- [ ] **X3** Check `4-2-3-1`, an empty title and a title of 40 characters. Title, moons and formation do not overlap. An adjusted formation is hidden.
- [ ] **X4** Comic Relief renders in the first download after a cold load. Check `ą ć ę ł ń ó ś ź ż` and `Ł`.
- [ ] **X5** Switching style during a download does not mix artwork.

## Other styles

- [ ] **R1** Professional, Uniwersum, Oprawa and Kartoflisko look the same as before in the editor and in the PNG.
- [ ] **R2** The background, the aliens and the font are not loaded before the style is used.

Physical phones and Safari need a manual check.

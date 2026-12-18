# Milestones and review checks

Start from the clean Vite baseline and the separate documentation commit. Keep changes small enough to review visually. Run the existing lint and production build checks after each implementation. Record any checks you could not run.

## 1 · Pick an XI

Replace the starter screen with a responsive Whistleprint editor, a 4-3-3 pitch and eleven empty positions. Apply the [brand assets](brand-guide.md) from the start, including the favicon, Inter, full logo and compact mark. Support title, manual names, optional numbers, next vacancy, editing and clearing. Use the same editing controls in a desktop panel and a mobile sheet. Keep this milestone in memory. Add further controls when their behaviour is ready.

**Review** — Load a new page at 1440 × 900 and 390 × 844. Check the original logo and the favicon. At 320 px verify the switch to the [standalone whistle](references/compact.png). Enter the first three players without touching the mouse between names. Edit one and clear another. Verify that only the chosen slot changes. Fill all eleven, including two players with the same name. The last action closes the editor. Check that the keyboard does not hide the next action on a phone.

## 2 · Change shape

Offer the six requested presets: 4-2-3-1, 4-3-3, 4-4-2, 3-5-2, 3-4-2-1 and 3-4-3. Add free dragging, drop-to-swap, keyboard movement, reset and one-step undo after a formation change. Use the [formation map](technical-design.md#formation-map).

**Review** — Move a winger towards the touchline and attempt to drag a second player on top of them. Test a valid swap, a cancelled drag, keyboard nudging and a rejected label overlap. Verify that the goalkeeper shirt follows the keeper slot. Switch through all six shapes, including a partial XI. Preserve every player, reset adjusted positions and test Undo. Resizing the viewport must preserve relative positions.

## 3 · Restore the draft

Add local saving, status feedback, reload, recovery and a confirmed **New lineup** action. Offer a pre-clear download once export is available.

**Review** — Edit the title, change the last name, drag a player and immediately refresh. Verify all changes. Cancel a new lineup. Test an unreadable draft and denied storage. Editing must remain available, and failed saves must never show a successful status.

## 4 · Pick badges

Add searchable local flags and a small set of fictional sample clubs. Keep artwork optional. Persist selections with their players.

**Review** — Recreate the [illustrated session](visual-design.md#reproduce-the-illustrated-session). Change a flag to a club and then to None. Swap the player, reload and verify that the right badge follows the right name. Test an unknown badge ID and a search with no results.

## 5 · Download the graphic

Generate a 1080 × 1350 PNG with the shared pitch layout, Inter type and the original full-colour logo in its footer. Export from both editor themes and compare the results. Keep the page editable after download. Connect the download option to **New lineup**.

**Review** — Download a partial XI and then the full [reference lineup](references/export.png). Compare against the screen. Check **Błaszczykowski**, **João Félix**, a long title, a selected player, a missing badge and a freely moved player. No vacancies or editing UI may appear. Verify the pixel dimensions. Test another download after editing.

## Final POC walkthrough

- Try the production build locally in a desktop browser and on a real phone where possible. Check a narrow 320 px viewport for horizontal overflow.
- Ask a new visitor to enter their own XI with three badges and save an image. Aim for two minutes without coaching. Note where the flow slows them down.
- Confirm that player names stay on the device and that editing, persistence and export operate independently of the Football API.

### Prompt for an approved milestone

> Implement only the milestone we just reviewed. Follow the design in docs/lineup and the repository instructions. Keep existing behaviour working. Run lint, the production build and relevant checks. Report the changed files, the user-visible result, the checks you ran and anything I should verify by hand. Leave the next milestone for a separate review.

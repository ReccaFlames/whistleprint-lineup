# Interaction rules

## Fill an eleven

Restore the last valid draft when the page loads. On a first visit show a blank title with the placeholder **My XI** and eleven empty positions in a 4-3-3. Make the first empty slot easy to select. Avoid opening a keyboard until the visitor chooses a position.

1. Select the dashed plus at a position. Focus **Player name**. The editor appears alongside the pitch on desktop and in a bottom sheet on mobile.
2. Display the name on the pitch while typing. A trimmed, nonempty name fills a slot. Allow repeated names, spaces, accents and non-Latin characters. Keep the full text even if a label needs shortening. Treat all input as text.
3. **Number** is optional. Allow one or two digits. A blank number leaves a plain shirt. A duplicate number need not block an amateur lineup.
4. Choose **None**, **Club** or **Flag**. Default to **None**. Show a searchable picker for the active category. Selecting a result replaces the previous badge. A missing match leaves the player editable. A selected badge never changes the name.
5. Press Enter in the name field or choose **Next empty position**. Advance through the slots from goalkeeper to forwards, left to right within each row, wrapping once. Focus the next empty name without dismissing the keyboard. Ignore Enter while composing text. On the final filled slot, show **Done** and return focus to the pitch.

Apply valid edits as they happen. If an existing player's name is cleared while typing, retain their last valid details until a replacement is entered or **Clear player** is chosen. An empty new slot stays empty. Closing a panel keeps valid edits. Escape and the mobile close control return focus to the selected marker.

## Position and formation

| Gesture or action | Expected result |
| --- | --- |
| Tap or click | Open the player editor. A small finger movement should still count as a tap. |
| Drag a filled shirt to open space | Move its slot. Keep the complete shirt and nameplate inside the field. Leave the other ten positions where they were. |
| Drop on another marker | Exchange the two player assignments, including number and badge. An empty target moves the player there and vacates the old slot. The goalkeeper shirt belongs to the goalkeeper slot. |
| Drop with only an edge or label collision | Return to the last clear location. Never stack labels or silently delete a player. |
| Cancel a drag | Restore the starting state on Escape, pointer cancellation or lost capture. Do not trigger a tap after a drag. |
| Change formation | Apply the [slot mapping](technical-design.md#formation-map) and reset custom positions. Preserve all assignments, even with a partial XI. Offer a single **Undo** until the next lineup change. |
| Reset positions | Restore this preset's coordinates. Keep the current assignments, title and badges. |
| Clear player | Vacate one slot at its current position. |
| New lineup | If there is content, request confirmation before replacing the draft. Offer a PNG download before clearing once export is available. Cancel keeps the current lineup. |

Show **Adjusted** beside the preset when positions differ from the preset. Swapping two players without moving the slots leaves the shape unchanged. Reset removes the adjusted indicator.

## Touch and keyboard

- Begin a drag only on a marker, after about 6 CSS pixels of movement. Preserve scrolling from open grass. A pointer leaving the pitch during a drag must never lose a player.
- Tab through all positions in a stable football order. Enter or Space opens a slot. Arrow keys nudge a focused shirt. Provide an accessible way to select a swap destination, such as a **Swap with** list in the editor. Avoid trapping normal text-field keystrokes.
- Give each marker an accessible name including the position and the full player name or vacancy. Announce a swap and save failures. Make focus visually distinct from selection.
- On a phone, keep the active input and next action reachable when the keyboard opens. Allow the sheet to scroll. Restore focus when the sheet closes.

## Save and download

Persist one draft in the same browser and origin. Save valid field edits and completed moves. Refreshing should recover the last valid edit. Do not save an in-progress drag. Show **Saved on this device** only after a successful write. If storage is unavailable, keep the in-memory session usable and show **Draft unavailable. Your changes are only available in this tab.** Once PNG export is available, offer a download as a backup.

Enable **Download PNG** once the lineup has at least one named player. Hide vacancies, the selection treatment, action buttons and guidance in the downloaded graphic. A failed download should preserve the editor state and offer a retry. The exported PNG is a picture and cannot restore a draft.

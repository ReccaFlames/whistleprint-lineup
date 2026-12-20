# Oprawa · Review sheet

Use a disposable local browser profile. Record the revision, browser, viewport, operating system and checks performed. Use **Pass**, **Fail** or **Unverified** for each case. Link evidence for a pass and give reproduction steps for a failure.

## One lineup for the comparisons

Start in Professional with the title `Kraków XI` and the unmodified 4-3-3. Use the same players throughout the comparisons.

| Line | Left to right |
| --- | --- |
| Forwards | Silva 11 · Kowalski 9 · Saka 7 |
| Midfield | Martin 8 · Nowak 6 · Rossi 10 |
| Defence | Lopez 3 · Klein 4 · Mazur 5 · empty RB |
| Goal | Weber 1 |

Select Nowak for the [desktop](references/Oprawa-Desktop.png) and [mobile](references/Oprawa-Mobile.png) comparison. Leave right back empty for the partial export. Fill RB with Lis 2 and select the keeper for the [finished poster](references/Oprawa-Ultras.png) comparison. Compare player identity, role, proportions and typography. Preserve the actual preset anchors even where the illustration staggers its rows.

Make a second run with a custom winger position, one club, a country flag, a player without a number, a duplicate display name, `Łukasz`, `Błaszczykowski` and `A & B`. Use the working editor's own limits. Capture the saved title, player and slot IDs, badges, assignment, formation, adjusted flag and exact stored coordinates before switching.

## Phases 0–1 · Guard existing behaviour

- [ ] **P1** Compare Professional light and dark plus Uniwersum before and after extending the selector. Open the two real PNG files. Check titles, flags, logos, marker artwork and formation handling.
- [ ] **P2** Start from a previously saved XI. With a missing or unknown style preference, Professional opens and the XI survives. A preference write failure affects only persistence of the style.
- [ ] **P3** Change a formation, switch styles and undo. Confirm the previous positions return. Ensure a style change alone does not clear selection or start a fresh draft.

## Phase 2 · Numeric checks

Apply the forward transform, then its inverse. Use a small numerical tolerance, for example 0.0001 percentage points. Check the same path from browser input at two rendered sizes. These are geometry probes. Rectangle corners describe the field, not legal centres for a whole pennant.

| Stored x, y (%) | Poster X, Y | Purpose |
| --- | --- | --- |
| 0, 0 | 42, 354 | Top left boundary |
| 100, 100 | 1038, 1250 | Bottom right boundary |
| 50, 50 | 540, 802 | Field centre |
| 18, 17 | 221.28, 506.32 | Left winger in 4-3-3 |
| 50, 42 | 540, 730.32 | Middle of the midfield row |
| 86, 67 | 898.56, 954.32 | Right back in 4-3-3 |
| 50, 88 | 540, 1142.48 | Goalkeeper |

- [ ] **G1** The field centre falls below the poster's midpoint. On a 400 × 500 drawing it maps to approximately (200, 297.04). On a 358 × 447.5 drawing it maps to (179, 265.85), measured from the drawing origin.
- [ ] **G2** Start a drag off-centre. The marker stays under the grab point on both desktop and phone. No jump occurs when releasing or exporting. Resizing changes no stored coordinate.
- [ ] **G3** Move to each edge, toward the lights and toward the footer. The complete marker remains visible and the decorations never become targets. Escape and pointer cancellation restore the original state.

## Phase 3 · Editor

- [ ] **E1** Switch Professional → Oprawa → Uniwersum → Oprawa → Professional. The title field disappears only in Oprawa. Its original value returns. Compare the recorded data without relying on a screenshot. Test another switch midway through a player edit.
- [ ] **E2** Check 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 3-4-2-1 and 3-4-3. Inspect five adjacent labels and both close midfield pairs in 3-4-2-1. Compare existing styles if a constraint predates this change.
- [ ] **E3** Swap an outfield player into goal and back. Gold stays at GK. Player names, numbers and badges travel with their occupants. Test the swap control, drag, keyboard nudge, Shift plus arrow, clear, next empty, reset and formation undo.
- [ ] **E4** Check 1440 × 936, 390 × 844, 320 px and both sides of the 959 px breakpoint. All three options fit, have accessible names and show keyboard focus. Input, badge picker, mobile sheet, confirmation dialog and scroll remain usable. Check focus return after closing the sheet.
- [ ] **E5** Check high contrast, 200% zoom, long names, no number, 7, 10 and 99. A new lineup follows the existing confirmation flow. Cancelling leaves the XI and preference intact.

## Phases 4–5 · Downloads and release

- [ ] **X1** Export the partial XI while Nowak is selected. Open the PNG and count ten normal pennants. No shirt, vacancy, selected strip, brackets, title, focus ring, UI or drag ghost appears.
- [ ] **X2** Fill RB and export while the keeper is selected. Verify exactly 1080 × 1350 pixels, one ULTRAS stand, ten red pennants, one gold keeper, eleven names, correct numbers, one footer wordmark and one 4-3-3 label.
- [ ] **X3** Export after a free drag. Confirm the PNG follows the committed position, follows the adjusted-formation policy and contains no hidden title in the image or filename. Now export Professional and Uniwersum. Check their original title, framing and branding.
- [ ] **X4** Delay fonts or artwork, request download, then change style. The pending file remains coherent with the initiating style. Download again after the first completes. Verify that only the second file changes style.
- [ ] **X5** Simulate one missing badge and one missing essential resource separately. Confirm badge omission feedback in the first case and a recoverable export error in the second. Retry without re-entering the XI.
- [ ] **X6** Reload with Oprawa selected. Verify the draft, preference and badge assignments. Confirm the first render of an unrelated style avoids the heavy Oprawa background. Check the production preview network log for failed assets and third-party requests.

### Local check sequence

Use the package manager and scripts in the current checkout. At `5f1785a` the project uses npm. For a fresh checkout without dependencies use `npm ci`. Use `npm run dev` during work. Before release, run the following from the repository root.

```bash
npm run lint
npm run build
npm run preview
```

Run any test script added since the reviewed revision. Open the preview URL printed in the terminal. Keep the dev server and production preview results distinct. Attach screenshots and downloaded PNGs to the local review, then list any unverified browser or device cases. Do not mark the feature ready solely because the build passed.

---
name: review-lineup-style
description: Review or regression-test a Whistleprint lineup style or pull request. Use for visual QA, switching styles, draft compatibility, pointer and keyboard movement, mobile editing and downloaded PNG parity.
---

# Review a lineup style

Review the requested diff and brief. Default to reporting findings. Apply fixes only when requested. Use an isolated local session with disposable test data. Leave the user's real draft and deployed site alone.

## Establish evidence

Read repository instructions, changed files, approved references and package scripts. Identify the baseline, target style and other supported styles. Run available checks within scope. Record the actual commands and outcomes. Separate a code inference from a runtime observation.

## Reuse one lineup across comparisons

1. Start with an older draft, a distinctive title and a custom position. Include the same name twice, accented text, a long surname, an optional blank number, a two-digit number, a crest and a flag when supported. Leave one position empty. Record IDs, assignments, coordinates, title and formation.
2. Switch through every style and back, including a change during an edit. Compare the recorded data. Check selection and undo before reload, then verify only persistent state after reload. Exercise unavailable storage and an unrecognised preference without changing the saved XI.
3. Exercise every preset. Check the densest rows, long names, badge spacing, field edges, tap versus drag, swap with keeper, drag cancellation, keyboard movement, reset and formation undo. Check forward and inverse mapping at two off-centre points. Repeat at a second viewport size.
4. Inspect the editor at desktop, phone and compact widths. Check selector names, touch targets, text zoom, focus return, sheet scrolling, contrast and the software keyboard where available. Check the other styles for CSS leaks.
5. Download the same partial and complete lineup in each style. Open the saved file. Compare dimensions, occupied slots, keeper treatment, badges, name fitting, framing, branding and title policy. Ensure temporary controls are absent. Test an immediate style switch during download, a second download, delayed fonts, one missing optional asset and a missing essential resource.
6. Verify the production build with a cold load. Check network requests for unneeded theme art, remote dependencies and missing assets. Compare the results with the style-specific release criteria.

## Report

Lead with reproducible findings ordered by user impact. For each, include the path or symbol, steps, expected result, observed result and evidence. Mark each check **passed**, **failed** or **unverified**. If the browser or a script is unavailable, supply the precise next manual check. Never claim a visual pass from type checking alone. Finish with release risks and a recommendation.

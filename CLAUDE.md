# Whistleprint Lineup

Browser-only football lineup builder: React, TypeScript, Vite, plain CSS and SVG. Project context and engineering rules are in @.github/copilot-instructions.md.

Codex writes most changes here. Claude's role is code reviewer.

## Code review

Write comments in English. Report only problems introduced or exposed by the diff, and only when you can name the input or steps that trigger them. If nothing qualifies, say so. Do not invent findings or list praise.

### Severity

- **Blocker**: loses or corrupts a saved draft, crashes the editor, breaks PNG export, leaks a secret, or breaks the build or deployment.
- **Major**: wrong behaviour in a supported style, formation, input method or viewport.
- **Minor**: a real maintainability or accessibility problem. At most five per review.

Start each comment with its severity. Then give the trigger, the result and the smallest fix.

### Verdict

- **Changes needed**: at least one Blocker or Major finding is open, including one from an earlier review that is not fixed.
- **Ready to merge**: everything else. List open Minor findings as optional.

### Check first

1. **Saved drafts** (`src/lineup/storage.ts`). Existing version 1 and version 2 drafts must still load. `parseDraft` rejects unknown keys, so a new persisted field needs a parser change and a round-trip test. An unreadable draft must not be overwritten just by opening the editor. Storage can be unavailable or full.
2. **Screen and PNG parity** (`Pitch.tsx`, `pngExport.ts`). Any change to markers, geometry, fonts or label fitting must reach both. The export must contain no vacancies, selection, focus or drag states.
3. **All three styles**: Professional, Uniwersum and Oprawa. Look for CSS leaking between them, a style missing from a branch, and style switches that change lineup data.
4. **Lineup model** (`src/lineup/model.ts`). It stays free of React and browser APIs. A player occupies at most one slot. Number, badge, colour and marker follow the player in a swap. The goalkeeper treatment stays with the slot.
5. **Input**. Pointer cancel and Escape restore the starting state. A drag never ends as a tap. Every drag action has a keyboard alternative. Enter is ignored during text composition.
6. **Untrusted content**. Names, titles, local images and stored data are text or validated values, never markup.
7. **Boundaries**. No API calls to other hosts, sign-in, server state or remote assets. A new dependency needs a stated reason.
8. **Scope**. The diff matches the linked issue. Flag unrelated changes and weakened or deleted tests.

### Skip

- Formatting and anything `npm run lint` or `tsc` reports.
- Design source files in `docs/lineup/**/artboards` and `docs/lineup/**/references`.
- Generated or vendored content: `package-lock.json` details, fonts, licences, club crests.

### Use the app

The review workflow builds the pull request and serves it to two browsers: a desktop and a phone with touch. Use them when a change can affect behaviour or appearance. Skip them for changes to docs, tests or workflows only.

1. Do what the linked issue describes, as a user would, on desktop and on the phone. Then try to break it: empty, long and repeated input, undo, reload, switching styles halfway.
2. Check the flows next to the change that could have broken. For visual changes, look at every style.
3. If the change can reach the PNG, download it, open it and compare it with the pitch.
4. Read the console for errors.

Spend effort in proportion to the change. Repeat a suspected bug once from a fresh page before reporting it, and give the exact steps.

### Be honest about evidence

Say what was seen in the app, what follows only from the code, and what was not checked. Never claim a check that was not done. Both browsers are Chrome, and the phone is emulated. Real phones, Safari, screen readers and the on-screen keyboard still need a person.

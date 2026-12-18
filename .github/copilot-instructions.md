# Whistleprint Lineup

This repository contains one browser-based football lineup builder. Use English for project files, UI copy and tests. The owner develops locally and will host the static build at the root of lineup.whistleprint.dev.

## Context

- Start with [the design brief](../docs/lineup/README.md) and [the requested milestone](../docs/lineup/milestones.md). Read the relevant [interaction rules](../docs/lineup/interactions.md), [visual specification](../docs/lineup/visual-design.md) and [technical design](../docs/lineup/technical-design.md).
- Use [the asset guide](../docs/lineup/brand-guide.md) and the original files in docs/lineup/brand for the Whistleprint wordmark, compact mark, favicon and Inter font. Preserve logo paths, aspect ratio and colours. The logo uses #D73F23. Actions use #FF5C35. Use the supplied dark wordmark on dark backgrounds.
- Review the PNGs in docs/lineup/references visually. The SVGs in artboards are editable mockups with large embedded resources. Keep mockups out of the shipped application. Reuse individual assets from brand and artwork. Translate the relevant styles in brand/style.css into the lineup's styles, leaving out the football website's landing page layout and pitch masks.
- Work on the requested milestone. For planning requests, identify the files, decisions and checks before making any changes. Keep unrelated work out of the diff.

## Engineering

- Keep the generated React, TypeScript, Vite and npm setup. Use the existing lint tool. Prefer ordinary CSS, React state, native pointer events and SVG. Explain the value of any new dependency.
- Keep positions relative to the pitch. Separate player identity from formation slots. Use the same geometry for the interactive pitch and the PNG. Support mouse, touch and keyboard.
- Keep names and one versioned draft in this browser. Bundle visual assets locally. The product needs no sign-in, API calls, server persistence or secrets.
- Preserve the independent Whistleprint website and Football API. The deployment target uses the default root path. Deployment and DNS work are outside the editor milestones.

## Verification

Inspect package.json for the actual scripts. Use `npm ci` for a clean install from the committed lockfile and `npm run dev` for local work. Run `npm run lint` and `npm run build` after code changes. Run relevant tests where available. For visual work, check a desktop and a phone viewport. Report only checks performed and name any remaining manual checks.

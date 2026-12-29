# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Mobile drag regression check

After `npm ci`, run `npm test`. The mobile drag test starts its own local Vite
server and a fresh Chromium session when Playwright is installed. It checks
dragging a player to goalkeeper from both the artwork and the nameplate in
Professional, Uniwersum and Oprawa. Without Playwright the test reports a skip,
including in the default CI environment.

To require all six cases locally, run these commands from the repository root
in a POSIX shell. They install Playwright outside the project.

```sh
tools_dir=$(mktemp -d)
npm install --prefix "$tools_dir" playwright
"$tools_dir/node_modules/.bin/playwright" install chromium
NODE_PATH="$tools_dir/node_modules" REQUIRE_MOBILE_DRAG=1 node --test tests/mobile-drag.test.mjs
```

With Playwright already available, run just the last command using its
`node_modules` directory. Set `CHROMIUM_EXECUTABLE_PATH` to use an existing
Chromium executable. The required check fails if Playwright or Chromium is missing.

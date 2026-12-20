import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let server
let App

before(async () => {
  server = await createServer({
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true },
  })
  ;({ default: App } = await server.ssrLoadModule('/src/App.tsx'))
})

after(async () => {
  await server?.close()
})

test('Uniwersum keeps the dark wordmark when the OS prefers dark mode', () => {
  const previousWindow = globalThis.window
  const previousDocument = globalThis.document
  globalThis.window = {
    location: { search: '' },
    localStorage: {
      getItem: (key) =>
        key === 'whistleprint.lineup.style.v1' ? 'uniwersum' : null,
      setItem() {},
    },
  }
  globalThis.document = {
    createElement: () => ({ getContext: () => null }),
  }

  try {
    const markup = renderToStaticMarkup(React.createElement(App))
    const logoPicture = markup.match(
      /<picture class="brand-logo">[\s\S]*?<\/picture>/,
    )?.[0]

    assert.ok(logoPicture, 'the brand logo should be rendered')
    assert.match(logoPicture, /whistleprint-logo\.svg/)
    assert.doesNotMatch(
      logoPicture,
      /whistleprint-logo-dark\.svg/,
      'Uniwersum must not offer the ivory wordmark on its light background',
    )
  } finally {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
    if (previousDocument === undefined) delete globalThis.document
    else globalThis.document = previousDocument
  }
})

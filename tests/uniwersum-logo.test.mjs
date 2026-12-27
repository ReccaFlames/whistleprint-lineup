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

function renderAppWithStyle(style) {
  const previousWindow = globalThis.window
  const previousDocument = globalThis.document
  globalThis.window = {
    location: { search: '' },
    localStorage: {
      getItem: (key) => (key === 'whistleprint.lineup.style.v1' ? style : null),
      setItem() {},
    },
  }
  globalThis.document = {
    createElement: () => ({ getContext: () => null }),
  }

  try {
    return renderToStaticMarkup(React.createElement(App))
  } finally {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
    if (previousDocument === undefined) delete globalThis.document
    else globalThis.document = previousDocument
  }
}

function getStyleOptionIcon(markup, value) {
  const option = [...markup.matchAll(/<label class="([^"]*)">([\s\S]*?)<\/label>/g)]
    .find((match) => match[2].includes(`value="${value}"`))
  assert.ok(option, `the ${value} style option should be rendered`)
  const src = option[2].match(/<img src="([^"]+)"/)?.[1]
  assert.ok(src, `the ${value} style option should have an icon`)
  return { className: option[1], src }
}

test('Uniwersum keeps the dark wordmark when the OS prefers dark mode', () => {
  const markup = renderAppWithStyle('uniwersum')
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
})

test('each Uniwersum vacancy has a circular hit target covering the artwork', () => {
  const markers = renderAppWithStyle('uniwersum')
    .split(/<g [^>]*data-slot-id=/)
    .slice(1)
  assert.equal(markers.length, 11)

  for (const marker of markers) {
    const artwork = marker.match(/<image [^>]*class="uniwersum-vacancy"[^>]*>/)?.[0]
    const target = marker.match(/<circle [^>]*>/)?.[0]
    assert.ok(artwork && target, 'the marker needs a hit target beyond its text')
    assert.match(target, /fill="transparent"/)
    assert.doesNotMatch(target, /pointer-events="none"/)
    const radius = Number(target.match(/ r="([\d.]+)"/)?.[1])
    const width = Number(artwork.match(/ width="([\d.]+)"/)?.[1])
    assert.ok(radius > 0)
    assert.equal(radius * 2, width)
  }
})

test('the active Oprawa option retains its flag icon', () => {
  const active = getStyleOptionIcon(renderAppWithStyle('oprawa'), 'oprawa')
  const inactive = getStyleOptionIcon(
    renderAppWithStyle('professional'),
    'oprawa',
  )

  assert.match(active.className, /is-active/)
  assert.equal(
    active.src,
    inactive.src,
    'selecting Oprawa should not replace its flag with the generic checkmark',
  )
})

test('each empty Oprawa position has a hit target covering its artwork and role', () => {
  const markers = renderAppWithStyle('oprawa')
    .split(/<g [^>]*data-slot-id=/)
    .slice(1)
  assert.equal(markers.length, 11)

  for (const marker of markers) {
    const target = marker.match(/<rect [^>]*fill="transparent"[^>]*>/)?.[0]
    assert.ok(target, 'empty Oprawa marker needs a pointer target')
    const bounds = Object.fromEntries(
      [...target.matchAll(/ (x|y|width|height)="([-\d.]+)"/g)].map(
        ([, name, value]) => [name, Number(value)],
      ),
    )
    assert.ok(bounds.x <= -22 && bounds.x + bounds.width >= 22)
    assert.ok(bounds.y <= -24 && bounds.y + bounds.height >= 30)
  }
})

test('empty Oprawa roles have a cream backdrop above the pitch artwork', () => {
  const markers = renderAppWithStyle('oprawa')
    .split(/<g [^>]*data-slot-id=/)
    .slice(1)
  assert.equal(markers.length, 11)

  for (const marker of markers) {
    assert.match(
      marker,
      /<image [^>]*class="oprawa-vacancy"[^>]*>.*<rect [^>]*fill="#F6E8CC"[^>]*>.*<text [^>]*class="oprawa-vacant-role"/s,
    )
  }
})

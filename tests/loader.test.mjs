import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

function checkLoader(html, label) {
  assert.equal(html.match(/role="status"/g)?.length, 1)
  assert.equal(html.split(label).length, 2)
  assert.match(html, /<source media="\(prefers-reduced-motion: reduce\)"[^>]*whistleprint-mark\.svg/)
  assert.match(html, /<img [^>]*whistleprint-loader\.svg[^>]*alt=""/)
}

test('the initial page has a branded loading status before React mounts', async () => {
  const html = await readFile('index.html', 'utf8')
  checkLoader(html, 'Loading lineup…')
  assert.match(html, /wp-loader__wordmark/)
})

test('the compact whistle exposes one message and no wordmark', async (t) => {
  const server = await createServer({ server: { middlewareMode: true, ws: false } })
  t.after(() => server.close())
  const { LoadingMark } = await server.ssrLoadModule('/src/whistleprint-loader/index.tsx')
  const label = 'Loading club catalogue…'
  const html = renderToStaticMarkup(React.createElement(LoadingMark, { label }))
  checkLoader(html, label)
  assert.doesNotMatch(html, /wp-loader__wordmark|tabindex/i)
})

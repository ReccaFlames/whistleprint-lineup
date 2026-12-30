import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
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

test('startup failures replace the loader with recovery instructions', async (t) => {
  const require = createRequire(import.meta.url)
  try {
    require.resolve('playwright')
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error
    return t.skip('Playwright unavailable. See README.md for browser setup.')
  }

  const browser = await require('playwright').chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
  })
  t.after(() => browser.close())

  for (const mode of ['blocked', 'render', 'disabled']) {
    const page = await browser.newPage({ javaScriptEnabled: mode !== 'disabled' })
    await page.route('**/*', (route) => {
      const path = new URL(route.request().url()).pathname
      if (path === '/') return route.fulfill({ path: 'index.html' })
      if (path === '/src/whistleprint-loader/loader.css') {
        return route.fulfill({ path: 'src/whistleprint-loader/loader.css' })
      }
      if (mode === 'render' && path === '/src/main.tsx') {
        return route.fulfill({
          contentType: 'text/javascript',
          body: "document.getElementById('root').replaceChildren(); throw Error('render failed')",
        })
      }
      return route.abort()
    })
    await page.goto('http://localhost/')
    assert.equal(await page.locator('.wp-startup').isVisible(), false, mode)
    assert.match(await page.locator('body').innerText(),
      mode === 'disabled' ? /Enable JavaScript/ : /The editor could not start/)
    await page.close()
  }
})

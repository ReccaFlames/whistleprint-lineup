import assert from 'node:assert/strict'

// Call with a fresh Playwright Chromium page (390 × 844, isMobile and
// hasTouch enabled) and the editor URL. No browser dependency in npm test.
// Synthetic DOM pointer events alone cannot reproduce browser scroll takeover.
export async function checkMobileDrag(page, url) {
  const session = await page.context().newCDPSession(page)
  const key = 'whistleprint.lineup.v1'
  await page.goto(url)
  for (const style of ['professional', 'uniwersum', 'oprawa']) {
    for (const selector of ['.player-shirt, .oprawa-pennant', '.player-nameplate']) {
      await page.evaluate(({ style, key }) => {
        localStorage.setItem('whistleprint.lineup.style.v1', style)
        localStorage.setItem(key, JSON.stringify({
          version: 2,
          lineup: {
            title: '', formation: '4-3-3', positions: {},
            players: { lcb: { id: 'a', name: 'Riley', number: '11' } },
          },
        }))
      }, { style, key })
      await page.reload()
      const source = page.locator('[data-slot-id="lcb"]').locator(selector)
      const target = page.locator('[data-slot-id="gk"]')
      await source.scrollIntoViewIfNeeded()
      const box = await source.boundingBox()
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      const [endX, endY] = await target.evaluate((marker) => {
        const point = new DOMPoint(0, 0).matrixTransform(marker.getScreenCTM())
        return [point.x, point.y]
      })
      for (let step = 0; step <= 10; step++) {
        await session.send('Input.dispatchTouchEvent', {
          type: step ? 'touchMove' : 'touchStart',
          touchPoints: [{
            x: x + (endX - x) * step / 10,
            y: y + (endY - y) * step / 10,
          }],
        })
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await target.locator('.player-shirt, .oprawa-pennant').waitFor({ timeout: 3000 })
      assert.match(await target.getAttribute('aria-label'), /Riley, number 11/, style + selector)
    }
  }
  await session.detach()
}

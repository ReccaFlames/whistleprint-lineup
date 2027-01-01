import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

// Capture browser handoffs without writing to the system clipboard or sharing externally.
export async function checkImageActions(page, url) {
  await page.addInitScript(() => {
    const capture = async (blob) => {
      const reader = new FileReader()
      const done = new Promise((resolve) => { reader.onload = () => resolve(reader.result) })
      reader.readAsDataURL(blob)
      window.lastImage = await done
    }
    const supported = !location.search.includes('unsupported')
    Object.defineProperty(navigator, 'clipboard', { value: supported ? {
      async write([item]) {
        if (window.deny) throw new DOMException('Denied', 'NotAllowedError')
        await capture(await item.getType('image/png'))
      },
    } : undefined })
    navigator.canShare = ({ files }) => supported && files[0].type === 'image/png'
    navigator.share = async ({ files }) => {
      if (window.expireShare) {
        window.expireShare = false
        window.prepared = files[0]
        throw new DOMException('Activation expired', 'NotAllowedError')
      }
      window.sameFile = files[0] === window.prepared
      window.inClick = window.clickActive
      if (window.cancelShare) throw new DOMException('Cancelled', 'AbortError')
      window.sharedName = files[0].name
      await capture(files[0])
    }
  })
  await page.goto(url, { waitUntil: 'networkidle' })
  const download = page.locator('.download-button')
  const copy = page.getByRole('button', { name: 'Copy image' })
  const share = page.getByRole('button', { name: 'Share', exact: true })
  const [file] = await Promise.all([page.waitForEvent('download'), download.click()])
  const png = (await readFile(await file.path())).toString('base64')
  const notice = page.locator('.download-notice')
  await notice.locator('button').first().click()
  await copy.press('Enter')
  await notice.getByText('Image copied').waitFor()
  assert.ok(await copy.evaluate((el) => el === document.activeElement))
  assert.equal(await notice.count(), 1)
  assert.ok(await page.evaluate((data) => window.lastImage === data, 'data:image/png;base64,' + png))
  await notice.locator('button').click()
  await page.evaluate(() => { window.lastImage = null })
  await share.tap()
  await notice.getByText('Image shared').waitFor()
  assert.equal(await page.evaluate(() => window.sharedName), file.suggestedFilename())
  assert.ok(await page.evaluate((data) => window.lastImage === data, 'data:image/png;base64,' + png))
  await notice.locator('button').click()
  await page.evaluate(() => {
    window.expireShare = true
    document.addEventListener('click', () => {
      window.clickActive = true
      setTimeout(() => { window.clickActive = false }, 0)
    }, true)
  })
  await share.press('Enter')
  await notice.getByText(/Tap Share again/).waitFor()
  assert.ok(await share.evaluate((el) => el === document.activeElement))
  await share.press('Enter')
  await notice.getByText('Image shared').waitFor()
  assert.ok(await page.evaluate(() => window.sameFile && window.inClick))
  assert.ok(await share.evaluate((el) => el === document.activeElement))
  await notice.locator('button').click()
  await page.evaluate(() => { window.cancelShare = true })
  await share.tap()
  await page.waitForFunction(() => !document.querySelector('.download-button').disabled)
  assert.equal(await notice.count(), 0)
  await page.evaluate(() => { window.deny = true })
  await copy.click()
  await notice.getByText(/Permission denied/).waitFor()
  await page.goto(url + '?unsupported')
  await download.waitFor()
  assert.equal(await page.locator('.image-actions').count(), 0)
  assert.ok(await download.isEnabled())
}

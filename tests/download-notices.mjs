import assert from 'node:assert/strict'

export async function checkDownloadNotices(page, url) {
  await page.goto(url, { waitUntil: 'networkidle' })
  const trigger = page.locator('.download-button')
  const cards = page.locator('.download-notice')
  const close = page.getByRole('button', { name: 'Dismiss download notification' })
  const title = page.locator('#lineup-title')
  const pitchTop = async () => (await page.locator('.pitch').boundingBox()).y

  async function download(button) {
    const [file] = await Promise.all([page.waitForEvent('download'), button.click()])
    await cards.first().getByText(file.suggestedFilename(), { exact: true }).waitFor()
    return file.suggestedFilename()
  }

  await title.fill('First')
  const y = await pitchTop()
  await download(trigger)
  assert.equal(await pitchTop(), y)
  await download(trigger)
  assert.equal(await cards.count(), 1)
  for (const name of ['Second', 'Third', 'Fourth']) {
    await title.fill(name)
    await download(trigger)
  }
  assert.equal(await cards.count(), 3)
  assert.equal(await close.count(), 1)
  await close.tap()
  assert.equal(await cards.count(), 2)
  await close.first().press('Enter')
  assert.ok(await close.first().evaluate((el) => el === document.activeElement))
  await close.first().press('Space')
  assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  await page.getByRole('button', { name: 'New lineup', exact: true }).click()
  const dialog = page.locator('.new-lineup-dialog')
  await download(dialog.locator('.download-before-clear'))
  await dialog.locator('.download-notice button').tap()
  assert.equal(await dialog.isVisible(), true)
  await download(dialog.locator('.download-before-clear'))
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(await cards.count(), 0)
  assert.equal(await title.inputValue(), 'Fourth')
}

// Hold the final canvas callback until the active download surface has changed.
export async function checkPendingDownload(page, url) {
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.locator('#lineup-title').fill('Pending')
  const holdExport = () => page.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob
    HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
      window.finishExport = (fail) => {
        delete window.finishExport
        HTMLCanvasElement.prototype.toBlob = original
        if (fail) callback(null)
        else original.call(this, callback, ...args)
      }
    }
  })
  const main = page.locator('.download-button')
  const dialog = page.locator('.new-lineup-dialog')
  const inside = dialog.locator('.download-before-clear')
  await holdExport()
  await main.click()
  await page.waitForFunction(() => window.finishExport !== undefined)
  await page.locator('.app-shell').getByRole('button', { name: 'New lineup', exact: true }).click()
  await dialog.waitFor()
  await page.evaluate(() => window.finishExport(false))
  await dialog.locator('[data-kind="success"] button').press('Enter')
  assert.ok(await inside.evaluate((button) => button === document.activeElement))

  await holdExport()
  await inside.click()
  await page.waitForFunction(() => window.finishExport !== undefined)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await page.evaluate(() => window.finishExport(true))
  await page.locator('[data-kind="error"] button').press('Space')
  assert.ok(await main.evaluate((button) => button === document.activeElement))
}

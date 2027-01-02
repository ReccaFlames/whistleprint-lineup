import assert from 'node:assert/strict'

export async function checkSaves(page, url, touch) {
  await page.goto(url)
  const key = 'whistleprint.lineup.v1'
  const original = {
    version: 2,
    lineup: {
      title: 'Prediction', formation: '4-4-2', positions: { gk: { x: 46, y: 87 } },
      players: { gk: { id: 'one', name: 'Keeper', marker: 'photo' } },
    },
  }
  const images = await page.evaluate(({ key, original }) => {
    localStorage.clear()
    const photos = JSON.stringify({ one: document.createElement('canvas').toDataURL() })
    localStorage.setItem(key, JSON.stringify(original))
    localStorage.setItem(key + '.images', photos)
    localStorage.setItem('whistleprint.lineup.style.v1', 'uniwersum')
    return photos
  }, { key, original })
  await page.reload({ waitUntil: 'networkidle' })
  const title = page.locator('#lineup-title')
  const button = (name, root = page) => root.getByRole('button', { name, exact: true })
  const activate = item => touch ? item.tap() : item.click()
  const card = name => page.locator('.save-library article').filter({ has: page.locator('strong', { hasText: name }) })
  const answer = value => page.once('dialog', dialog => value === false ? dialog.dismiss() : dialog.accept(value))

  assert.equal(await title.inputValue(), 'Prediction')
  await activate(button('Saved lineups'))
  await page.getByLabel('Save name').fill('First')
  await button('Save new').press('Enter')
  assert.match(await card('First').innerText(), /Keeper/)
  answer('Second')
  await activate(button('Duplicate', card('First')))
  answer('Renamed')
  await activate(button('Rename', card('Second')))
  await page.keyboard.press('Escape')
  await title.fill('Changed')
  await activate(button('Saved lineups'))
  answer(false)
  await activate(button('Open', card('First')))
  assert.equal(await title.inputValue(), 'Changed')
  answer()
  await activate(button('Update', card('Renamed')))
  assert.match(await card('Renamed').innerText(), /Changed/)
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError') }
  })
  answer()
  await activate(button('Update', card('First')))
  await page.locator('.save-library [role=alert]').waitFor()
  await page.evaluate(key => {
    localStorage.removeItem(key)
    localStorage.removeItem(key + '.images')
    localStorage.removeItem('whistleprint.lineup.style.v1')
  }, key)
  await page.reload({ waitUntil: 'networkidle' })
  await activate(button('Saved lineups'))
  answer(false)
  await activate(button('Delete', card('Renamed')))
  assert.equal(await card('Renamed').count(), 1)
  answer()
  await activate(button('Delete', card('Renamed')))
  assert.equal(await card('Renamed').count(), 0)
  answer()
  await activate(button('Open', card('First')))
  assert.equal(await title.inputValue(), 'Prediction')
  assert.equal(await page.locator('.app-shell').getAttribute('data-style'), 'uniwersum')
  assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key), original)
  assert.equal(await page.evaluate(key => localStorage.getItem(key + '.images'), key), images)
}

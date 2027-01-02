import assert from 'node:assert/strict'

export async function checkShareLink(page, url, touch) {
  const button = name => page.getByRole('button', { name, exact: true })
  const activate = item => touch ? item.tap() : item.click()
  const draft = 'whistleprint.lineup.v1'
  const original = {
    title: 'Łódź & friends #1', formation: '4-4-2', positions: { gk: { x: 46, y: 87 } },
    outfieldColor: '#112233', goalkeeperColor: '#AABBCC', captainId: 'one',
    players: {
      gk: { id: 'one', name: 'Łukasz', number: '1', marker: 'photo' },
      lb: { id: 'two', name: 'Sam', shirtColor: '#FF0000', badge: { category: 'flag', id: 'pl' } },
    },
  }
  await page.goto(url)
  await page.evaluate(({ draft, original }) => {
    localStorage.setItem(draft, JSON.stringify({ version: 2, lineup: original }))
    localStorage.setItem(draft + '.images', JSON.stringify({ one: document.createElement('canvas').toDataURL() }))
    localStorage.setItem('whistleprint.lineup.style.v1', 'uniwersum')
  }, { draft, original })
  await page.reload({ waitUntil: 'networkidle' })
  await activate(button('Share link'))
  const dialog = page.locator('dialog[open]')
  assert.match(await dialog.innerText(), /local photos/)
  const link = await page.getByLabel('Lineup link').inputValue()
  assert.ok(link.startsWith(url + '#lineup=1.'))
  const data = JSON.parse(decodeURIComponent(link.split('#lineup=1.')[1]))
  delete original.players.gk.marker
  assert.deepEqual(data, { lineup: original, style: 'uniwersum' })
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: text => { window.link = text } } })
  })
  await button('Copy link').press('Enter')
  assert.equal(await page.evaluate(() => window.link), link)
  await Promise.all([page.waitForEvent('download'), activate(dialog.getByRole('button', { name: 'Download PNG' }))])
  const existing = JSON.stringify({ version: 2, lineup: { ...original, title: 'Local' } })
  await page.evaluate(({ draft, existing }) => {
    localStorage.setItem(draft, existing)
    localStorage.setItem('whistleprint.lineup.style.v1', 'professional')
  }, { draft, existing })
  await page.goto(link)
  await button('Edit a copy').waitFor()
  assert.ok(await page.locator('.pitch-frame').evaluate(node => node.inert))
  assert.equal(await page.locator('.player-replacement').count(), 0)
  assert.equal(await page.locator('.app-shell').getAttribute('data-style'), 'uniwersum')
  await activate(button('Edit a copy'))
  assert.equal(await page.locator('#lineup-title').inputValue(), original.title)
  await page.locator('#lineup-title').fill('Variation')
  await activate(button('Saved lineups'))
  await activate(button('Save new'))
  await page.locator('.save-library article strong', { hasText: 'Variation' }).waitFor()
  await activate(button('Close'))
  assert.equal(await page.evaluate(key => localStorage.getItem(key), draft), existing)
  await page.goto(link)
  await button('Edit a copy').waitFor()
  assert.equal(await page.locator('.shared-summary h1').innerText(), original.title)
  await activate(button('Return to editor'))
  assert.equal(await page.locator('#lineup-title').inputValue(), 'Local')
  for (const fragment of ['1.%zz', '2.abc', '1.' + 'x'.repeat(8192),
    '1.' + encodeURIComponent(JSON.stringify({ ...data, lineup: { ...original, formation: 'unknown' } }))]) {
    await page.goto(url + '#lineup=' + fragment)
    await page.getByText('Cannot open this lineup').waitFor()
    assert.equal(await page.locator('.pitch-frame').count(), 0)
    await activate(page.getByRole('link', { name: 'Return to editor' }))
    assert.equal(await page.locator('#lineup-title').inputValue(), 'Local')
  }
}

import assert from 'node:assert/strict'

export async function checkPlayerEntry(page, url) {
  await page.goto(url)
  const name = page.locator('#player-name')
  const number = page.locator('#player-number')
  const action = page.locator('.next-position-button')
  const search = page.locator('#badge-search')
  const role = page.locator('.player-role')
  const focused = (field) => field.evaluate((el) => el === document.activeElement)
  await page.locator('[data-slot-id=gk]').press('Enter')
  await name.fill('Keeper')
  await page.locator('#badge-label').click()
  await page.getByRole('button', { name: 'Club', exact: true }).click()
  await page.locator('.badge-result').first().waitFor()
  assert.ok(await action.evaluate((el) => {
    const box = el.getBoundingClientRect()
    return box.bottom <= innerHeight && el.contains(document.elementFromPoint(
      box.left + box.width / 2, box.top + box.height / 2,
    ))
  }))
  await search.fill('Chelsea')
  await search.press('Enter')
  assert.ok(await focused(search))
  assert.equal(await page.locator('.badge-result').first().getAttribute('aria-pressed'), 'true')
  assert.equal(await role.innerText(), 'GK')
  await number.fill('1')
  await number.press('Enter')
  assert.equal(await role.innerText(), 'LB')
  assert.ok(await focused(name))
  await name.fill('Left back')
  await name.press('Enter')
  assert.equal(await role.innerText(), 'LCB')
  assert.ok(await focused(name))
  await name.press('Escape')
  assert.equal(await name.count(), 0)
}

import assert from 'node:assert/strict'

export async function checkStyleSelector(page, url) {
  await page.goto(url)
  for (const selector of ['#formation', '.language-select']) {
    const arrow = await page.locator(selector).evaluate((select) => {
      const style = getComputedStyle(select)
      return [style.appearance, style.backgroundPositionX, parseFloat(style.paddingRight)]
    })
    assert.equal(arrow[0], 'none')
    assert.match(arrow[1], /12px/)
    assert.ok(arrow[2] >= 32)
  }
  const downloadColor = () => page.locator('.download-button').evaluate(
    button => getComputedStyle(button).backgroundColor,
  )
  const orange = 'rgb(233, 65, 34)'
  assert.equal(await downloadColor(), orange)
  const trigger = page.getByRole('button', { name: /^Lineup style/ })
  const menu = page.getByRole('menu')
  const shell = page.locator('.app-shell')
  await trigger.press('Enter')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Escape')
  assert.equal(await menu.count(), 0)
  assert.equal(await shell.getAttribute('data-style'), 'professional')
  assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  await trigger.tap()
  await page.locator('.brand-logo').tap()
  assert.equal(await menu.count(), 0)
  await trigger.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  assert.equal(await shell.getAttribute('data-style'), 'uniwersum')
  assert.ok(await trigger.evaluate((el) => el === document.activeElement))
  await trigger.tap()
  await page.getByRole('menuitemradio', { name: 'Oprawa' }).tap()
  await page.reload()
  assert.equal(await shell.getAttribute('data-style'), 'oprawa')
  assert.equal(await downloadColor(), orange)
  await trigger.tap()
  const selected = page.getByRole('menuitemradio', { checked: true })
  assert.equal(await selected.evaluate(button => getComputedStyle(button).backgroundColor), orange)
  await page.keyboard.press('Escape')
  await page.evaluate(() => localStorage.removeItem('whistleprint.lineup.style.v1'))
}

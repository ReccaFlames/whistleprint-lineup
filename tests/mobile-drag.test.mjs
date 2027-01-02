import { checkShareLink } from './share-link.mjs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { createServer } from 'vite'
import { checkSaves } from './saves.mjs'
import { checkMobileDrag } from './mobile-drag.mjs'
import { checkStyleSelector } from './style-selector.mjs'
import { checkDownloadNotices, checkPendingDownload } from './download-notices.mjs'
import { checkImageActions } from './image-actions.mjs'
import { checkLineupProgress } from './lineup-progress.mjs'
import { checkRecentBadges } from './recent-badges.mjs'
import { checkRoles } from './roles.mjs'
import { checkLanguage } from './language.mjs'
import { checkHistory } from './history.mjs'
import { checkPasteLineup } from './paste-lineup.mjs'
import { checkPlayerEntry } from './player-entry.mjs'

// Playwright can live outside the project via NODE_PATH. See README.md.
const require = createRequire(import.meta.url)
let skip = false
try {
  require.resolve('playwright')
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND' || process.env.REQUIRE_MOBILE_DRAG === '1') {
    throw error
  }
  skip = 'Playwright unavailable. See README.md for the mobile drag check.'
}

test('team roles, language switching, copy and share, player entry, PNG download notices, style selection, dismissal and touch dragging from artwork and nameplates in all five styles', { skip }, async (t) => {
  const { chromium } = require('playwright')
  const server = await createServer({
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, open: false },
  })
  t.after(() => server.close())
  await server.listen()
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
  })
  t.after(() => browser.close())
  for (const touch of [false, true]) {
    const savesPage = await browser.newPage({
      viewport: touch ? { width: 360, height: 800 } : { width: 1366, height: 920 },
      isMobile: touch, hasTouch: touch,
    })
    await checkSaves(savesPage, server.resolvedUrls.local[0], touch)
    await checkShareLink(savesPage, server.resolvedUrls.local[0], touch)
    await savesPage.close()
  }
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  await checkPasteLineup(page, server.resolvedUrls.local[0])
  await page.evaluate(() => localStorage.removeItem('whistleprint.lineup.v1'))
  await checkLineupProgress(page, server.resolvedUrls.local[0])
  await page.evaluate(() => localStorage.removeItem('whistleprint.lineup.v1'))
  await checkPlayerEntry(page, server.resolvedUrls.local[0])
  await page.evaluate(() => localStorage.removeItem('whistleprint.lineup.v1'))
  await checkDownloadNotices(page, server.resolvedUrls.local[0])
  await checkPendingDownload(page, server.resolvedUrls.local[0])
  await checkStyleSelector(page, server.resolvedUrls.local[0])
  await checkMobileDrag(page, server.resolvedUrls.local[0])
  const rolesPage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await checkRoles(rolesPage, server.resolvedUrls.local[0])
  await rolesPage.close()

  const languagePage = await browser.newPage({
    viewport: { width: 320, height: 760 },
    hasTouch: true,
    isMobile: true,
  })
  await checkLanguage(languagePage, server.resolvedUrls.local[0])
  await languagePage.close()

  const historyPage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await checkHistory(historyPage, server.resolvedUrls.local[0])

  const badgePage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  await checkRecentBadges(badgePage, server.resolvedUrls.local[0])
  const sharingPage = await browser.newPage({ hasTouch: true })
  await checkImageActions(sharingPage, server.resolvedUrls.local[0])
})

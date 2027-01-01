import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, ws: false },
})
after(() => server.close())
const { createEmptyLineup, assignRole, getRoleLegend, swapPlayers, toggleCaptain, clearPlayer } =
  await server.ssrLoadModule('/src/lineup/model.ts')
const { applyPlayers } = await server.ssrLoadModule('/src/lineup/paste.ts')
const { loadDraft, saveDraft } = await server.ssrLoadModule('/src/lineup/storage.ts')

function lineup() {
  const xi = createEmptyLineup()
  xi.players.lb = { id: 'a', name: 'Alex' }
  xi.players.st = { id: 'b', name: 'Alex', pitchLabel: 'A. Smith' }
  return xi
}

test('leadership is exclusive and independent of set pieces', () => {
  const xi = toggleCaptain(lineup(), 'lb')
  assert.equal(assignRole(xi, 'viceCaptainId', 'a'), xi)
  const vice = assignRole(xi, 'viceCaptainId', 'b')
  const taker = assignRole(assignRole(vice, 'cornersId', 'b'), 'penaltiesId', 'b')
  const promoted = toggleCaptain(taker, 'st')
  assert.equal(promoted.captainId, 'b')
  assert.equal(promoted.viceCaptainId, undefined)
  assert.equal(taker.viceCaptainId, 'b')
  assert.equal(promoted.cornersId, 'b')
  assert.equal(promoted.penaltiesId, 'b')
  assert.equal(assignRole(promoted, 'cornersId', 'a').cornersId, 'a')
  assert.equal(assignRole(promoted, 'penaltiesId', '').penaltiesId, undefined)
})

test('roles follow IDs through a swap and are removed on clear or paste', () => {
  const xi = assignRole(assignRole(lineup(), 'freeKicksId', 'b'), 'viceCaptainId', 'b')
  const swapped = swapPlayers(xi, 'st', 'lb')
  assert.equal(swapped.freeKicksId, swapped.players.lb.id)
  assert.deepEqual(getRoleLegend(swapped, s => s), [])
  const shown = { ...swapped, showRoleLegend: true }
  assert.deepEqual(getRoleLegend(shown, s => s), [
    { label: 'Vice-captain', name: 'A. Smith' },
    { label: 'Free kicks', name: 'A. Smith' },
  ])
  assert.equal(clearPlayer(shown, 'st').freeKicksId, 'b')
  assert.deepEqual(getRoleLegend(clearPlayer(shown, 'lb'), s => s), [])
  const pasted = applyPlayers(shown, [{ slot: 'lb', entry: { name: 'Alex' } }])
  assert.equal(pasted.freeKicksId, undefined)
  assert.equal(pasted.viceCaptainId, undefined)
})

test('saved roles must refer to existing players and respect captain exclusivity', (t) => {
  const data = new Map()
  globalThis.window = { localStorage: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  } }
  t.after(() => { delete globalThis.window })
  const xi = { ...lineup(), captainId: 'a', viceCaptainId: 'b', cornersId: 'b', showRoleLegend: true }
  assert.ok(saveDraft(xi))
  assert.deepEqual(loadDraft().lineup, xi)
  for (const invalid of [{ viceCaptainId: 'a' }, { cornersId: 'missing' }, { showRoleLegend: 1 }]) {
    const draft = { version: 2, lineup: { ...xi, ...invalid } }
    data.set('whistleprint.lineup.v1', JSON.stringify(draft))
    assert.equal(loadDraft().status, 'recovery-error')
  }
})

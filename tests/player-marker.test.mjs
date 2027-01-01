import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, ws: false },
})
after(() => server.close())
const { createEmptyLineup, updatePitchLabel, updatePlayerMarker, updatePlayerBadge, swapPlayers, toggleCaptain, clearPlayer } =
  await server.ssrLoadModule('/src/lineup/model.ts')
const { loadDraft, saveDraft } = await server.ssrLoadModule('/src/lineup/storage.ts')

test('the captain follows the player and can be reassigned or cleared', () => {
  const xi = createEmptyLineup()
  xi.players.lb = { id: 'a', name: 'Alex' }
  xi.players.gk = { id: 'b', name: 'Alex' }
  assert.equal(toggleCaptain(xi, 'st'), xi)
  const chosen = toggleCaptain(xi, 'lb')
  assert.equal(chosen.captainId, 'a')
  assert.equal(xi.captainId, undefined)
  const swapped = swapPlayers(chosen, 'lb', 'gk')
  assert.equal(swapped.captainId, swapped.players.gk.id)
  const moved = swapPlayers(swapped, 'gk', 'st')
  assert.equal(moved.captainId, moved.players.st.id)
  const transferred = toggleCaptain(moved, 'lb')
  assert.equal(transferred.captainId, 'b')
  assert.equal(clearPlayer(transferred, 'st').captainId, 'b')
  assert.equal(clearPlayer(transferred, 'lb').captainId, undefined)
  assert.deepEqual(toggleCaptain(transferred, 'lb').players, moved.players)
  assert.equal(toggleCaptain(transferred, 'lb').captainId, undefined)
})

test('drafts restore an optional captain only when that player exists', (t) => {
  const key = 'whistleprint.lineup.v1'
  const data = new Map()
  globalThis.window = { localStorage: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  } }
  t.after(() => { delete globalThis.window })
  const lineup = createEmptyLineup()
  lineup.players.st = { id: 'a', name: 'Alex' }
  for (const version of [1, 2]) {
    data.set(key, JSON.stringify({ version, lineup }))
    assert.deepEqual(loadDraft().lineup, lineup)
  }
  const marked = { ...lineup, captainId: 'a' }
  assert.ok(saveDraft(marked))
  assert.deepEqual(loadDraft().lineup, marked)
  for (const captainId of ['unknown', 1, null]) {
    data.set(key, JSON.stringify({ version: 2, lineup: { ...lineup, captainId } }))
    assert.equal(loadDraft().status, 'recovery-error')
  }
})

test('a badge marker follows its player and removing the badge restores the shirt', () => {
  const xi = createEmptyLineup()
  xi.players.lb = { id: 'a', name: 'A', number: '7', shirtColor: '#ff1122' }
  assert.equal(updatePlayerMarker(xi, 'lb', 'badge'), xi)
  const club = updatePlayerBadge(xi, 'lb', { category: 'club', id: 'arsenal' })
  const marked = updatePlayerMarker(club, 'lb', 'badge')
  const moved = swapPlayers(marked, 'lb', 'gk')
  const flag = updatePlayerBadge(moved, 'gk', { category: 'flag', id: 'pl' })
  assert.equal(flag.players.gk.marker, 'badge')
  assert.deepEqual(updatePlayerBadge(flag, 'gk').players.gk, xi.players.lb)
})

test('custom thumbnails stay outside the draft and are removed with the marker', (t) => {
  const data = new Map()
  globalThis.window = { localStorage: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  } }
  t.after(() => { delete globalThis.window })
  const xi = createEmptyLineup()
  xi.players.lb = { id: 'a', name: 'A' }
  const marked = updatePlayerMarker(xi, 'lb', { src: 'data:image/png;base64,AAAA' })
  assert.ok(saveDraft(marked))
  assert.doesNotMatch(data.get('whistleprint.lineup.v1'), /base64/)
  assert.deepEqual(loadDraft().lineup, marked)
  data.set('whistleprint.lineup.v1.images', '{"a":"https://example.invalid/image"}')
  assert.deepEqual(loadDraft().lineup, xi)
  assert.ok(saveDraft(updatePlayerMarker(marked, 'lb', undefined)))
  assert.equal(data.size, 1)
})

test('pitch labels follow players through swaps and reloads without replacing names', (t) => {
  const data = new Map()
  globalThis.window = { localStorage: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  } }
  t.after(() => { delete globalThis.window })
  const xi = createEmptyLineup()
  xi.players.st = { id: 'a', name: 'Robert Lewandowski' }
  xi.players.lb = { id: 'b', name: 'Łukasz' }
  const moved = swapPlayers(updatePitchLabel(xi, 'st', ' Lewy '), 'st', 'lb')
  assert.ok(saveDraft(moved))
  const restored = loadDraft().lineup
  assert.deepEqual(restored.players.lb, { ...xi.players.st, pitchLabel: 'Lewy' })
  assert.deepEqual(restored.players.st, xi.players.lb)
  assert.deepEqual(updatePitchLabel(restored, 'lb', '  ').players.lb, xi.players.st)
})

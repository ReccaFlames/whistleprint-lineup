import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, ws: false },
})
after(() => server.close())
const { createEmptyLineup, updatePlayerMarker, updatePlayerBadge, swapPlayers } =
  await server.ssrLoadModule('/src/lineup/model.ts')
const { loadDraft, saveDraft } = await server.ssrLoadModule('/src/lineup/storage.ts')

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

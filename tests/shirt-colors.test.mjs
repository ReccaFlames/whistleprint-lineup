import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, ws: false },
})
after(() => server.close())
const load = (file) => server.ssrLoadModule(`/src/lineup/${file}.ts`)
const { shirtColor, numberColor } = await load('shirtColors')
const { coloredShirt } = await load('shirtArtwork')
const { FLAG_CATALOG } = await load('badges')
const { createEmptyLineup, updateShirtColor, swapPlayers } = await load('model')
const { loadDraft, saveDraft } = await load('storage')

test('each selectable club and flag has distinct outfield and goalkeeper presets', async () => {
  const { clubs } = JSON.parse(await readFile('public/badges/clubs.json', 'utf8'))
  const badges = [...FLAG_CATALOG, ...clubs.map(({ id }) => ({ category: 'club', id }))]
  for (const badge of badges) {
    const home = shirtColor({ badge }, false)
    const keeper = shirtColor({ badge }, true)
    assert.match(home, /^#[0-9A-F]{6}$/i, badge.id)
    assert.match(keeper, /^#[0-9A-F]{6}$/i, badge.id)
    assert.notEqual(home, keeper, badge.id)
  }
  assert.equal(shirtColor({}, false), undefined)
  assert.equal(shirtColor({ badge: { category: 'club', id: 'unknown' } }, true), undefined)
})

test('automatic kits follow the slot while overrides follow the player until reset', () => {
  let lineup = createEmptyLineup()
  lineup.players.lb = { id: 'a', name: 'A', badge: { category: 'club', id: 'arsenal' } }
  assert.equal(shirtColor(lineup.players.lb, false), '#E82131')
  lineup = swapPlayers(lineup, 'lb', 'gk')
  assert.equal(shirtColor(lineup.players.gk, true), '#999FA7')
  lineup = updateShirtColor(lineup, 'gk', '#aabbcc')
  lineup = swapPlayers(lineup, 'gk', 'lb')
  assert.equal(shirtColor(lineup.players.lb, false), '#aabbcc')
  lineup = updateShirtColor(lineup, 'lb', undefined)
  assert.equal(shirtColor(lineup.players.lb, false), '#E82131')
})

test('all styles tint both slots and numbers contrast with the kit', () => {
  for (const style of ['professional', 'uniwersum', 'oprawa', 'kartoflisko']) {
    for (const keeper of [false, true]) {
      for (const id of ['a', 'b', 'c', 'd']) {
        const svg = decodeURIComponent(coloredShirt(style, id, keeper, '#112233'))
        assert.match(svg, /fill="#112233"/)
      }
    }
  }
  assert.equal(numberColor('#000000'), '#FFFFFF')
  assert.equal(numberColor('#FFFFFF'), '#000000')
})

test('manual colors round-trip and invalid draft colors are rejected', (t) => {
  let draft
  globalThis.window = { localStorage: {
    getItem: () => draft,
    setItem: (_, value) => { draft = value },
  } }
  t.after(() => { delete globalThis.window })
  const lineup = createEmptyLineup()
  lineup.outfieldColor = '#123456'
  lineup.goalkeeperColor = '#abcdef'
  lineup.players.gk = { id: 'g', name: 'G', shirtColor: '#0aB123' }
  assert.ok(saveDraft(lineup))
  assert.deepEqual(loadDraft().lineup, lineup)
  draft = draft.replace('#0aB123', 'url(external)')
  assert.equal(loadDraft().status, 'recovery-error')
})

test('Kartoflisko uses slot defaults without changing player data', async () => {
  const { defaultColor } = await load('shirtColors')
  const player = Object.freeze({ id: 'a', name: 'Riley' })
  const color = (p, keeper) => shirtColor(p, keeper) ?? defaultColor('kartoflisko', keeper)
  assert.equal(color(player, false), '#0048BD')
  assert.equal(color(player, true), '#FFCE18')
  const club = { ...player, badge: { category: 'club', id: 'arsenal' } }
  assert.equal(color(club, true), '#999FA7')
  assert.equal(color({ ...club, shirtColor: '#123456' }, true), '#123456')
})

test('Kartoflisko and Walaszkowane persist and invalid style preferences fall back to Professional', async (t) => {
  const { loadStylePreference, saveStylePreference } = await load('stylePreference')
  let saved = null
  globalThis.window = { localStorage: {
    getItem: () => saved,
    setItem: (_, value) => { saved = value },
  } }
  t.after(() => { delete globalThis.window })
  assert.equal(loadStylePreference(), 'professional')
  assert.ok(saveStylePreference('kartoflisko'))
  assert.equal(loadStylePreference(), 'kartoflisko')
  assert.ok(saveStylePreference('walaszkowane'))
  assert.equal(loadStylePreference(), 'walaszkowane')
  saved = 'unknown'
  assert.equal(loadStylePreference(), 'professional')
})

test('team colors follow slots while manual colors follow players', () => {
  const xi = createEmptyLineup()
  xi.players.lb = { id: 'a', name: 'Alex', badge: { category: 'club', id: 'arsenal' } }
  xi.players.gk = { id: 'b', name: 'Bailey', shirtColor: '#112233' }
  const team = { ...xi, outfieldColor: '#123456', goalkeeperColor: '#abcdef' }
  assert.equal(shirtColor(team.players.lb, false, team), '#123456')
  const moved = swapPlayers(team, 'lb', 'gk')
  assert.equal(shirtColor(moved.players.gk, true, moved), '#abcdef')
  assert.equal(shirtColor(moved.players.lb, false, moved), '#112233')
  const auto = updateShirtColor(moved, 'lb', undefined)
  assert.equal(shirtColor(auto.players.lb, false, auto), '#123456')
  delete auto.goalkeeperColor
  assert.equal(shirtColor(auto.players.gk, true, auto), '#999FA7')
})

test('Walaszkowane keeps the head and skin tied to the player, with slot-specific kits', async () => {
  const { alienAppearance } = await load('styleAssets')
  const { defaultColor } = await load('shirtColors')
  assert.equal(defaultColor('walaszkowane', false), '#A349A4')
  assert.equal(defaultColor('walaszkowane', true), '#FF7F27')
  // Single-character IDs have the character code as their hash.
  assert.deepEqual(alienAppearance('a'), { head: 1, skin: '#B5E61D' })
  assert.deepEqual(alienAppearance('g'), { head: 1, skin: '#99D9EA' })
  const before = alienAppearance('player-123')
  alienAppearance('another-player')
  assert.deepEqual(alienAppearance('player-123'), before)
  for (const keeper of [false, true]) {
    const file = keeper ? 'Keeper' : 'Alien'
    for (let head = 1; head <= 6; head++) {
      const template = await readFile(`public/styles/walaszkowane/${file}-${head}.svg`, 'utf8')
      const recolor = color => decodeURIComponent(
        coloredShirt('walaszkowane', 'g', keeper, color, template),
      )
      const white = recolor('#FFFFFF')
      assert.match(white, /#99D9EA/)
      assert.match(white, /#FFFFFF/)
      assert.doesNotMatch(white, /#B5E61D/)
      assert.ok(!white.includes(defaultColor('walaszkowane', keeper)))
      assert.match(recolor('#B5E61D'), /#B5E61D/)
    }
  }
})

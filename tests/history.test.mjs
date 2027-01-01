import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, ws: false },
})
after(() => server.close())
const { startHistory, recordEdit, stepHistory } = await server.ssrLoadModule('/src/lineup/history.ts')

test('only the last 50 edits can be undone and replayed', () => {
  let history = startHistory({ title: '0' })
  for (let i = 1; i <= 60; i++) {
    history = recordEdit(history, { title: String(i) }, false)
  }
  for (let i = 59; i >= 10; i--) {
    history = stepHistory(history, 'undo')
    assert.equal(history.present.title, String(i))
  }
  assert.equal(stepHistory(history, 'undo'), history)
  for (let i = 11; i <= 60; i++) {
    history = stepHistory(history, 'redo')
    assert.equal(history.present.title, String(i))
  }
  assert.equal(stepHistory(history, 'redo'), history)
})

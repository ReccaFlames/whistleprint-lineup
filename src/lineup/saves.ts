import type { Lineup } from './model'
import { parseDraft, snapshot } from './storage'
import { isSelectableLineupStyle, type LineupStyle } from './stylePreference'

const prefix = 'whistleprint.lineup.save.v1.'

export type SavedLineup = {
  key: string
  name: string
  edited: number
  style: LineupStyle
  lineup: Lineup
}

export function readSaves() {
  const saves: SavedLineup[] = []
  let unreadable = false
  try {
    for (const key of Object.keys(window.localStorage)) {
      if (!key.startsWith(prefix)) continue
      try {
        const { name, edited, style, draft, images } = JSON.parse(window.localStorage.getItem(key) ?? '')
        const lineup = parseDraft(JSON.parse(draft), images)
        if (!lineup || typeof name !== 'string' || !Number.isFinite(edited) ||
            !isSelectableLineupStyle(style)) throw new Error('Invalid save')
        saves.push({ key, name, edited, style, lineup })
      } catch {
        unreadable = true
      }
    }
  } catch {
    unreadable = true
  }
  return { saves: saves.sort((a, b) => b.edited - a.edited), unreadable }
}

// A single write commits the XI and its photos together, even near the quota.
export function writeSave(name: string, lineup: Lineup, style: LineupStyle, key?: string) {
  const edited = Date.now()
  window.localStorage.setItem(key ?? prefix + crypto.getRandomValues(new Uint32Array(4)).join('-'), JSON.stringify({
    name, edited, style, ...snapshot(lineup),
  }))
}

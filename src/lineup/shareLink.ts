import type { Lineup } from './model'
import { parseDraft } from './storage'
import { isSelectableLineupStyle, type LineupStyle } from './stylePreference'

const prefix = '#lineup=1.'
const limit = 8192
export type SharedLineup = { lineup: Lineup, style: LineupStyle }

export function shareFragment({ lineup, style }: SharedLineup) {
  // Photo markers live only on this device. Use the style's regular marker instead.
  const data = JSON.stringify({ lineup, style }, (key, value) =>
    key === 'marker' && typeof value === 'object' ? undefined : value)
  const fragment = prefix + encodeURIComponent(data)
  return fragment.length <= limit ? fragment : null
}

export function readLink(hash: string): SharedLineup | 'invalid' | null {
  if (!hash.startsWith('#lineup')) return null
  if (hash.length > limit || !hash.startsWith(prefix)) return 'invalid'
  try {
    const data = JSON.parse(decodeURIComponent(hash.slice(prefix.length)))
    if (!data || !isSelectableLineupStyle(data.style) || Object.keys(data).length !== 2)
      return 'invalid'
    // Never resolve an incoming player ID against this browser's photo cache.
    const lineup = parseDraft({ version: 2, lineup: data.lineup }, {})
    return lineup ? { lineup, style: data.style } : 'invalid'
  } catch {
    return 'invalid'
  }
}

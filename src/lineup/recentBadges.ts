import { useState } from 'react'
import type { BadgeCategory, BadgeReference } from './model'

const limit = 6
const key = (category: BadgeCategory) => `whistleprint.recent-badges.v1.${category}`

function read(category: BadgeCategory): string[] {
  try {
    const ids: unknown = JSON.parse(window.localStorage.getItem(key(category)) ?? '[]')
    if (!Array.isArray(ids)) return []
    return [...new Set(ids.filter((id): id is string => typeof id === 'string'))].slice(0, limit)
  } catch {
    return []
  }
}

export function useRecentBadges() {
  const [ids, setIds] = useState(() => ({ club: read('club'), flag: read('flag') }))

  function update(category: BadgeCategory, entries: string[]) {
    setIds((current) => ({ ...current, [category]: entries }))
    try {
      if (entries.length) window.localStorage.setItem(key(category), JSON.stringify(entries))
      else window.localStorage.removeItem(key(category))
    } catch {
      // Keep session history available even when browser storage is blocked.
    }
  }

  return {
    ids,
    remember({ category, id }: BadgeReference) {
      update(category, [id, ...ids[category].filter((entry) => entry !== id)].slice(0, limit))
    },
    clear(category: BadgeCategory) {
      update(category, [])
    },
  }
}

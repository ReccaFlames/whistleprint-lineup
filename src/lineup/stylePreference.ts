export type LineupStyle = 'professional' | 'uniwersum'

const STYLE_PREFERENCE_KEY = 'whistleprint.lineup.style.v1'

export function loadStylePreference(): LineupStyle {
  try {
    const stored = window.localStorage.getItem(STYLE_PREFERENCE_KEY)
    return isLineupStyle(stored) ? stored : 'professional'
  } catch {
    return 'professional'
  }
}

export function saveStylePreference(style: LineupStyle): boolean {
  try {
    window.localStorage.setItem(STYLE_PREFERENCE_KEY, style)
    return true
  } catch {
    return false
  }
}

function isLineupStyle(value: string | null): value is LineupStyle {
  return value === 'professional' || value === 'uniwersum'
}

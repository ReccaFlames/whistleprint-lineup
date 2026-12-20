export const LINEUP_STYLE_OPTIONS = [
  { id: 'professional', label: 'Professional', icon: 'pitch' },
  { id: 'uniwersum', label: 'Uniwersum', icon: 'star' },
] as const

export type LineupStyle = (typeof LINEUP_STYLE_OPTIONS)[number]['id']
export type LineupStyleIcon = (typeof LINEUP_STYLE_OPTIONS)[number]['icon']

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
  return LINEUP_STYLE_OPTIONS.some((style) => style.id === value)
}

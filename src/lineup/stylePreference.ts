export const LINEUP_STYLE_OPTIONS = [
  { id: 'professional', label: 'Professional', icon: 'pitch', available: true },
  { id: 'uniwersum', label: 'Uniwersum', icon: 'star', available: true },
  { id: 'oprawa', label: 'Oprawa', icon: 'flag', available: true },
  { id: 'kartoflisko', label: 'Kartoflisko', icon: 'sack', available: true },
  { id: 'walaszkowane', label: 'Walaszkowane', icon: 'alien', available: true },
] as const

type LineupStyleOption = (typeof LINEUP_STYLE_OPTIONS)[number]

export type LineupStyle = LineupStyleOption['id']
export type SelectableLineupStyle = Extract<
  LineupStyleOption,
  { available: true }
>['id']
export type LineupStyleIcon = (typeof LINEUP_STYLE_OPTIONS)[number]['icon']

const STYLE_PREFERENCE_KEY = 'whistleprint.lineup.style.v1'

export function loadStylePreference(): SelectableLineupStyle {
  try {
    const stored = window.localStorage.getItem(STYLE_PREFERENCE_KEY)
    return isSelectableLineupStyle(stored) ? stored : 'professional'
  } catch {
    return 'professional'
  }
}

export function saveStylePreference(style: SelectableLineupStyle): boolean {
  try {
    window.localStorage.setItem(STYLE_PREFERENCE_KEY, style)
    return true
  } catch {
    return false
  }
}

export function isSelectableLineupStyle(
  value: string | null,
): value is SelectableLineupStyle {
  return LINEUP_STYLE_OPTIONS.some(
    (style) => style.available && style.id === value,
  )
}

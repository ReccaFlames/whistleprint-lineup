import type { Lineup, Player } from './model'
import type { LineupStyle } from './stylePreference'

type Kits = Record<string, readonly [outfield: string, goalkeeper: string]>

// Premier League 2026/27. See docs/lineup/shirt-colors.md for kit references.
const clubs: Kits = {
  arsenal: ['#E82131', '#999FA7'],
  'aston-villa': ['#7D2447', '#FFE438'],
  'afc-bournemouth': ['#D71932', '#904AC9'],
  brentford: ['#E52535', '#C5A4E8'],
  'brighton-and-hove-albion': ['#1255C8', '#FF72AD'],
  chelsea: ['#1546B3', '#23272B'],
  'coventry-city': ['#85C9F0', '#126447'],
  'crystal-palace': ['#FFFFFF', '#A2E839'],
  everton: ['#1548BB', '#67EC44'],
  fulham: ['#FFFFFF', '#2784DC'],
  'hull-city': ['#F7A719', '#279D51'],
  'ipswich-town': ['#1957C2', '#19B5AC'],
  'leeds-united': ['#FFFFFF', '#20AB62'],
  liverpool: ['#C8102E', '#15774F'],
  'manchester-city': ['#75BCE6', '#36C55E'],
  'manchester-united': ['#DA162A', '#202226'],
  'newcastle-united': ['#202124', '#FFE136'],
  'nottingham-forest': ['#E12834', '#65B9ED'],
  sunderland: ['#E02033', '#146340'],
  'tottenham-hotspur': ['#FFFFFF', '#FF78AD'],
}

// Representative national-team colors, independent of the league season.
const flags: Kits = {
  ar: ['#78C9F0', '#32B663'],
  br: ['#FFDC27', '#20242C'],
  'gb-eng': ['#FFFFFF', '#62CA56'],
  fr: ['#173FA6', '#F6CD21'],
  de: ['#FFFFFF', '#46B567'],
  ie: ['#07854D', '#F5B532'],
  it: ['#1463CD', '#F5CE32'],
  jp: ['#1749AB', '#FFAF27'],
  nl: ['#FF7315', '#55BB68'],
  pl: ['#FFFFFF', '#48AF53'],
  pt: ['#C91D38', '#64CE60'],
  'gb-sct': ['#192B54', '#F8D33F'],
  es: ['#DF182D', '#49C486'],
  us: ['#FFFFFF', '#35B86A'],
  'gb-wls': ['#D81A33', '#F4CB26'],
}

export type TeamColors = Pick<Lineup, 'outfieldColor' | 'goalkeeperColor'>

export function shirtColor(player: Player, goalkeeper: boolean, team: TeamColors = {}) {
  if (player.shirtColor) return player.shirtColor
  const inherited = goalkeeper ? team.goalkeeperColor : team.outfieldColor
  if (inherited) return inherited
  if (!player.badge) return undefined
  const { category, id } = player.badge
  const kits = category === 'club' ? clubs : flags
  return Object.hasOwn(kits, id) ? kits[id][goalkeeper ? 1 : 0] : undefined
}

export const SACK_COLORS = {
  Blue: '#0048BD',
  Red: '#DA2635',
  Yellow: '#FFCE18',
  Green: '#14964D',
  White: '#F6F1E7',
} as const

export function defaultColor(style: LineupStyle, goalkeeper: boolean) {
  if (style === 'walaszkowane') return goalkeeper ? '#FF7F27' : '#A349A4'
  if (style === 'kartoflisko') return goalkeeper ? SACK_COLORS.Yellow : SACK_COLORS.Blue
  if (style === 'oprawa') return goalkeeper ? '#E7B45A' : '#D42C1A'
  if (style === 'uniwersum') return goalkeeper ? '#FFE817' : '#FFFEFC'
  return goalkeeper ? '#FFD34A' : '#FFFCF2'
}

// Pick the higher-contrast ink using relative sRGB luminance.
export function numberColor(color: string) {
  const [r, g, b] = [1, 3, 5].map((offset) => {
    const c = parseInt(color.slice(offset, offset + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#FFFFFF'
}

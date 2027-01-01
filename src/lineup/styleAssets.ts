import type { LineupStyle } from './stylePreference'

export { default as sackIcon } from '../assets/icons/sack.svg'
export { default as muddyPitch } from '../assets/lineup/kartoflisko.webp'

function styleAsset(style: LineupStyle, path: string) {
  return `${import.meta.env.BASE_URL}styles/${style}/${path}`
}

export const UNIWER_ASSETS = {
  pitch: styleAsset('uniwersum', 'pitch.svg'),
  grid: styleAsset('uniwersum', 'ui/grid.svg'),
  caveatFont: styleAsset('uniwersum', 'fonts/caveat-bold.woff'),
  shirts: {
    normal: [
      styleAsset('uniwersum', 'shirts/raspberry.svg'),
      styleAsset('uniwersum', 'shirts/surprise.svg'),
      styleAsset('uniwersum', 'shirts/grin.svg'),
      styleAsset('uniwersum', 'shirts/wink.svg'),
    ],
    selected: styleAsset('uniwersum', 'shirts/selected.svg'),
    keeper: styleAsset('uniwersum', 'shirts/keeper.svg'),
    selectedKeeper: styleAsset('uniwersum', 'shirts/keeper-selected.svg'),
  },
  nameplate: styleAsset('uniwersum', 'ui/nameplate.svg'),
  selectedNameplate: styleAsset('uniwersum', 'ui/nameplate-selected.svg'),
  vacancy: styleAsset('uniwersum', 'ui/vacancy.svg'),
  selectionRays: styleAsset('uniwersum', 'ui/selection-rays.svg'),
  underline: styleAsset('uniwersum', 'ui/underline.svg'),
  highlight: styleAsset('uniwersum', 'ui/highlight.svg'),
  snail: styleAsset('uniwersum', 'decor/snail.svg'),
  icons: {
    check: styleAsset('uniwersum', 'icons/check.svg'),
    pitch: styleAsset('uniwersum', 'icons/pitch.svg'),
    star: styleAsset('uniwersum', 'icons/star.svg'),
  },
} as const

export const OPRAWA_ASSETS = {
  pitch: styleAsset('oprawa', 'Stand-and-Pitch.svg'),
  pennants: {
    outfield: styleAsset('oprawa', 'Pennant-Red.svg'),
    keeper: styleAsset('oprawa', 'Pennant-Gold.svg'),
  },
  nameplates: {
    normal: styleAsset('oprawa', 'Nameplate.svg'),
    selected: styleAsset('oprawa', 'Nameplate-Selected.svg'),
  },
  vacancy: styleAsset('oprawa', 'Vacant.svg'),
  fonts: {
    oswald: styleAsset('oprawa', 'fonts/Oswald_700Bold.ttf'),
    barlowCondensed: styleAsset(
      'oprawa',
      'fonts/BarlowCondensed_700Bold.ttf',
    ),
  },
} as const

function hashPlayerId(playerId: string) {
  let hash = 0
  for (const character of playerId) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return hash
}

export function getUniwersumExpression(playerId: string) {
  const hash = hashPlayerId(playerId)
  return UNIWER_ASSETS.shirts.normal[
    hash % UNIWER_ASSETS.shirts.normal.length
  ]
}

const spaceAsset = (path: string) => styleAsset('walaszkowane', path)

export const WALASZKOWANE = {
  icon: spaceAsset('Icon.svg'),
  background: spaceAsset('Background.svg'),
  font: spaceAsset('fonts/ComicRelief_700Bold.ttf'),
  armband: spaceAsset('Armband.svg'),
  vacant: spaceAsset('Vacant.svg'),
  selection: spaceAsset('Selection.svg'),
  vacantSelection: spaceAsset('Selection-Vacant.svg'),
  plates: [spaceAsset('Nameplate.svg'), spaceAsset('Nameplate-Alt.svg')],
} as const

const skins = ['#B5E61D', '#99D9EA', '#FFAEC9', '#FFC90E']

export function alienAppearance(playerId: string) {
  const hash = hashPlayerId(playerId)
  return { head: hash % 6, skin: skins[Math.floor(hash / 6) % skins.length] }
}

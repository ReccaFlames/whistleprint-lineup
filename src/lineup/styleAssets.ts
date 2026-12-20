import type { LineupStyle } from './stylePreference'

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

export function getUniwersumExpression(playerId: string) {
  let hash = 0
  for (const character of playerId) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return UNIWER_ASSETS.shirts.normal[
    hash % UNIWER_ASSETS.shirts.normal.length
  ]
}

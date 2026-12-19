function styleAsset(path: string) {
  return `${import.meta.env.BASE_URL}styles/uniwersum/${path}`
}

export const UNIWER_ASSETS = {
  pitch: styleAsset('pitch.svg'),
  grid: styleAsset('ui/grid.svg'),
  caveatFont: styleAsset('fonts/caveat-bold.woff'),
  shirts: {
    normal: [
      styleAsset('shirts/raspberry.svg'),
      styleAsset('shirts/surprise.svg'),
      styleAsset('shirts/grin.svg'),
      styleAsset('shirts/wink.svg'),
    ],
    selected: styleAsset('shirts/selected.svg'),
    keeper: styleAsset('shirts/keeper.svg'),
    selectedKeeper: styleAsset('shirts/keeper-selected.svg'),
  },
  nameplate: styleAsset('ui/nameplate.svg'),
  selectedNameplate: styleAsset('ui/nameplate-selected.svg'),
  vacancy: styleAsset('ui/vacancy.svg'),
  selectionRays: styleAsset('ui/selection-rays.svg'),
  underline: styleAsset('ui/underline.svg'),
  highlight: styleAsset('ui/highlight.svg'),
  snail: styleAsset('decor/snail.svg'),
  icons: {
    check: styleAsset('icons/check.svg'),
    pitch: styleAsset('icons/pitch.svg'),
    star: styleAsset('icons/star.svg'),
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

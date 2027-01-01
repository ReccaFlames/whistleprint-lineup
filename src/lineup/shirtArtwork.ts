import sack from '../assets/lineup/sack.svg?raw'
import shirt from '../assets/lineup/shirt.svg?raw'
import pennant from '../../public/styles/oprawa/Pennant-Red.svg?raw'
import keeper from '../../public/styles/uniwersum/shirts/keeper.svg?raw'
import raspberry from '../../public/styles/uniwersum/shirts/raspberry.svg?raw'
import surprise from '../../public/styles/uniwersum/shirts/surprise.svg?raw'
import grin from '../../public/styles/uniwersum/shirts/grin.svg?raw'
import wink from '../../public/styles/uniwersum/shirts/wink.svg?raw'
import { alienAppearance, getUniwersumExpression, UNIWER_ASSETS } from './styleAssets'
import { numberColor } from './shirtColors'
import type { LineupStyle } from './stylePreference'

const expressions = [raspberry, surprise, grin, wink]

export function coloredShirt(
  style: LineupStyle,
  playerId: string,
  goalkeeper: boolean,
  color: string,
  alienTemplate?: string,
) {
  const lightInk = numberColor(color) === '#FFFFFF'
  let svg: string
  if (style === 'walaszkowane') {
    if (!alienTemplate) throw new Error('Missing alien artwork')
    svg = alienTemplate.replaceAll('#B5E61D', alienAppearance(playerId).skin)
      .replaceAll(goalkeeper ? '#FF7F27' : '#A349A4', color)
  } else if (style === 'kartoflisko') {
    svg = sack.replace('#0048BD', color)
  } else if (style === 'oprawa') {
    svg = pennant.replace('#D42C1A', color).replace('#86180E', '#00000055')
  } else if (style === 'uniwersum') {
    const index = UNIWER_ASSETS.shirts.normal.indexOf(getUniwersumExpression(playerId))
    const template = goalkeeper ? keeper : expressions[index]
    svg = template.replace(goalkeeper ? '#FFE817' : '#FFFEFC', color)
    if (lightInk) svg = svg.replaceAll('#101A50', '#FFFEFC')
  } else {
    svg = shirt.replace('#FFFCF2', color)
    if (lightInk) svg = svg.replaceAll('#12221c', '#FFFCF2')
  }
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

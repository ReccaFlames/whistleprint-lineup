import card from '../../public/styles/walaszkowane/Card.svg?raw'
import type { Player } from './model'
import { fitPlayerLabel } from './playerLabel'
import { coloredShirt } from './shirtArtwork'
import { defaultColor, numberColor } from './shirtColors'
import { alienAppearance, WALASZKOWANE as art } from './styleAssets'

// These templates live in the lazy marker chunk, separate from the editor.
const templates = import.meta.glob<string>('../../public/styles/walaszkowane/{Alien,Keeper}-*.svg', {
  eager: true, query: '?raw', import: 'default',
})
const body = { x: -42.5, y: -48.333, width: 85, height: 68.333, preserveAspectRatio: 'none' }
const frame = { x: -45, y: -50.833, width: 90, height: 95 }
const vacantFrame = { x: -39.167, y: -31.667, width: 78.333, height: 64.167 }

type Props = {
  player?: Player
  color?: string
  keeper: boolean
  captain: boolean
  framed: boolean
  fontReady: boolean
  role: string
  plate: number
  badge?: string
  replacement?: string
  onBadgeError: (image: string) => void
}

export default function WalaszkowaneMarker({
  player, color, keeper, captain, framed, fontReady, role, plate, badge, replacement, onBadgeError,
}: Props) {
  if (!player) return (
    <g aria-hidden="true">
      <image href={art.vacant} x="-33.333" y="-25.833" width="66.667" height="51.667"
        preserveAspectRatio="none" pointerEvents="all" />
      <text fill="white" y="13.3" fontSize="11.25">{role}</text>
      {framed && <image className="alien-frame" href={art.vacantSelection}
        {...vacantFrame} preserveAspectRatio="none" pointerEvents="none" />}
    </g>
  )

  const { head, skin } = alienAppearance(player.id)
  const file = `${keeper ? 'Keeper' : 'Alien'}-${head + 1}.svg`
  const template = templates[`../../public/styles/walaszkowane/${file}`]
  const kit = color ?? defaultColor('walaszkowane', keeper)
  const shirt = coloredShirt('walaszkowane', player.id, keeper, kit, template)
  const label = fitPlayerLabel(player, 'walaszkowane', Boolean(badge), fontReady, Boolean(replacement))

  return (
    <g aria-hidden="true">
      <image className="player-shirt" href={shirt} {...body} />
      {replacement ? (
        <>
          <image href={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(card.replaceAll('#B5E61D', skin))}
            {...body} pointerEvents="none" />
          <image className="player-replacement" href={replacement}
            x="-16.7" y="-14.2" width="34.2" height="24.6" preserveAspectRatio="xMidYMid meet"
            onError={() => { if (player.marker === 'badge') onBadgeError(replacement) }} />
        </>
      ) : player.number && (
        <text y="5" fontSize="16.667" fill={numberColor(kit)}>{player.number}</text>
      )}
      {captain && <image href={art.armband} {...body} pointerEvents="none" />}
      <image className="player-nameplate" href={art.plates[plate]}
        x="-39.583" y="10.833" width="79.167" height="26.667" preserveAspectRatio="none" />
      {badge && <image className="player-badge" href={badge}
        x="-32" y="17.5" width="13.5" height="11.5" preserveAspectRatio="xMidYMid meet"
        onError={() => onBadgeError(badge)} />}
      <text className="alien-name" x={badge ? 9 : 0} y={24 + label.fontSize / 3}
        fontSize={label.fontSize} fill="black">{label.text}</text>
      {framed && <image className="alien-frame" href={art.selection}
        {...frame} preserveAspectRatio="none" pointerEvents="none" />}
    </g>
  )
}

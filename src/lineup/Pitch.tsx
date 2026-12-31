import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { coloredShirt } from './shirtArtwork'
import { defaultColor, numberColor, shirtColor } from './shirtColors'
import grassTexture from '../assets/lineup/pitch.png'
import outfieldShirt from '../assets/lineup/shirt.svg'
import keeperShirt from '../assets/lineup/shirt-keeper.svg'
import selectedShirt from '../assets/lineup/shirt-selected.svg'
import darkLogo from '../assets/brand/whistleprint-logo-dark.svg'
import { findBadge, type BadgeCatalogEntry } from './badges'
import { muddyPitch, getUniwersumExpression, OPRAWA_ASSETS, UNIWER_ASSETS } from './styleAssets'
import type { LineupStyle } from './stylePreference'
import {
  fromOprawaViewBoxPosition,
  OPRAWA_PRESENTATION,
  toOprawaMarkerTransform,
} from './oprawaGeometry'
import { fitOprawaLabel } from './oprawaTypography'
import {
  clampPitchPosition,
  getFormationSlots,
  getSlotPosition,
  isLineupAdjusted,
  isPointOnSlot,
  isPositionAllowed,
  SLOT_MARKER_BOUNDS,
  type Lineup,
  type PitchPosition,
  type SlotId,
} from './model'

type PitchProps = {
  lineup: Lineup
  style: LineupStyle
  clubCatalog: readonly BadgeCatalogEntry[]
  selectedSlotId: SlotId | null
  onSelectSlot: (slotId: SlotId) => void
  onMoveSlot: (slotId: SlotId, position: PitchPosition) => void
  onSwapSlots: (sourceSlotId: SlotId, targetSlotId: SlotId) => void
}

export type PitchHandle = {
  focusSlot: (slotId: SlotId) => void
  getSvgElement: () => SVGSVGElement | null
}

type DragState = {
  pointerId: number
  sourceSlotId: SlotId
  startClientX: number
  startClientY: number
  startPosition: PitchPosition
  offset: PitchPosition
  previewPosition: PitchPosition
  targetSlotId: SlotId | null
  dragging: boolean
}

type DragView = {
  sourceSlotId: SlotId
  position: PitchPosition
  targetSlotId: SlotId | null
}

const BADGE_SIZE = 16
const BADGE_TEXT_OFFSET = 19
const UNIWER_SCALE = 400 / 960
const UNIWER_VACANCY_RADIUS = 76

function displayName(name: string, hasBadge: boolean) {
  const characters = Array.from(name)
  if (hasBadge) {
    if (characters.length <= 8) return { text: name, fontSize: 10 }

    return {
      text: `${characters.slice(0, 7).join('')}…`,
      fontSize: 9,
    }
  }

  if (characters.length <= 9) return { text: name, fontSize: 12 }

  return {
    text: `${characters.slice(0, 9).join('')}…`,
    fontSize: 10.5,
  }
}

function getUniwersumLabel(
  name: string,
  hasBadge: boolean,
  fontReady: boolean,
) {
  const context = getLabelMeasureContext()
  const maxPlateWidth = 170
  const badgeSpace = hasBadge ? 52 : 0
  const padding = hasBadge ? 14 : 22
  const maxTextWidth = maxPlateWidth - badgeSpace - padding
  let fontSize = 40
  let text = name

  if (context) {
    context.font = `700 ${fontSize}px ${fontReady ? '"UniwersumCaveat"' : 'Inter'}, sans-serif`
    while (fontSize > 30 && context.measureText(text).width > maxTextWidth) {
      fontSize -= 2
      context.font = `700 ${fontSize}px ${fontReady ? '"UniwersumCaveat"' : 'Inter'}, sans-serif`
    }

    if (context.measureText(text).width > maxTextWidth) {
      const graphemes = Array.from(
        new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(name),
        (part) => part.segment,
      )
      while (
        graphemes.length > 0 &&
        context.measureText(`${graphemes.join('')}…`).width > maxTextWidth
      ) {
        graphemes.pop()
      }
      text = `${graphemes.join('')}…`
    }

    return {
      text,
      fontSize,
      plateWidth: Math.min(
        maxPlateWidth,
        Math.max(110, context.measureText(text).width + badgeSpace + padding),
      ),
    }
  }

  const characters = Array.from(name)
  const maxCharacters = hasBadge ? 8 : 12
  if (characters.length > maxCharacters) {
    text = `${characters.slice(0, maxCharacters - 1).join('')}…`
  }
  return {
    text,
    fontSize: 36,
    plateWidth: Math.min(
      maxPlateWidth,
      Math.max(110, Array.from(text).length * 18 + badgeSpace + padding),
    ),
  }
}

let labelMeasureContext: CanvasRenderingContext2D | null | undefined

function getLabelMeasureContext() {
  if (labelMeasureContext === undefined) {
    labelMeasureContext = document.createElement('canvas').getContext('2d')
  }
  return labelMeasureContext
}

function hashPlayerId(id: string) {
  let hash = 0
  for (const character of id) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return hash
}

export const Pitch = forwardRef<PitchHandle, PitchProps>(function Pitch(
  {
    lineup,
    style,
    clubCatalog,
    selectedSlotId,
    onSelectSlot,
    onMoveSlot,
    onSwapSlots,
  },
  ref,
) {
  const svgRef = useRef<SVGSVGElement>(null)
  const markerRefs = useRef(new Map<SlotId, SVGGElement>())
  const dragRef = useRef<DragState | null>(null)
  const suppressClickRef = useRef(false)
  const [dragView, setDragView] = useState<DragView | null>(null)
  const [failedBadgeIds, setFailedBadgeIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  )
  const [uniwersumFontReady, setUniwersumFontReady] = useState(false)
  const [oprawaFontReady, setOprawaFontReady] = useState(false)

  useEffect(() => {
    const pitch = svgRef.current
    if (!pitch) return

    // Mobile browsers can start scrolling despite touch-action on an SVG group.
    // Only claim a single-finger drag that started on a filled player.
    function preventDragScroll(event: TouchEvent) {
      if (
        dragRef.current?.dragging &&
        event.touches.length === 1 &&
        event.cancelable
      ) {
        event.preventDefault()
      }
    }

    pitch.addEventListener('touchmove', preventDragScroll, { passive: false })
    return () => pitch.removeEventListener('touchmove', preventDragScroll)
  }, [])

  useEffect(() => {
    if (style !== 'uniwersum') return

    let active = true
    void document.fonts
      .load('700 40px "UniwersumCaveat"')
      .then(() => {
        if (active) setUniwersumFontReady(true)
      })
      .catch((error: unknown) => {
        console.error('Uniwersum font could not be loaded.', error)
        if (active) setUniwersumFontReady(true)
      })

    return () => {
      active = false
    }
  }, [style])

  useEffect(() => {
    if (style !== 'oprawa') return

    let active = true
    void Promise.all([
      document.fonts.load('700 18px "OprawaOswald"'),
      document.fonts.load('700 18px "OprawaBarlowCondensed"'),
    ])
      .then(() => {
        if (active) setOprawaFontReady(true)
      })
      .catch((error: unknown) => {
        console.error('Oprawa fonts could not be loaded.', error)
        if (active) setOprawaFontReady(true)
      })

    return () => {
      active = false
    }
  }, [style])

  useImperativeHandle(
    ref,
    () => ({
      focusSlot(slotId) {
        markerRefs.current.get(slotId)?.focus()
      },
      getSvgElement() {
        return svgRef.current
      },
    }),
    [],
  )

  function getPointerPosition(clientX: number, clientY: number): PitchPosition | null {
    if (style === 'oprawa') {
      const screenMatrix = svgRef.current?.getScreenCTM()
      if (!screenMatrix) return null

      const viewBoxPosition = new DOMPoint(clientX, clientY).matrixTransform(
        screenMatrix.inverse(),
      )
      return fromOprawaViewBoxPosition({
        x: viewBoxPosition.x,
        y: viewBoxPosition.y,
      })
    }

    const bounds = svgRef.current?.getBoundingClientRect()
    if (!bounds || bounds.width === 0 || bounds.height === 0) return null

    return {
      x: ((clientX - bounds.left) / bounds.width) * 100,
      y: ((clientY - bounds.top) / bounds.height) * 100,
    }
  }

  function findDropTarget(sourceSlotId: SlotId, point: PitchPosition) {
    return (
      getFormationSlots(lineup.formation).find(
        (slot) =>
          slot.id !== sourceSlotId && isPointOnSlot(lineup, slot.id, point),
      )?.id ?? null
    )
  }

  function updateDrag(event: PointerEvent<SVGGElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    if (!drag.dragging) {
      const distance = Math.hypot(
        event.clientX - drag.startClientX,
        event.clientY - drag.startClientY,
      )
      if (distance < 6) return
      drag.dragging = true
    }

    const pointerPosition = getPointerPosition(event.clientX, event.clientY)
    if (!pointerPosition) return

    drag.targetSlotId = findDropTarget(drag.sourceSlotId, pointerPosition)
    if (!drag.targetSlotId) {
      const candidate = clampPitchPosition({
        x: pointerPosition.x + drag.offset.x,
        y: pointerPosition.y + drag.offset.y,
      })

      if (isPositionAllowed(lineup, drag.sourceSlotId, candidate)) {
        drag.previewPosition = candidate
      }
    }

    setDragView({
      sourceSlotId: drag.sourceSlotId,
      position: drag.previewPosition,
      targetSlotId: drag.targetSlotId,
    })
  }

  function scheduleClickReset() {
    window.setTimeout(() => {
      suppressClickRef.current = false
    }, 0)
  }

  function cancelDrag(suppressClick: boolean, waitForPointerUp = false) {
    const drag = dragRef.current
    if (!drag) return

    dragRef.current = null
    setDragView(null)
    if (suppressClick) {
      suppressClickRef.current = true
      if (!waitForPointerUp) scheduleClickReset()
    }
  }

  function handlePointerDown(
    event: PointerEvent<SVGGElement>,
    slotId: SlotId,
  ) {
    if (!lineup.players[slotId]) return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    const pointerPosition = getPointerPosition(event.clientX, event.clientY)
    if (!pointerPosition) return

    const startPosition = getSlotPosition(lineup, slotId)
    dragRef.current = {
      pointerId: event.pointerId,
      sourceSlotId: slotId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startPosition,
      offset: {
        x: startPosition.x - pointerPosition.x,
        y: startPosition.y - pointerPosition.y,
      },
      previewPosition: startPosition,
      targetSlotId: null,
      dragging: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus()
  }

  function handlePointerUp(event: PointerEvent<SVGGElement>) {
    updateDrag(event)
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      if (suppressClickRef.current) scheduleClickReset()
      return
    }

    dragRef.current = null
    setDragView(null)
    if (!drag.dragging) return

    suppressClickRef.current = true
    scheduleClickReset()

    if (drag.targetSlotId) {
      onSwapSlots(drag.sourceSlotId, drag.targetSlotId)
      return
    }

    if (
      drag.previewPosition.x !== drag.startPosition.x ||
      drag.previewPosition.y !== drag.startPosition.y
    ) {
      onMoveSlot(drag.sourceSlotId, drag.previewPosition)
    }
  }

  function handleMarkerKeyDown(
    event: KeyboardEvent<SVGGElement>,
    slotId: SlotId,
  ) {
    if (event.key === 'Escape' && dragRef.current?.sourceSlotId === slotId) {
      event.preventDefault()
      cancelDrag(true, true)
      return
    }

    const currentPosition = getSlotPosition(lineup, slotId)
    const nudge = event.shiftKey ? 2 : 1
    const nudgedPosition =
      event.key === 'ArrowLeft'
        ? { ...currentPosition, x: currentPosition.x - nudge }
        : event.key === 'ArrowRight'
          ? { ...currentPosition, x: currentPosition.x + nudge }
          : event.key === 'ArrowUp'
            ? { ...currentPosition, y: currentPosition.y - nudge }
            : event.key === 'ArrowDown'
              ? { ...currentPosition, y: currentPosition.y + nudge }
              : null

    if (nudgedPosition && lineup.players[slotId]) {
      event.preventDefault()
      const candidate = clampPitchPosition(nudgedPosition)
      if (isPositionAllowed(lineup, slotId, candidate)) {
        onMoveSlot(slotId, candidate)
      }
      return
    }

    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onSelectSlot(slotId)
  }

  return (
    <svg
      ref={svgRef}
      className={`pitch pitch--${style}${dragView ? ' is-dragging' : ''}`}
      data-style={style}
      viewBox="0 0 400 500"
      role="group"
      aria-label={`${lineup.formation} football pitch`}
    >
      <desc>
        Drag players to move them. Drop on another position to swap. Focus a
        player and use the arrow keys to nudge; hold Shift for larger steps.
      </desc>
      {style === 'kartoflisko' ? (
        <image
          className="pitch-texture"
          href={muddyPitch}
          width="400"
          height="500"
          aria-hidden="true"
        />
      ) : style === 'uniwersum' ? (
        <image
          className="uniwersum-pitch-art"
          href={UNIWER_ASSETS.pitch}
          x="0"
          y="0"
          width="400"
          height="500"
          preserveAspectRatio="none"
          aria-hidden="true"
        />
      ) : style === 'oprawa' ? (
        <image
          className="oprawa-pitch-art"
          href={OPRAWA_ASSETS.pitch}
          x="0"
          y="0"
          width="400"
          height="500"
          preserveAspectRatio="none"
          aria-hidden="true"
        />
      ) : (
        <>
          <image
            className="pitch-texture"
            href={grassTexture}
            x="0"
            y="0"
            width="400"
            height="500"
            preserveAspectRatio="none"
          />
          <g className="pitch-lines" aria-hidden="true">
            <rect x="11" y="11" width="378" height="478" />
            <line x1="11" y1="250" x2="389" y2="250" />
            <circle cx="200" cy="250" r="54" />
            <circle className="pitch-centre-dot" cx="200" cy="250" r="2.5" />
            <rect x="100" y="11" width="200" height="55" />
            <rect x="145" y="11" width="110" height="25" />
            <rect x="172" y="3" width="56" height="8" />
            <rect x="100" y="434" width="200" height="55" />
            <rect x="145" y="464" width="110" height="25" />
            <rect x="172" y="489" width="56" height="8" />
            <path d="M11 25 A14 14 0 0 0 25 11 M375 11 A14 14 0 0 0 389 25 M11 475 A14 14 0 0 1 25 489 M375 489 A14 14 0 0 1 389 475" />
          </g>
        </>
      )}
      {style === 'oprawa' && (
        <g className="oprawa-footer" aria-hidden="true">
          <image
            href={darkLogo}
            x="16"
            y="471"
            width="82"
            height="18"
            preserveAspectRatio="xMinYMid meet"
          />
          {!isLineupAdjusted(lineup) && (
            <text
              className="oprawa-formation"
              x="384"
              y="489"
              textAnchor="end"
            >
              {lineup.formation}
            </text>
          )}
        </g>
      )}
      {getFormationSlots(lineup.formation).map((slot) => {
        const player = lineup.players[slot.id]
        const captain = player && player.id === lineup.captainId
        const selected = selectedSlotId === slot.id
        const dragging = dragView?.sourceSlotId === slot.id
        const dropTarget = dragView?.targetSlotId === slot.id
        const badgeReference = findBadge(player?.badge, clubCatalog)
        const badgeKey = badgeReference
          ? `${badgeReference.category}:${badgeReference.id}`
          : ''
        const availableBadge =
          badgeReference && !failedBadgeIds.has(badgeKey)
            ? badgeReference
            : undefined
        const replacement = player?.marker === 'badge'
          ? availableBadge?.image
          : player?.marker?.src
        const badge = replacement ? undefined : availableBadge
        const replacementProps = replacement ? {
          className: 'player-replacement',
          href: replacement,
          preserveAspectRatio: 'xMidYMid meet',
          onError: () => {
            if (player?.marker === 'badge') {
              setFailedBadgeIds((current) => new Set(current).add(badgeKey))
            }
          },
        } : undefined
        const position = dragging
          ? dragView.position
          : getSlotPosition(lineup, slot.id)
        const viewBoxPosition = { x: position.x * 4, y: position.y * 5 }
        const sack = style === 'kartoflisko'
        const keeper = slot.id === 'gk'
        const color = player && (shirtColor(player, keeper) ??
          (sack ? defaultColor(style, keeper) : undefined))
        const customShirt = player && color
          ? coloredShirt(style, player.id, slot.id === 'gk', color)
          : undefined
        const ink = color ? {
          fill: numberColor(color),
          stroke: sack ? (numberColor(color) === '#FFFFFF' ? '#111827' : '#FFF8DD') : 'none',
        } : undefined
        const shirt = selected
          ? selectedShirt
          : slot.id === 'gk'
            ? keeperShirt
            : outfieldShirt
        const uniwersumShirt =
          slot.id === 'gk'
            ? selected
              ? UNIWER_ASSETS.shirts.selectedKeeper
              : UNIWER_ASSETS.shirts.keeper
            : selected
              ? UNIWER_ASSETS.shirts.selected
              : getUniwersumExpression(player?.id ?? slot.id)
        const fittedName: {
          text: string
          fontSize: number
          plateWidth?: number
          plateHeight?: number
          badgeX?: number
          textX?: number
          textY?: number
        } | null = player
          ? style === 'uniwersum'
            ? getUniwersumLabel(
                player.name,
                Boolean(badge),
                uniwersumFontReady,
              )
            : style === 'oprawa'
              ? fitOprawaLabel(
                  player.name,
                  Boolean(badge),
                  oprawaFontReady,
                )
              : displayName(player.name, Boolean(badge))
          : null
        const badgeTextX =
          (style === 'professional' || sack) && badge && fittedName
            ? -(
                BADGE_TEXT_OFFSET +
                Array.from(fittedName.text).length *
                  fittedName.fontSize *
                  0.56
              ) /
                2 +
              BADGE_TEXT_OFFSET
            : 0
        const badgeImageX =
          (style === 'professional' || sack) && badge
            ? badgeTextX - BADGE_TEXT_OFFSET
            : -34
        const uniwersumLabelWidth = fittedName?.plateWidth ?? 170
        const uniwersumBadgeX = -uniwersumLabelWidth / 2 + 12
        const oprawaLabelWidth = fittedName?.plateWidth ?? 68

        return (
          <g
            key={slot.id}
            data-slot-id={slot.id}
            ref={(node) => {
              if (node) markerRefs.current.set(slot.id, node)
              else markerRefs.current.delete(slot.id)
            }}
            className={`pitch-marker${selected ? ' is-selected' : ''}${player ? ' is-filled' : ''}${dragging ? ' is-source' : ''}${dropTarget ? ' is-drop-target' : ''}`}
            transform={
              style === 'oprawa'
                ? toOprawaMarkerTransform(position)
                : `translate(${viewBoxPosition.x} ${viewBoxPosition.y})`
            }
            role="button"
            aria-label={
              player
                ? `${slot.name}: ${player.name}${captain ? ', captain' : ''}${player.number ? `, number ${player.number}` : ''}${badgeReference ? `, ${badgeReference.name} badge` : ''}`
                : `${slot.name}: vacant`
            }
            aria-pressed={selected}
            tabIndex={0}
            onClick={(event) => {
              if (suppressClickRef.current) {
                event.preventDefault()
                suppressClickRef.current = false
                return
              }
              onSelectSlot(slot.id)
            }}
            onPointerDown={(event) => handlePointerDown(event, slot.id)}
            onPointerMove={updateDrag}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => cancelDrag(true)}
            onLostPointerCapture={(event) => {
              if (dragRef.current?.pointerId === event.pointerId) {
                cancelDrag(true)
              }
            }}
            onKeyDown={(event) => handleMarkerKeyDown(event, slot.id)}
          >
            <rect
              className="marker-focus"
              x={style === 'oprawa' ? '-34' : '-39'}
              y={style === 'oprawa' ? '-40' : '-45'}
              width={style === 'oprawa' ? '68' : '78'}
              height={style === 'oprawa' ? '73' : '75'}
              rx="8"
            />
            {style === 'oprawa' && selected && (
              <path
                className="oprawa-selection-corners"
                d="M-33 -38h9 M-33 -38v9 M33 -38h-9 M33 -38v9 M-33 31h9 M-33 31v-9 M33 31h-9 M33 31v-9"
                aria-hidden="true"
              />
            )}
            {player && style === 'oprawa' ? (
              <>
                <image
                  className="oprawa-pennant"
                  href={customShirt ?? (slot.id === 'gk'
                    ? OPRAWA_ASSETS.pennants.keeper
                    : OPRAWA_ASSETS.pennants.outfield)}
                  x="-24"
                  y="-30"
                  width="48"
                  height={replacement ? 38 : 45}
                  preserveAspectRatio="xMidYMid meet"
                  {...replacementProps}
                  aria-hidden="true"
                />
                {!replacement && player.number && (
                  <text
                    className="oprawa-player-number"
                    style={ink}
                    x="0"
                    y="-10"
                    aria-hidden="true"
                  >
                    {player.number}
                  </text>
                )}
                <image
                  className="player-nameplate"
                  href={
                    selected
                      ? OPRAWA_ASSETS.nameplates.selected
                      : OPRAWA_ASSETS.nameplates.normal
                  }
                  x={-oprawaLabelWidth / 2}
                  y="9"
                  width={oprawaLabelWidth}
                  height={
                    fittedName?.plateHeight ??
                    (oprawaLabelWidth * 60) / 170
                  }
                  preserveAspectRatio="none"
                  aria-hidden="true"
                />
                {badge && (
                  <image
                    className="player-badge"
                    href={badge.image}
                    x={fittedName?.badgeX ?? -oprawaLabelWidth / 2 + 5}
                    y="12"
                    width="8"
                    height="8"
                    preserveAspectRatio="xMidYMid meet"
                    aria-hidden="true"
                    onError={() => {
                      setFailedBadgeIds((current) =>
                        new Set(current).add(badgeKey),
                      )
                    }}
                  />
                )}
                <text
                  className={`oprawa-player-name${badge ? ' has-badge' : ''}`}
                  x={fittedName?.textX ?? 0}
                  y={
                    fittedName?.textY ??
                    9 + (oprawaLabelWidth * 60 * 0.68) / 170
                  }
                  fontSize={fittedName?.fontSize}
                  aria-hidden="true"
                >
                  {fittedName?.text}
                </text>
              </>
            ) : player && style === 'uniwersum' ? (
              <g
                className="uniwersum-player-art"
                transform={`scale(${UNIWER_SCALE})`}
              >
                {selected && (
                  <image
                    className="selection-rays"
                    href={UNIWER_ASSETS.selectionRays}
                    x="-109"
                    y="-116"
                    width="218"
                    height="162"
                    aria-hidden="true"
                  />
                )}
                <g
                  className="uniwersum-shirt-group"
                  transform={`rotate(${(hashPlayerId(player.id) % 5) - 2} 0 -18)`}
                >
                  <image
                    className="player-shirt"
                    href={customShirt ?? uniwersumShirt}
                    x="-79"
                    y="-108"
                    width="158"
                    height={replacement ? 138 : 158}
                    {...replacementProps}
                    aria-hidden="true"
                  />
                  {!replacement && player.number && (
                    <text
                      className="uniwersum-shirt-number"
                      style={ink}
                      x="0"
                      y="16"
                      fontSize={
                        slot.id === 'gk'
                          ? 58
                          : player.number.length === 1
                            ? 62
                            : 55
                      }
                      aria-hidden="true"
                    >
                      {player.number}
                    </text>
                  )}
                </g>
                <g
                  className="uniwersum-label-group"
                  transform="rotate(-1 0 64)"
                >
                  <image
                    className="player-nameplate"
                    href={
                      selected
                        ? UNIWER_ASSETS.selectedNameplate
                        : UNIWER_ASSETS.nameplate
                    }
                    x={-uniwersumLabelWidth / 2}
                    y="34"
                    width={uniwersumLabelWidth}
                    height="60"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  />
                  {badge && (
                    <image
                      className="player-badge"
                      href={badge.image}
                      x={uniwersumBadgeX}
                      y="42"
                      width="40"
                      height="40"
                      preserveAspectRatio="xMidYMid meet"
                      aria-hidden="true"
                      onError={() => {
                        setFailedBadgeIds((current) =>
                          new Set(current).add(badgeKey),
                        )
                      }}
                    />
                  )}
                  <text
                    className="uniwersum-player-name"
                    x={badge ? 22 : 0}
                    y="74"
                    fontSize={fittedName?.fontSize}
                    aria-hidden="true"
                  >
                    {fittedName?.text}
                  </text>
                </g>
              </g>
            ) : player ? (
              <>
                <image
                  className="player-shirt"
                  href={customShirt ?? shirt}
                  x="-32"
                  y={sack && !replacement ? -49 : -42}
                  width="64"
                  height={sack && !replacement ? 63 : 51.66}
                  {...replacementProps}
                  aria-hidden="true"
                />
                {!replacement && player.number && (
                  <text className="shirt-number" style={ink} x="0" y={sack ? -3 : 2} aria-hidden="true">
                    {player.number}
                  </text>
                )}
                <rect
                  className="player-nameplate"
                  x={SLOT_MARKER_BOUNDS.left}
                  y="13"
                  width={SLOT_MARKER_BOUNDS.right - SLOT_MARKER_BOUNDS.left}
                  height="22"
                  rx="5"
                />
                {badge && (
                  <image
                    className="player-badge"
                    href={badge.image}
                    x={badgeImageX}
                    y="16"
                    width={BADGE_SIZE}
                    height={BADGE_SIZE}
                    preserveAspectRatio="xMidYMid meet"
                    aria-hidden="true"
                    onError={() => {
                      setFailedBadgeIds((current) =>
                        new Set(current).add(badgeKey),
                      )
                    }}
                  />
                )}
                <text
                  className={`player-name${badge ? ' has-badge' : ''}`}
                  x={badge ? badgeTextX : '0'}
                  y="28"
                  fontSize={fittedName?.fontSize}
                  aria-hidden="true"
                >
                  {fittedName?.text}
                </text>
              </>
            ) : (
              style === 'oprawa' ? (
                <>
                  <rect
                    x="-22"
                    y="-24"
                    width="44"
                    height="57"
                    fill="transparent"
                    aria-hidden="true"
                  />
                  <image
                    className="oprawa-vacancy"
                    href={OPRAWA_ASSETS.vacancy}
                    x="-22"
                    y="-24"
                    width="44"
                    height="45.5"
                    preserveAspectRatio="xMidYMid meet"
                    aria-hidden="true"
                  />
                  <rect
                    x="-19"
                    y="16"
                    width="38"
                    height="17"
                    fill={OPRAWA_PRESENTATION.colors.cream}
                    aria-hidden="true"
                  />
                  <text
                    className="oprawa-vacant-role"
                    x="0"
                    y="30"
                    aria-hidden="true"
                  >
                    {slot.role}
                  </text>
                </>
              ) : style === 'uniwersum' ? (
                <g transform={`scale(${UNIWER_SCALE})`}>
                  <circle
                    r={UNIWER_VACANCY_RADIUS}
                    fill="transparent"
                    aria-hidden="true"
                  />
                  <image
                    className="uniwersum-vacancy"
                    href={UNIWER_ASSETS.vacancy}
                    x={-UNIWER_VACANCY_RADIUS}
                    y={-UNIWER_VACANCY_RADIUS}
                    width={UNIWER_VACANCY_RADIUS * 2}
                    height={UNIWER_VACANCY_RADIUS * 2}
                    aria-hidden="true"
                  />
                  <text
                    className="uniwersum-vacant-role"
                    x="0"
                    y="45"
                    fontSize="40"
                    aria-hidden="true"
                  >
                    {slot.role}
                  </text>
                </g>
              ) : (
                <>
                  <circle className="vacant-marker" cx="0" cy="0" r="30" />
                  <path className="vacant-plus" d="M0 -9v18M-9 0h18" />
                  <text className="vacant-role" x="0" y="17">
                    {slot.role}
                  </text>
                </>
              )
            )}
            {captain && <CaptainMark style={style} />}
          </g>
        )
      })}
    </svg>
  )
})

// The PNG uses this same SVG. Draw the C as a path so it fits in every typeface.
function CaptainMark({ style }: { style: LineupStyle }) {
  return (
    <g
      className="captain-mark"
      aria-hidden="true"
      pointerEvents="none"
      transform={style === 'oprawa' ? 'translate(24 -26)' : 'translate(25 -31)'}
      fill="#ffda48"
      stroke="#12221c"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      {style === 'oprawa' ? (
        <rect x="-9" y="-8" width="18" height="16" transform="rotate(-8)" fill="#f6e8cc" />
      ) : style === 'uniwersum' ? (
        <path d="M0 -11 4 -8 9 -8 9 -3 12 1 8 5 7 10 2 9 -3 11 -6 7 -11 5 -9 0 -11 -5 -6 -7 -4 -11Z" />
      ) : (
        <circle r="9" />
      )}
      <path d="M3 -3.5a4.6 4.6 0 1 0 0 7" fill="none" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  )
}

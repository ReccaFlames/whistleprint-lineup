import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import grassTexture from '../assets/lineup/pitch.png'
import outfieldShirt from '../assets/lineup/shirt.svg'
import keeperShirt from '../assets/lineup/shirt-keeper.svg'
import selectedShirt from '../assets/lineup/shirt-selected.svg'
import { findBadge, type BadgeCatalogEntry } from './badges'
import {
  clampPitchPosition,
  getFormationSlots,
  getSlotPosition,
  isPointOnSlot,
  isPositionAllowed,
  SLOT_MARKER_BOUNDS,
  type Lineup,
  type PitchPosition,
  type SlotId,
} from './model'

type PitchProps = {
  lineup: Lineup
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

export const Pitch = forwardRef<PitchHandle, PitchProps>(function Pitch(
  {
    lineup,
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
      className={`pitch${dragView ? ' is-dragging' : ''}`}
      viewBox="0 0 400 500"
      role="group"
      aria-label={`${lineup.formation} football pitch`}
    >
      <desc>
        Drag players to move them. Drop on another position to swap. Focus a
        player and use the arrow keys to nudge; hold Shift for larger steps.
      </desc>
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
      {getFormationSlots(lineup.formation).map((slot) => {
        const player = lineup.players[slot.id]
        const selected = selectedSlotId === slot.id
        const dragging = dragView?.sourceSlotId === slot.id
        const dropTarget = dragView?.targetSlotId === slot.id
        const badgeReference = findBadge(player?.badge, clubCatalog)
        const badgeKey = badgeReference
          ? `${badgeReference.category}:${badgeReference.id}`
          : ''
        const badge =
          badgeReference && !failedBadgeIds.has(badgeKey)
            ? badgeReference
            : undefined
        const position = dragging
          ? dragView.position
          : getSlotPosition(lineup, slot.id)
        const shirt = selected
          ? selectedShirt
          : slot.id === 'gk'
            ? keeperShirt
            : outfieldShirt
        const fittedName = player
          ? displayName(player.name, Boolean(badge))
          : null
        const badgeTextX =
          badge && fittedName
            ? -(
                BADGE_TEXT_OFFSET +
                Array.from(fittedName.text).length *
                  fittedName.fontSize *
                  0.56
              ) /
                2 +
              BADGE_TEXT_OFFSET
            : 0
        const badgeImageX = badge ? badgeTextX - BADGE_TEXT_OFFSET : -34

        return (
          <g
            key={slot.id}
            data-slot-id={slot.id}
            ref={(node) => {
              if (node) markerRefs.current.set(slot.id, node)
              else markerRefs.current.delete(slot.id)
            }}
            className={`pitch-marker${selected ? ' is-selected' : ''}${player ? ' is-filled' : ''}${dragging ? ' is-source' : ''}${dropTarget ? ' is-drop-target' : ''}`}
            transform={`translate(${position.x * 4} ${position.y * 5})`}
            role="button"
            aria-label={
              player
                ? `${slot.name}: ${player.name}${player.number ? `, number ${player.number}` : ''}${badgeReference ? `, ${badgeReference.name} badge` : ''}`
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
            <rect className="marker-focus" x="-39" y="-45" width="78" height="75" rx="8" />
            {player ? (
              <>
                <image href={shirt} x="-32" y="-42" width="64" height="51.66" />
                {player.number && (
                  <text className="shirt-number" x="0" y="2">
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
                >
                  {fittedName?.text}
                </text>
              </>
            ) : (
              <>
                <circle className="vacant-marker" cx="0" cy="0" r="30" />
                <path className="vacant-plus" d="M0 -9v18M-9 0h18" />
                <text className="vacant-role" x="0" y="17">
                  {slot.role}
                </text>
              </>
            )}
          </g>
        )
      })}
    </svg>
  )
})

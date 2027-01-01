export const SLOT_IDS = [
  'gk',
  'lb',
  'lcb',
  'rcb',
  'rb',
  'lcm',
  'cm',
  'rcm',
  'lw',
  'st',
  'rw',
] as const

export type SlotId = (typeof SLOT_IDS)[number]

export const FORMATION_OPTIONS = [
  { id: '4-2-3-1', label: '4-2-3-1' },
  { id: '4-3-3', label: '4-3-3' },
  { id: '4-4-2', label: '4-4-2' },
  { id: '3-5-2', label: '3-5-2' },
  { id: '3-4-2-1', label: '3-4-2-1' },
  { id: '3-4-3', label: '3-4-3' },
] as const

export type FormationId = (typeof FORMATION_OPTIONS)[number]['id']

export type PitchPosition = {
  x: number
  y: number
}

type FormationSlot = PitchPosition & {
  name: string
  role: string
}

export type SlotDefinition = FormationSlot & {
  id: SlotId
}

type FormationMap = Record<FormationId, Record<SlotId, FormationSlot>>

export const FORMATIONS = {
  '4-3-3': {
    gk: { name: 'Goalkeeper', role: 'GK', x: 50, y: 88 },
    lb: { name: 'Left back', role: 'LB', x: 14, y: 67 },
    lcb: { name: 'Left centre back', role: 'LCB', x: 38, y: 67 },
    rcb: { name: 'Right centre back', role: 'RCB', x: 62, y: 67 },
    rb: { name: 'Right back', role: 'RB', x: 86, y: 67 },
    lcm: { name: 'Left central midfield', role: 'LCM', x: 18, y: 42 },
    cm: { name: 'Central midfield', role: 'CM', x: 50, y: 42 },
    rcm: { name: 'Right central midfield', role: 'RCM', x: 82, y: 42 },
    lw: { name: 'Left wing', role: 'LW', x: 18, y: 17 },
    st: { name: 'Striker', role: 'ST', x: 50, y: 17 },
    rw: { name: 'Right wing', role: 'RW', x: 82, y: 17 },
  },
  '4-4-2': {
    gk: { name: 'Goalkeeper', role: 'GK', x: 50, y: 88 },
    lb: { name: 'Left back', role: 'LB', x: 14, y: 67 },
    lcb: { name: 'Left centre back', role: 'LCB', x: 38, y: 67 },
    rcb: { name: 'Right centre back', role: 'RCB', x: 62, y: 67 },
    rb: { name: 'Right back', role: 'RB', x: 86, y: 67 },
    lcm: { name: 'Left central midfield', role: 'LCM', x: 38, y: 42 },
    cm: { name: 'Right central midfield', role: 'RCM', x: 62, y: 42 },
    rcm: { name: 'Right striker', role: 'RS', x: 65, y: 17 },
    lw: { name: 'Left midfield', role: 'LM', x: 14, y: 42 },
    st: { name: 'Left striker', role: 'LS', x: 35, y: 17 },
    rw: { name: 'Right midfield', role: 'RM', x: 86, y: 42 },
  },
  '4-2-3-1': {
    gk: { name: 'Goalkeeper', role: 'GK', x: 50, y: 88 },
    lb: { name: 'Left back', role: 'LB', x: 14, y: 67 },
    lcb: { name: 'Left centre back', role: 'LCB', x: 38, y: 67 },
    rcb: { name: 'Right centre back', role: 'RCB', x: 62, y: 67 },
    rb: { name: 'Right back', role: 'RB', x: 86, y: 67 },
    lcm: { name: 'Left defensive midfield', role: 'LDM', x: 34, y: 48 },
    cm: { name: 'Right defensive midfield', role: 'RDM', x: 66, y: 48 },
    rcm: { name: 'Attacking midfield', role: 'CAM', x: 50, y: 29 },
    lw: { name: 'Left attacking midfield', role: 'LAM', x: 18, y: 29 },
    st: { name: 'Striker', role: 'ST', x: 50, y: 11 },
    rw: { name: 'Right attacking midfield', role: 'RAM', x: 82, y: 29 },
  },
  '3-5-2': {
    gk: { name: 'Goalkeeper', role: 'GK', x: 50, y: 88 },
    lb: { name: 'Left centre back', role: 'LCB', x: 25, y: 67 },
    lcb: { name: 'Centre back', role: 'CB', x: 50, y: 67 },
    rcb: { name: 'Right centre back', role: 'RCB', x: 75, y: 67 },
    rb: { name: 'Left wing-back', role: 'LWB', x: 12, y: 42 },
    lcm: { name: 'Left central midfield', role: 'LCM', x: 31, y: 42 },
    cm: { name: 'Central midfield', role: 'CM', x: 50, y: 42 },
    rcm: { name: 'Right central midfield', role: 'RCM', x: 69, y: 42 },
    lw: { name: 'Right wing-back', role: 'RWB', x: 88, y: 42 },
    st: { name: 'Left striker', role: 'LS', x: 38, y: 17 },
    rw: { name: 'Right striker', role: 'RS', x: 62, y: 17 },
  },
  '3-4-2-1': {
    gk: { name: 'Goalkeeper', role: 'GK', x: 50, y: 88 },
    lb: { name: 'Left centre back', role: 'LCB', x: 25, y: 67 },
    lcb: { name: 'Centre back', role: 'CB', x: 50, y: 67 },
    rcb: { name: 'Right centre back', role: 'RCB', x: 75, y: 67 },
    rb: { name: 'Left wing-back', role: 'LWB', x: 14, y: 42 },
    lcm: { name: 'Left central midfield', role: 'LCM', x: 38, y: 42 },
    cm: { name: 'Right central midfield', role: 'RCM', x: 62, y: 42 },
    rcm: { name: 'Right wing-back', role: 'RWB', x: 86, y: 42 },
    lw: { name: 'Left attacking midfield', role: 'LAM', x: 34, y: 29 },
    st: { name: 'Striker', role: 'ST', x: 50, y: 11 },
    rw: { name: 'Right attacking midfield', role: 'RAM', x: 66, y: 29 },
  },
  '3-4-3': {
    gk: { name: 'Goalkeeper', role: 'GK', x: 50, y: 88 },
    lb: { name: 'Left centre back', role: 'LCB', x: 25, y: 67 },
    lcb: { name: 'Centre back', role: 'CB', x: 50, y: 67 },
    rcb: { name: 'Right centre back', role: 'RCB', x: 75, y: 67 },
    rb: { name: 'Left wing-back', role: 'LWB', x: 14, y: 42 },
    lcm: { name: 'Left central midfield', role: 'LCM', x: 38, y: 42 },
    cm: { name: 'Right central midfield', role: 'RCM', x: 62, y: 42 },
    rcm: { name: 'Right wing-back', role: 'RWB', x: 86, y: 42 },
    lw: { name: 'Left wing', role: 'LW', x: 18, y: 17 },
    st: { name: 'Striker', role: 'ST', x: 50, y: 17 },
    rw: { name: 'Right wing', role: 'RW', x: 82, y: 17 },
  },
} satisfies FormationMap

export const SLOT_MARKER_BOUNDS = {
  left: -37,
  right: 37,
  top: -42,
  bottom: 35,
} as const

const FIELD_BOUNDS = {
  left: 11,
  right: 389,
  top: 11,
  bottom: 489,
} as const

export type Player = {
  id: string
  name: string
  pitchLabel?: string
  number?: string
  marker?: 'badge' | { src: string }
  shirtColor?: string
  badge?: BadgeReference
}

export type BadgeCategory = 'club' | 'flag'

export type BadgeReference = {
  category: BadgeCategory
  id: string
}

export const TEAM_ROLES = [
  { key: 'captainId', label: 'Captain' },
  { key: 'viceCaptainId', label: 'Vice-captain' },
  { key: 'penaltiesId', label: 'Penalties' },
  { key: 'freeKicksId', label: 'Free kicks' },
  { key: 'cornersId', label: 'Corners' },
] as const

type RoleKey = (typeof TEAM_ROLES)[number]['key']
export type RoleLegend = { label: string; name: string }[]

export type Lineup = Partial<Record<RoleKey, string>> & {
  title: string
  formation: FormationId
  showRoleLegend?: boolean
  outfieldColor?: string
  goalkeeperColor?: string
  players: Partial<Record<SlotId, Player>>
  positions: Partial<Record<SlotId, PitchPosition>>
}

export function isFormationId(value: string): value is FormationId {
  return FORMATION_OPTIONS.some((formation) => formation.id === value)
}

export function getFormationSlots(formation: FormationId): SlotDefinition[] {
  return SLOT_IDS.map((id) => ({ id, ...FORMATIONS[formation][id] })).sort(
    (first, second) => second.y - first.y || first.x - second.x,
  )
}

export function getSlotPosition(lineup: Lineup, slotId: SlotId): PitchPosition {
  return lineup.positions[slotId] ?? FORMATIONS[lineup.formation][slotId]
}

export function createEmptyLineup(): Lineup {
  return { title: '', formation: '4-3-3', players: {}, positions: {} }
}

export function assignPlayer(
  lineup: Lineup,
  slotId: SlotId,
  name: string,
  number: string,
  newPlayerId: string,
): Lineup {
  const currentPlayer = lineup.players[slotId]
  const player: Player = currentPlayer
    ? { ...currentPlayer, name }
    : { id: newPlayerId, name }

  if (number) {
    player.number = number
  } else {
    delete player.number
  }

  return {
    ...lineup,
    players: { ...lineup.players, [slotId]: player },
  }
}

export function updatePitchLabel(lineup: Lineup, slot: SlotId, value: string): Lineup {
  const current = lineup.players[slot]
  if (!current) return lineup
  const player = { ...current }
  const label = value.trim()
  if (label) player.pitchLabel = label
  else delete player.pitchLabel
  return { ...lineup, players: { ...lineup.players, [slot]: player } }
}

export function updatePlayerNumber(
  lineup: Lineup,
  slotId: SlotId,
  number: string,
): Lineup {
  const currentPlayer = lineup.players[slotId]
  if (!currentPlayer) return lineup

  const player = { ...currentPlayer }
  if (number) {
    player.number = number
  } else {
    delete player.number
  }

  return {
    ...lineup,
    players: { ...lineup.players, [slotId]: player },
  }
}

export function updateShirtColor(
  lineup: Lineup,
  slotId: SlotId,
  color: string | undefined,
): Lineup {
  const current = lineup.players[slotId]
  if (!current) return lineup
  const player = { ...current }
  if (color) player.shirtColor = color
  else delete player.shirtColor
  return { ...lineup, players: { ...lineup.players, [slotId]: player } }
}

export function updatePlayerMarker(
  lineup: Lineup,
  slotId: SlotId,
  marker: Player['marker'],
): Lineup {
  const current = lineup.players[slotId]
  if (!current || (marker === 'badge' && !current.badge)) return lineup
  const player = { ...current }
  if (marker) player.marker = marker
  else delete player.marker
  return { ...lineup, players: { ...lineup.players, [slotId]: player } }
}

export function updatePlayerBadge(
  lineup: Lineup,
  slotId: SlotId,
  badge: BadgeReference | undefined,
): Lineup {
  const currentPlayer = lineup.players[slotId]
  if (!currentPlayer) return lineup

  const player = { ...currentPlayer }
  if (badge) {
    player.badge = badge
  } else {
    delete player.badge
    if (player.marker === 'badge') delete player.marker
  }

  return {
    ...lineup,
    players: { ...lineup.players, [slotId]: player },
  }
}

export function assignRole(lineup: Lineup, key: RoleKey, playerId: string): Lineup {
  if (playerId && !Object.values(lineup.players).some((player) => player.id === playerId)) {
    return lineup
  }
  const updated = { ...lineup }
  if (!playerId) {
    delete updated[key]
  } else {
    if (key === 'captainId' && playerId === lineup.viceCaptainId) delete updated.viceCaptainId
    if (key === 'viceCaptainId' && playerId === lineup.captainId) return lineup
    updated[key] = playerId
  }
  return updated
}

export function toggleCaptain(lineup: Lineup, slotId: SlotId): Lineup {
  const player = lineup.players[slotId]
  if (!player) return lineup
  return assignRole(lineup, 'captainId', player.id === lineup.captainId ? '' : player.id)
}

export function getRoleLegend(lineup: Lineup, translate: (text: string) => string): RoleLegend {
  if (!lineup.showRoleLegend) return []
  const players = Object.values(lineup.players)
  return TEAM_ROLES.flatMap(({ key, label }) => {
    const holder = players.find((player) => player.id === lineup[key])
    return holder ? [{ label: translate(label), name: holder.pitchLabel ?? holder.name }] : []
  })
}

export function clearPlayer(lineup: Lineup, slotId: SlotId): Lineup {
  const player = lineup.players[slotId]
  if (!player) return lineup

  const updated = { ...lineup, players: { ...lineup.players } }
  delete updated.players[slotId]
  for (const { key } of TEAM_ROLES) {
    if (player.id === lineup[key]) delete updated[key]
  }
  return updated
}

export function swapPlayers(
  lineup: Lineup,
  sourceSlotId: SlotId,
  targetSlotId: SlotId,
): Lineup {
  const sourcePlayer = lineup.players[sourceSlotId]
  if (!sourcePlayer || sourceSlotId === targetSlotId) return lineup

  const targetPlayer = lineup.players[targetSlotId]
  const players = { ...lineup.players }
  if (targetPlayer) {
    players[sourceSlotId] = targetPlayer
  } else {
    delete players[sourceSlotId]
  }
  players[targetSlotId] = sourcePlayer

  return { ...lineup, players }
}

export function changeFormation(
  lineup: Lineup,
  formation: FormationId,
): Lineup {
  if (lineup.formation === formation) return lineup
  return { ...lineup, formation, positions: {} }
}

export function moveSlot(
  lineup: Lineup,
  slotId: SlotId,
  position: PitchPosition,
): Lineup {
  const presetPosition = FORMATIONS[lineup.formation][slotId]
  const positions = { ...lineup.positions }

  if (
    Math.abs(position.x - presetPosition.x) < 0.01 &&
    Math.abs(position.y - presetPosition.y) < 0.01
  ) {
    delete positions[slotId]
  } else {
    positions[slotId] = position
  }

  return { ...lineup, positions }
}

export function resetPositions(lineup: Lineup): Lineup {
  if (Object.keys(lineup.positions).length === 0) return lineup
  return { ...lineup, positions: {} }
}

export function isLineupAdjusted(lineup: Lineup): boolean {
  return SLOT_IDS.some((slotId) => {
    const position = lineup.positions[slotId]
    if (!position) return false
    const presetPosition = FORMATIONS[lineup.formation][slotId]
    return (
      Math.abs(position.x - presetPosition.x) >= 0.01 ||
      Math.abs(position.y - presetPosition.y) >= 0.01
    )
  })
}

export function isPositionAllowed(
  lineup: Lineup,
  slotId: SlotId,
  candidate: PitchPosition,
): boolean {
  const candidateBounds = getMarkerBounds(candidate)
  if (
    candidateBounds.left < FIELD_BOUNDS.left ||
    candidateBounds.right > FIELD_BOUNDS.right ||
    candidateBounds.top < FIELD_BOUNDS.top ||
    candidateBounds.bottom > FIELD_BOUNDS.bottom
  ) {
    return false
  }

  return getFormationSlots(lineup.formation)
    .filter((slot) => slot.id !== slotId)
    .every((slot) => !boundsOverlap(candidateBounds, getMarkerBounds(getSlotPosition(lineup, slot.id))))
}

export function clampPitchPosition(position: PitchPosition): PitchPosition {
  const minX = ((FIELD_BOUNDS.left - SLOT_MARKER_BOUNDS.left) / 400) * 100
  const maxX = ((FIELD_BOUNDS.right - SLOT_MARKER_BOUNDS.right) / 400) * 100
  const minY = ((FIELD_BOUNDS.top - SLOT_MARKER_BOUNDS.top) / 500) * 100
  const maxY = ((FIELD_BOUNDS.bottom - SLOT_MARKER_BOUNDS.bottom) / 500) * 100

  return {
    x: Math.max(minX, Math.min(maxX, position.x)),
    y: Math.max(minY, Math.min(maxY, position.y)),
  }
}

export function isPointOnSlot(
  lineup: Lineup,
  slotId: SlotId,
  point: PitchPosition,
): boolean {
  const pointX = point.x * 4
  const pointY = point.y * 5
  const bounds = getMarkerBounds(getSlotPosition(lineup, slotId))

  return (
    pointX >= bounds.left &&
    pointX <= bounds.right &&
    pointY >= bounds.top &&
    pointY <= bounds.bottom
  )
}

export function findNextEmptySlot(
  lineup: Lineup,
  currentSlotId: SlotId,
): SlotId | null {
  const slots = getFormationSlots(lineup.formation)
  const currentIndex = slots.findIndex((slot) => slot.id === currentSlotId)

  for (let offset = 1; offset <= slots.length; offset += 1) {
    const slot = slots[(currentIndex + offset) % slots.length]
    if (!lineup.players[slot.id]) return slot.id
  }

  return null
}

function getMarkerBounds(position: PitchPosition) {
  const x = position.x * 4
  const y = position.y * 5

  return {
    left: x + SLOT_MARKER_BOUNDS.left,
    right: x + SLOT_MARKER_BOUNDS.right,
    top: y + SLOT_MARKER_BOUNDS.top,
    bottom: y + SLOT_MARKER_BOUNDS.bottom,
  }
}

function boundsOverlap(
  first: ReturnType<typeof getMarkerBounds>,
  second: ReturnType<typeof getMarkerBounds>,
) {
  return (
    first.left <= second.right &&
    first.right >= second.left &&
    first.top <= second.bottom &&
    first.bottom >= second.top
  )
}

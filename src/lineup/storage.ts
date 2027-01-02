import {
  SLOT_IDS,
  TEAM_ROLES,
  createEmptyLineup,
  isFormationId,
  isPositionAllowed,
  type Lineup,
  type PitchPosition,
  type Player,
  type SlotId,
} from './model'

const STORAGE_KEY = 'whistleprint.lineup.v1'
const IMAGES_KEY = STORAGE_KEY + '.images'
const DRAFT_VERSION = 2

export type DraftStatus =
  | 'not-saved'
  | 'restored'
  | 'saved'
  | 'unavailable'
  | 'recovery-error'

export type DraftLoadResult = {
  lineup: Lineup
  status: DraftStatus
}

export function loadDraft(): DraftLoadResult {
  let serialized: string | null
  try {
    serialized = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return { lineup: createEmptyLineup(), status: 'unavailable' }
  }

  if (serialized === null) {
    return { lineup: createEmptyLineup(), status: 'not-saved' }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch {
    return { lineup: createEmptyLineup(), status: 'recovery-error' }
  }

  const lineup = parseDraft(parsed, readImages())
  return lineup
    ? { lineup, status: 'restored' }
    : { lineup: createEmptyLineup(), status: 'recovery-error' }
}

function readImages(): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(IMAGES_KEY) ?? '{}')
  } catch {
    // A missing image cache should not prevent recovery of player details.
  }
}

export function snapshot(lineup: Lineup) {
  // Keep thumbnails out of the draft and discard images removed from this XI.
  const images: Record<string, string> = Object.create(null)
  for (const player of Object.values(lineup.players)) {
    if (typeof player.marker === 'object') images[player.id] = player.marker.src
  }
  const draft = JSON.stringify({ version: DRAFT_VERSION, lineup }, (key, value) =>
    key === 'marker' && typeof value === 'object' ? 'photo' : value,
  )
  return { draft, images }
}

export function saveDraft(lineup: Lineup): boolean {
  try {
    const { images, draft } = snapshot(lineup)
    const storage = window.localStorage
    if (Object.keys(images).length) storage.setItem(IMAGES_KEY, JSON.stringify(images))
    else if (storage.getItem(IMAGES_KEY)) storage.removeItem(IMAGES_KEY)
    storage.setItem(STORAGE_KEY, draft)
    return true
  } catch {
    return false
  }
}

export function parseDraft(value: unknown, images: unknown): Lineup | null {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ['version', 'lineup']) ||
    (value.version !== 1 && value.version !== DRAFT_VERSION) ||
    !isRecord(value.lineup) ||
    !hasOnlyKeys(value.lineup, [
      'title', 'formation', 'players', 'positions', 'outfieldColor', 'goalkeeperColor',
      'showRoleLegend', ...TEAM_ROLES.map(({ key }) => key),
    ]) ||
    typeof value.lineup.title !== 'string' ||
    typeof value.lineup.formation !== 'string' ||
    !isFormationId(value.lineup.formation)
  ) {
    return null
  }

  const players = parsePlayers(value.lineup.players, value.version, images)
  const positions = parsePositions(value.lineup.positions)
  if (!players || !positions) return null

  const lineup: Lineup = {
    title: value.lineup.title,
    formation: value.lineup.formation,
    players,
    positions,
  }

  for (const key of ['outfieldColor', 'goalkeeperColor'] as const) {
    const color = value.lineup[key]
    if (color === undefined) continue
    if (value.version === 1 || typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) {
      return null
    }
    lineup[key] = color
  }

  for (const { key } of TEAM_ROLES) {
    const id = value.lineup[key]
    if (id === undefined) continue
    if (
      value.version === 1 ||
      typeof id !== 'string' ||
      !Object.values(players).some((player) => player.id === id)
    ) return null
    lineup[key] = id
  }
  if (lineup.captainId && lineup.captainId === lineup.viceCaptainId) return null
  const { showRoleLegend } = value.lineup
  if (showRoleLegend !== undefined) {
    if (value.version === 1 || typeof showRoleLegend !== 'boolean') return null
    lineup.showRoleLegend = showRoleLegend
  }

  for (const slotId of SLOT_IDS) {
    const position = positions[slotId]
    if (position && !isPositionAllowed(lineup, slotId, position)) return null
  }

  return lineup
}

function parsePlayers(
  value: unknown,
  version: 1 | 2,
  images: unknown,
): Partial<Record<SlotId, Player>> | null {
  if (!isRecord(value)) return null

  const players: Partial<Record<SlotId, Player>> = {}
  const playerIds = new Set<string>()
  for (const [slotId, playerValue] of Object.entries(value)) {
    if (
      !isSlotId(slotId) ||
      !isRecord(playerValue) ||
      !hasOnlyKeys(
        playerValue,
        version === 1
          ? ['id', 'name', 'number']
          : ['id', 'name', 'number', 'badge', 'shirtColor', 'marker', 'pitchLabel'],
      ) ||
      typeof playerValue.id !== 'string' ||
      playerValue.id.length === 0 ||
      typeof playerValue.name !== 'string' ||
      playerValue.name.trim() !== playerValue.name ||
      playerValue.name.length === 0 ||
      (playerValue.pitchLabel !== undefined &&
        (typeof playerValue.pitchLabel !== 'string' ||
          !playerValue.pitchLabel || playerValue.pitchLabel.trim() !== playerValue.pitchLabel)) ||
      (playerValue.number !== undefined &&
        (typeof playerValue.number !== 'string' ||
          !/^\d{1,2}$/.test(playerValue.number))) ||
      (playerValue.marker !== undefined &&
        playerValue.marker !== 'badge' && playerValue.marker !== 'photo') ||
      (playerValue.shirtColor !== undefined &&
        (typeof playerValue.shirtColor !== 'string' ||
          !/^#[0-9a-f]{6}$/i.test(playerValue.shirtColor))) ||
      (playerValue.badge !== undefined &&
        (version === 1 || !isBadgeReference(playerValue.badge))) ||
      playerIds.has(playerValue.id)
    ) {
      return null
    }

    playerIds.add(playerValue.id)
    const image = isRecord(images) ? images[playerValue.id] : undefined
    const player: Player = {
      id: playerValue.id,
      name: playerValue.name,
      ...(playerValue.pitchLabel && { pitchLabel: playerValue.pitchLabel }),
      ...(playerValue.number === undefined
        ? {}
        : { number: playerValue.number }),
      ...(playerValue.shirtColor && { shirtColor: playerValue.shirtColor }),
      ...(playerValue.badge === undefined
        ? {}
        : { badge: playerValue.badge }),
    }
    if (playerValue.marker === 'badge' && player.badge) player.marker = 'badge'
    if (playerValue.marker === 'photo' && typeof image === 'string' &&
        image.length < 160000 && /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(image)) {
      player.marker = { src: image }
    }
    players[slotId] = player
  }

  return players
}

function isBadgeReference(value: unknown): value is Player['badge'] {
  return (
    isRecord(value) &&
    hasOnlyKeys(value, ['category', 'id']) &&
    (value.category === 'club' || value.category === 'flag') &&
    typeof value.id === 'string' &&
    value.id.length > 0
  )
}

function parsePositions(
  value: unknown,
): Partial<Record<SlotId, PitchPosition>> | null {
  if (!isRecord(value)) return null

  const positions: Partial<Record<SlotId, PitchPosition>> = {}
  for (const [slotId, positionValue] of Object.entries(value)) {
    if (
      !isSlotId(slotId) ||
      !isRecord(positionValue) ||
      !hasOnlyKeys(positionValue, ['x', 'y']) ||
      typeof positionValue.x !== 'number' ||
      !Number.isFinite(positionValue.x) ||
      typeof positionValue.y !== 'number' ||
      !Number.isFinite(positionValue.y)
    ) {
      return null
    }

    positions[slotId] = { x: positionValue.x, y: positionValue.y }
  }

  return positions
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasOnlyKeys(
  value: Record<string, unknown>,
  allowedKeys: string[],
): boolean {
  return Object.keys(value).every((key) => allowedKeys.includes(key))
}

function isSlotId(value: string): value is SlotId {
  return SLOT_IDS.some((slotId) => slotId === value)
}

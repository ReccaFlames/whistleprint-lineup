import { clearPlayer, type Lineup, type SlotId } from './model'

export type Entry = { name: string; number?: string }

export function parsePlayers(text: string): Entry[] {
  return text.split(/\r\n?|\n/).flatMap((line) => {
    const value = line.trim()
    if (!value) return []
    const match = /^(\d{1,2})\.?\s+(.+)$/u.exec(value)
    return match ? [{ number: match[1], name: match[2] }] : [{ name: value }]
  })
}

// A player index occurs exactly once, even when two names are identical.
export function reassign(order: number[], position: number, entry: number) {
  const next = [...order]
  const previous = order.indexOf(entry)
  if (previous < 0) return order
  next[previous] = order[position]
  next[position] = entry
  return next
}

export type Assignment = { slot: SlotId; entry: Entry }

export function applyPlayers(lineup: Lineup, assignments: Assignment[]): Lineup {
  let next = { ...lineup, players: { ...lineup.players } }
  for (const { slot, entry } of assignments) {
    next = clearPlayer(next, slot)
    next.players[slot] = { ...entry, id: crypto.randomUUID() }
  }
  return next
}

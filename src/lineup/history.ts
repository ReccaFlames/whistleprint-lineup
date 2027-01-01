import type { Lineup } from './model'

const limit = 50

export type History = {
  past: Lineup[]
  present: Lineup
  future: Lineup[]
}

export function startHistory(present: Lineup): History {
  return { past: [], present, future: [] }
}

export function recordEdit(history: History, next: Lineup, continuing: boolean): History {
  if (next === history.present) return history
  return {
    past: continuing && history.past.length
      ? history.past
      : [...history.past, history.present].slice(-limit),
    present: next,
    future: [],
  }
}

export function stepHistory(history: History, direction: 'undo' | 'redo'): History {
  const { past, present, future } = history
  if (direction === 'undo') {
    const previous = past.at(-1)
    return previous
      ? { past: past.slice(0, -1), present: previous, future: [...future, present] }
      : history
  }
  const next = future.at(-1)
  return next
    ? { past: [...past, present], present: next, future: future.slice(0, -1) }
    : history
}

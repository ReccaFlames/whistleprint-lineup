import { useText } from '../language'
import { useEffect, useRef, useState } from 'react'
import { getFormationSlots, type Lineup } from './model'
import { parsePlayers, reassign, type Assignment } from './paste'

type Props = {
  lineup: Lineup
  onApply: (assignments: Assignment[]) => void
  onCancel: () => void
}

export function PasteLineup({ lineup, onApply, onCancel }: Props) {
  const t = useText()
  const dialog = useRef<HTMLDialogElement>(null)
  const [text, setText] = useState('')
  const [customOrder, setCustomOrder] = useState<number[] | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const slots = getFormationSlots(lineup.formation)
  const players = parsePlayers(text)
  const overflow = players.length > slots.length
  const order = customOrder ?? slots.map((_, i) => i < players.length ? i : -1)
  const assignments = slots.flatMap(({ id }, index) => {
    const entry = players[order[index]]
    return entry ? [{ slot: id, entry }] : []
  })
  const replacements = assignments.filter(({ slot }) => lineup.players[slot]).length
  const blocked = !players.length || overflow || (replacements > 0 && !confirmed)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  function cancel() {
    dialog.current?.close()
    onCancel()
  }

  return (
    <dialog ref={dialog} className="paste-dialog" aria-labelledby="paste-heading" onCancel={cancel}>
      <h2 id="paste-heading">{t('Paste starting XI')}</h2>
      <label htmlFor="paste-players">{t('One player per line, with an optional shirt number')}</label>
      <textarea
        id="paste-players"
        rows={4}
        autoFocus
        placeholder={'1. Raya\n8 Ødegaard\nGabriel'}
        value={text}
        onChange={(event) => {
          setText(event.currentTarget.value)
          setCustomOrder(null)
          setConfirmed(false)
        }}
      />
      <h3>{t('Review positions')} · {lineup.formation}</h3>
      <div role="status">
        {players.length}/{slots.length} {t('players')}
        {overflow && ` — ${t('Remove extra lines before applying.')}`}
      </div>
      {players.length > 0 && !overflow && (
        <>
          <p>{t('Choose a player to swap assignments. Unassigned positions stay unchanged.')}</p>
          <div className="paste-grid">
            {slots.map(({ id, name, role }, position) => {
              const current = lineup.players[id]
              return (
                <div key={id}>
                  <label htmlFor={`assign-${id}`}>
                    {t(name)} ({role})
                    {current && order[position] !== -1 && <small>{t('Replaces')} {current.name}</small>}
                  </label>
                  <select
                    id={`assign-${id}`}
                    value={order[position]}
                    onChange={(event) => {
                      setCustomOrder(reassign(order, position, Number(event.currentTarget.value)))
                      setConfirmed(false)
                    }}
                  >
                    {order[position] === -1 && (
                      <option value="-1" disabled>{current ? `${t('Keep')} ${current.name}` : t('Leave empty')}</option>
                    )}
                    {players.map((entry, index) => (
                      <option key={index} value={index}>
                        {entry.number ? `${entry.number}. ` : ''}{entry.name}
                      </option>
                    ))}
                  </select>
                </div>
              )
            })}
          </div>
        </>
      )}
      <div className="paste-footer">
        {replacements > 0 && !overflow && (
          <label>
            <input type="checkbox" checked={confirmed}
              onChange={(event) => setConfirmed(event.currentTarget.checked)} />
            {t(`Replace ${replacements} existing ${replacements === 1 ? 'player' : 'players'}`,
              `Liczba zawodników do zastąpienia: ${replacements}`)}
          </label>
        )}
        <div className="new-lineup-dialog-actions">
          <button type="button" className="cancel-new-lineup" onClick={cancel}>{t('Cancel')}</button>
          <button type="button" className="confirm-new-lineup" disabled={blocked}
            onClick={() => {
              dialog.current?.close()
              onApply(assignments)
            }}>{t('Apply lineup')}</button>
        </div>
      </div>
    </dialog>
  )
}

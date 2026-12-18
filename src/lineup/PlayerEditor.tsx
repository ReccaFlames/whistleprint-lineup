import { useState, type ChangeEvent } from 'react'
import type { Player, SlotDefinition, SlotId } from './model'

type SwapOption = {
  id: SlotId
  label: string
}

type PlayerEditorProps = {
  slot: SlotDefinition
  player: Player | undefined
  swapOptions: SwapOption[]
  complete: boolean
  mobile: boolean
  onNameChange: (name: string, number: string) => void
  onNumberChange: (number: string) => void
  onSwap: (targetSlotId: SlotId) => void
  onClear: () => void
  onNext: () => void
  onClose: () => void
}

export function PlayerEditor({
  slot,
  player,
  swapOptions,
  complete,
  mobile,
  onNameChange,
  onNumberChange,
  onSwap,
  onClear,
  onNext,
  onClose,
}: PlayerEditorProps) {
  const [name, setName] = useState(player?.name ?? '')
  const [number, setNumber] = useState(player?.number ?? '')
  const [swapTargetId, setSwapTargetId] = useState('')

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.currentTarget.value
    setName(value)

    const trimmedName = value.trim()
    if (trimmedName) onNameChange(trimmedName, number)
  }

  function handleNumberChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.currentTarget.value
    if (!/^\d{0,2}$/.test(value)) return

    setNumber(value)
    onNumberChange(value)
  }

  function handleClear() {
    onClear()
    setName('')
    setNumber('')
  }

  return (
    <>
      <div className="editor-heading">
        <div className="editor-heading-copy">
          <h2 id="player-editor-title">Edit player</h2>
          <span className="player-role">
            <span className="role-dot" aria-hidden="true" />
            {slot.role}
          </span>
        </div>
        {mobile && (
          <button
            type="button"
            className="icon-button close-editor"
            aria-label="Close player editor"
            onClick={onClose}
          >
            <span className="icon-close" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="player-fields">
        <div className="field player-name-field">
          <label htmlFor="player-name">Player name</label>
          <input
            id="player-name"
            type="text"
            autoComplete="off"
            autoFocus
            value={name}
            onChange={handleNameChange}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                event.preventDefault()
                onNext()
              }
            }}
          />
        </div>
        <div className="field player-number-field">
          <label htmlFor="player-number">Number</label>
          <input
            id="player-number"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={2}
            pattern="[0-9]{0,2}"
            aria-describedby="player-number-hint"
            value={number}
            onChange={handleNumberChange}
          />
          <span id="player-number-hint" className="visually-hidden">
            Optional, one or two digits.
          </span>
        </div>
      </div>

      {player && (
        <div className="field swap-field">
          <label htmlFor="swap-target">Swap with</label>
          <select
            id="swap-target"
            value={swapTargetId}
            onChange={(event) => {
              const target = swapOptions.find(
                (option) => option.id === event.currentTarget.value,
              )
              if (!target) return
              onSwap(target.id)
              setSwapTargetId('')
            }}
          >
            <option value="" disabled>
              Choose a position
            </option>
            {swapOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="player-editor-actions">
        <button type="button" className="next-position-button" onClick={onNext}>
          <span>{complete ? 'Done' : 'Next empty position'}</span>
          <span className="icon-arrow" aria-hidden="true" />
        </button>
        {player && (
          <button type="button" className="clear-player-button" onClick={handleClear}>
            Clear player
          </button>
        )}
      </div>
    </>
  )
}

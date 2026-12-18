import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import './App.css'
import fullLogo from './assets/brand/whistleprint-logo.svg'
import darkLogo from './assets/brand/whistleprint-logo-dark.svg'
import compactMark from './assets/brand/whistleprint-mark.svg'
import { Pitch, type PitchHandle } from './lineup/Pitch'
import { PlayerEditor } from './lineup/PlayerEditor'
import {
  FORMATION_OPTIONS,
  assignPlayer,
  changeFormation,
  clearPlayer,
  createEmptyLineup,
  findNextEmptySlot,
  getFormationSlots,
  isLineupComplete,
  isFormationId,
  isLineupAdjusted,
  moveSlot,
  resetPositions,
  restoreFormation,
  swapPlayers,
  updatePlayerNumber,
  type FormationUndo,
  type PitchPosition,
  type SlotId,
} from './lineup/model'

function App() {
  const [lineup, setLineup] = useState(createEmptyLineup)
  const [selectedSlotId, setSelectedSlotId] = useState<SlotId | null>(null)
  const [formationUndo, setFormationUndo] = useState<FormationUndo | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [isMobile, setIsMobile] = useState(false)
  const pitchRef = useRef<PitchHandle>(null)
  const selectionToRestore = useRef<SlotId | null>(null)
  const formationSlots = getFormationSlots(lineup.formation)
  const selectedSlot = formationSlots.find((slot) => slot.id === selectedSlotId)
  const selectedPlayer = selectedSlotId ? lineup.players[selectedSlotId] : undefined
  const complete = isLineupComplete(lineup)
  const adjusted = isLineupAdjusted(lineup)
  const swapOptions =
    selectedSlotId && selectedPlayer
      ? formationSlots
          .filter((slot) => slot.id !== selectedSlotId)
          .map((slot) => {
            const player = lineup.players[slot.id]
            return {
              id: slot.id,
              label: `${slot.name} (${slot.role})${player ? ` - ${player.name}` : ' - vacant'}`,
            }
          })
      : []

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 959px)')
    const updateViewport = () => setIsMobile(mediaQuery.matches)
    updateViewport()
    mediaQuery.addEventListener('change', updateViewport)
    return () => mediaQuery.removeEventListener('change', updateViewport)
  }, [])

  useEffect(() => {
    if (selectedSlotId || !selectionToRestore.current) return
    pitchRef.current?.focusSlot(selectionToRestore.current)
    selectionToRestore.current = null
  }, [selectedSlotId])

  function closeEditor() {
    if (!selectedSlotId) return
    selectionToRestore.current = selectedSlotId
    setSelectedSlotId(null)
  }

  function handleEditorKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeEditor()
      return
    }

    if (!isMobile || !selectedSlotId || event.key !== 'Tab') return

    const focusableElements = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled])',
      ),
    )
    const first = focusableElements[0]
    const last = focusableElements.at(-1)
    if (!first || !last) return

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  function handleNameChange(slotId: SlotId, name: string, number: string) {
    const newPlayerId = lineup.players[slotId]?.id ?? crypto.randomUUID()
    setLineup((current) =>
      assignPlayer(current, slotId, name, number, newPlayerId),
    )
  }

  function handleNumberChange(slotId: SlotId, number: string) {
    setLineup((current) => updatePlayerNumber(current, slotId, number))
  }

  function handleNextPosition() {
    if (!selectedSlotId) return
    const nextSlotId = findNextEmptySlot(lineup, selectedSlotId)
    if (nextSlotId) {
      setSelectedSlotId(nextSlotId)
    } else {
      closeEditor()
    }
  }

  function handleClearPlayer(slotId: SlotId) {
    setLineup((current) => clearPlayer(current, slotId))
  }

  function handleFormationChange(value: string) {
    if (!isFormationId(value) || value === lineup.formation) return

    setFormationUndo({
      formation: lineup.formation,
      positions: { ...lineup.positions },
    })
    setLineup((current) => changeFormation(current, value))
  }

  function handleUndoFormation() {
    if (!formationUndo) return
    setLineup((current) => restoreFormation(current, formationUndo))
    setFormationUndo(null)
  }

  function handleSwapSlots(sourceSlotId: SlotId, targetSlotId: SlotId) {
    const sourcePlayer = lineup.players[sourceSlotId]
    if (!sourcePlayer || sourceSlotId === targetSlotId) return

    const targetPlayer = lineup.players[targetSlotId]
    const targetSlot = formationSlots.find((slot) => slot.id === targetSlotId)
    setAnnouncement(
      targetPlayer
        ? `${sourcePlayer.name} and ${targetPlayer.name} swapped positions.`
        : `${sourcePlayer.name} moved to ${targetSlot?.name ?? 'the selected position'}.`,
    )
    setLineup((current) => swapPlayers(current, sourceSlotId, targetSlotId))
    setSelectedSlotId(targetSlotId)
  }

  function handleMoveSlot(slotId: SlotId, position: PitchPosition) {
    setLineup((current) => moveSlot(current, slotId, position))
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <picture className="brand-logo">
          <source media="(max-width: 359px)" srcSet={compactMark} />
          <source media="(prefers-color-scheme: dark)" srcSet={darkLogo} />
          <img src={fullLogo} alt="Whistleprint" />
        </picture>
      </header>

      <main className="workspace">
        <div className="pitch-frame">
          <Pitch
            ref={pitchRef}
            lineup={lineup}
            selectedSlotId={selectedSlotId}
            onSelectSlot={setSelectedSlotId}
            onMoveSlot={handleMoveSlot}
            onSwapSlots={handleSwapSlots}
          />
        </div>

        {isMobile && selectedSlot && (
          <button
            type="button"
            className="sheet-scrim"
            aria-label="Close player editor"
            aria-hidden="true"
            tabIndex={-1}
            onClick={closeEditor}
          />
        )}

        <aside className="editor-sidebar">
          <section className="lineup-settings" aria-labelledby="lineup-heading">
            <h1 id="lineup-heading">Lineup builder</h1>
            <div className="lineup-fields">
              <div className="field title-field">
                <label htmlFor="lineup-title">Lineup name</label>
                <input
                  id="lineup-title"
                  type="text"
                  autoComplete="off"
                  placeholder="My XI"
                  value={lineup.title}
                  onChange={(event) => {
                    const title = event.currentTarget.value
                    setLineup((current) => ({
                      ...current,
                      title,
                    }))
                  }}
                />
              </div>
              <div className="field formation-field">
                <label htmlFor="formation">Formation</label>
                <select
                  id="formation"
                  value={lineup.formation}
                  onChange={(event) =>
                    handleFormationChange(event.currentTarget.value)
                  }
                >
                  {FORMATION_OPTIONS.map((formation) => (
                    <option key={formation.id} value={formation.id}>
                      {formation.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="formation-actions">
              <button
                type="button"
                onClick={() =>
                  setLineup((current) => resetPositions(current))
                }
                disabled={!adjusted}
              >
                Reset positions
              </button>
              <button
                type="button"
                onClick={handleUndoFormation}
                disabled={!formationUndo}
              >
                Undo formation
              </button>
            </div>
          </section>

          <p className="visually-hidden" aria-live="polite">
            {announcement}
          </p>

          {!selectedSlot && (
            <p className="editor-placeholder">
              Select a position to add or edit a player.
            </p>
          )}

          <section
            className={`player-editor-panel${selectedSlot ? ' is-open' : ''}`}
            aria-labelledby={selectedSlot ? 'player-editor-title' : undefined}
            aria-modal={isMobile && selectedSlot ? true : undefined}
            role={isMobile && selectedSlot ? 'dialog' : undefined}
            onKeyDown={handleEditorKeyDown}
          >
            {selectedSlot && selectedSlotId && (
              <div className="player-editor-card">
                <PlayerEditor
                  key={selectedSlotId}
                  slot={selectedSlot}
                  player={selectedPlayer}
                  swapOptions={swapOptions}
                  complete={complete}
                  mobile={isMobile}
                  onNameChange={(name, number) =>
                    handleNameChange(selectedSlotId, name, number)
                  }
                  onNumberChange={(number) =>
                    handleNumberChange(selectedSlotId, number)
                  }
                  onSwap={(targetSlotId) =>
                    handleSwapSlots(selectedSlotId, targetSlotId)
                  }
                  onClear={() => handleClearPlayer(selectedSlotId)}
                  onNext={handleNextPosition}
                  onClose={closeEditor}
                />
              </div>
            )}
          </section>
        </aside>
      </main>
    </div>
  )
}

export default App

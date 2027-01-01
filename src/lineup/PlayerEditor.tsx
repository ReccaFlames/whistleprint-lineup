import { useText } from '../language'
import { LoadingMark } from '../whistleprint-loader'
import { fitPlayerLabel, useLabelFonts } from './playerLabel'
import { PlayerMarker } from './PlayerMarker'
import { defaultColor, shirtColor, SACK_COLORS, type TeamColors } from './shirtColors'
import type { LineupStyle } from './stylePreference'
import { useState, type KeyboardEvent, type ChangeEvent } from 'react'
import {
  findBadge,
  getBadgeSearchResults,
  type BadgeCatalogEntry,
  type ClubCatalogStatus,
} from './badges'
import type {
  BadgeCategory,
  BadgeReference,
  Player,
  SlotDefinition,
  SlotId,
} from './model'

type SwapOption = {
  id: SlotId
  label: string
}

type PlayerEditorProps = {
  slot: SlotDefinition
  player: Player | undefined
  captain: boolean
  onToggleCaptain: () => void
  availableBadge: (badge: BadgeCatalogEntry | undefined) => BadgeCatalogEntry | undefined
  clubCatalog: readonly BadgeCatalogEntry[]
  clubCatalogStatus: ClubCatalogStatus
  recentIds: Record<BadgeCategory, readonly string[]>
  onClearRecents: (category: BadgeCategory) => void
  swapOptions: SwapOption[]
  assignments: readonly { id: SlotId; role: string; player: Player }[]
  complete: boolean
  mobile: boolean
  onPitchLabelChange: (value: string) => void
  onNameChange: (name: string, number: string) => void
  onNumberChange: (number: string) => void
  teamColors: TeamColors
  lineupStyle: LineupStyle
  onMarkerChange: (marker: Player['marker']) => void
  onShirtColorChange: (color: string | undefined, continuous?: boolean) => void
  onBadgeChange: (badge: BadgeReference | undefined) => void
  onSwap: (targetSlotId: SlotId) => void
  onClear: () => void
  onNext: () => void
  onClose: () => void
}

export function PlayerEditor({
  slot,
  player,
  captain,
  onToggleCaptain,
  clubCatalog,
  availableBadge,
  clubCatalogStatus,
  recentIds,
  onClearRecents,
  swapOptions,
  assignments,
  complete,
  mobile,
  onPitchLabelChange,
  onNameChange,
  onNumberChange,
  teamColors,
  lineupStyle,
  onMarkerChange,
  onShirtColorChange,
  onBadgeChange,
  onSwap,
  onClear,
  onNext,
  onClose,
}: PlayerEditorProps) {
  const t = useText()
  const kitLabel = lineupStyle === 'kartoflisko' ? 'Sack' : 'Shirt'
  const fontReady = useLabelFonts(lineupStyle)
  const [name, setName] = useState(player?.name ?? '')
  const [number, setNumber] = useState(player?.number ?? '')
  const conflicts = number
    ? assignments.filter(({ id, player }) =>
        id !== slot.id && player.number && Number(player.number) === Number(number),
      )
    : []
  const [swapTargetId, setSwapTargetId] = useState('')
  const [badgeCategory, setBadgeCategory] = useState<
    BadgeCategory | 'none'
  >(player?.badge?.category ?? 'none')
  const [badgeSearch, setBadgeSearch] = useState('')
  const selectedBadge = findBadge(player?.badge, clubCatalog)
  const badgeResults =
    badgeCategory === 'none'
      ? []
      : getBadgeSearchResults(badgeCategory, badgeSearch, clubCatalog, t)

  const recentBadges = badgeCategory === 'none' || badgeSearch.trim()
    ? []
    : recentIds[badgeCategory].flatMap((id) =>
        badgeResults.filter((badge) => badge.id === id),
      )

  function handleEntryKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    event.preventDefault()
    if (!event.repeat) onNext()
  }

  function handleSearchKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    event.preventDefault()
    if (event.repeat || (badgeCategory === 'club' && clubCatalogStatus !== 'ready')) return
    const first = badgeResults[0]
    if (first) onBadgeChange({ category: first.category, id: first.id })
  }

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
    setBadgeCategory('none')
    setBadgeSearch('')
  }

  function chooseBadgeCategory(category: BadgeCategory | 'none') {
    setBadgeCategory(category)
    setBadgeSearch('')
    if (category === 'none') onBadgeChange(undefined)
  }

  return (
    <>
      <div className="editor-heading">
        <div className="editor-heading-copy">
          <h2 id="player-editor-title">{t('Edit player')}</h2>
          <span className="player-role">
            <span className="role-dot" aria-hidden="true" />
            {slot.role}
          </span>
        </div>
        {mobile && (
          <button
            type="button"
            className="icon-button close-editor"
            aria-label={t('Close player editor')}
            onClick={onClose}
          >
            <span className="icon-close" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="player-fields">
        <div className="field player-name-field">
          <label htmlFor="player-name">{t('Player name')}</label>
          <input
            id="player-name"
            type="text"
            autoComplete="off"
            autoFocus
            value={name}
            onChange={handleNameChange}
            onKeyDown={handleEntryKey}
          />
        </div>
        <div className="field player-number-field">
          <label htmlFor="player-number">{t('Number')}</label>
          <input
            id="player-number"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={2}
            pattern="[0-9]{0,2}"
            aria-describedby="player-number-hint number-warning"
            value={number}
            onChange={handleNumberChange}
            onKeyDown={handleEntryKey}
          />
          <span id="player-number-hint" className="visually-hidden">
            {t('Optional, one or two digits.')}
          </span>
        </div>
      </div>

      <div id="number-warning" role="status">
        {conflicts.length > 0 && (
          <span>
            {t(`Number ${number} is also used by`, `Numer ${number} ma już:`)} {conflicts.map(({ player, role }) =>
              `${player.name} (${role})`,
            ).join(', ')}.
          </span>
        )}
      </div>

      {player && (
        <div className="player-options">
          <details name="player-settings">
            <summary id="badge-label">{t('Badge')}</summary>
            <div className="field badge-field">
              <div
                className="badge-category-selector"
                role="group"
                aria-labelledby="badge-label"
              >
                {(['none', 'club', 'flag'] as const).map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={badgeCategory === category ? 'is-active' : ''}
                    aria-pressed={badgeCategory === category}
                    onClick={() => chooseBadgeCategory(category)}
                  >
                    {category === 'none'
                      ? t('None')
                      : category === 'club'
                        ? t('Club')
                        : t('Flag')}
                  </button>
                ))}
              </div>
              {badgeCategory !== 'none' && (
                <div className="badge-picker">
                  <label className="visually-hidden" htmlFor="badge-search">
                    {t(badgeCategory === 'flag' ? 'Search flags' : 'Search clubs')}
                  </label>
                  <input
                    id="badge-search"
                    type="search"
                    autoComplete="off"
                    placeholder={t(badgeCategory === 'flag' ? 'Search flags' : 'Search clubs')}
                    value={badgeSearch}
                    onKeyDown={handleSearchKey}
                    onChange={(event) => setBadgeSearch(event.currentTarget.value)}
                  />
                  {badgeCategory === 'club' && clubCatalogStatus === 'loading' && (
                    <LoadingMark label={t('Loading club catalogue…')} />
                  )}
                  {badgeCategory === 'club' &&
                    clubCatalogStatus === 'unavailable' && (
                      <p className="badge-unavailable" role="alert">
                        {t('Club catalogue unavailable. Reload the page to retry; player names and flags remain available.')}
                      </p>
                    )}
                  {player.badge &&
                    !selectedBadge &&
                    clubCatalogStatus === 'ready' && (
                      <p className="badge-unavailable" role="status">
                        {t('This saved badge is unavailable. Choose another or None.')}
                      </p>
                    )}
                  {recentBadges.length > 0 && (
                    <div className="recent-badges" role="group" aria-label={t('Recent badges')}>
                      <div className="recent-heading">
                        {t('Recent')}
                        <button
                          type="button"
                          aria-label={badgeCategory === 'club' ? t('Clear recent clubs') : t('Clear recent flags')}
                          onClick={(event) => {
                            event.currentTarget.closest('.badge-picker')?.querySelector('input')?.focus()
                            onClearRecents(badgeCategory)
                          }}
                        >
                          {t('Clear')}
                        </button>
                      </div>
                      <div className="recent-row">
                        {recentBadges.map(({ id, name, image, category }) => (
                          <button
                            key={id}
                            type="button"
                            title={t(name)}
                            aria-label={t(name)}
                            aria-pressed={player.badge?.category === category && player.badge.id === id}
                            onClick={() => onBadgeChange({ category, id })}
                          >
                            <img src={image} alt="" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div
                    className="badge-results"
                    role="group"
                    aria-label={t(badgeCategory === 'flag' ? 'Flag results' : 'Club results')}
                    aria-busy={
                      badgeCategory === 'club' &&
                      clubCatalogStatus === 'loading'
                    }
                  >
                    {badgeCategory === 'club' &&
                    clubCatalogStatus !== 'ready' ? null : badgeResults.length > 0 ? (
                      badgeResults.map((badge) => (
                        <button
                          key={badge.id}
                          type="button"
                          className="badge-result"
                          aria-pressed={
                            player.badge?.category === badge.category &&
                            player.badge.id === badge.id
                          }
                          onClick={() =>
                            onBadgeChange({
                              category: badge.category,
                              id: badge.id,
                            })
                          }
                        >
                          <img src={badge.image} alt="" aria-hidden="true" />
                          <span>{t(badge.name)}</span>
                        </button>
                      ))
                    ) : (
                      <p className="badge-empty-results" role="status">
                        {t(badgeCategory === 'flag' ? 'No flags match this search.' : 'No clubs match this search.')}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </details>
          <details name="player-settings">
            <summary>{t('Appearance')}</summary>
            <div className="field pitch-label-field">
              <label htmlFor="pitch-label">{t('Pitch label (optional)')}</label>
              <input
                key={player.id}
                id="pitch-label"
                placeholder={t('Use player name')}
                defaultValue={player.pitchLabel}
                onChange={(event) => onPitchLabelChange(event.currentTarget.value)}
                aria-describedby="pitch-label-preview"
              />
              <span id="pitch-label-preview">
                {t('Preview')}: {fitPlayerLabel(player, lineupStyle, Boolean(availableBadge(selectedBadge) && !player.marker), fontReady).text}
              </span>
            </div>
            <label className="captain-toggle">
              <input type="checkbox" checked={captain} onChange={onToggleCaptain} />
              {t('Captain')}
            </label>
            <PlayerMarker kitLabel={kitLabel} key={player.id} player={player} onChange={onMarkerChange} />
            {!player.marker && (
              <div className="shirt-color">
                <label htmlFor="shirt-color">{t(`${kitLabel} color`)}</label>
                <input
                  id="shirt-color"
                  type="color"
                  value={
                    shirtColor(player, slot.id === 'gk', teamColors) ??
                    defaultColor(lineupStyle, slot.id === 'gk')
                  }
                  onChange={(event) => onShirtColorChange(event.target.value, true)}
                />
                <button
                  type="button"
                  aria-pressed={!player.shirtColor}
                  aria-label={t(`Automatic ${kitLabel.toLowerCase()} color`)}
                  onClick={() => onShirtColorChange(undefined)}
                >
                  Auto
                </button>
                {lineupStyle === 'kartoflisko' && (
                  <div className="sack-colors" role="group" aria-label={t('Sack presets')}>
                    {Object.entries(SACK_COLORS).map(([name, color]) => (
                      <button
                        key={name}
                        type="button"
                        aria-label={t(name)}
                        aria-pressed={player.shirtColor?.toUpperCase() === color}
                        style={{ backgroundColor: color }}
                        onClick={() => onShirtColorChange(color)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </details>
          <details name="player-settings">
            <summary>{t('Swap')}</summary>
            <div className="field swap-field">
              <label htmlFor="swap-target">{t('Swap with')}</label>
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
                  {t('Choose a position')}
                </option>
                {swapOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </details>
        </div>
      )}

      <div className="player-editor-actions">
        <button type="button" className="next-position-button" onClick={onNext}>
          <span>{complete ? t('Done') : t('Next empty position')}</span>
          <span className="icon-arrow" aria-hidden="true" />
        </button>
        {player && (
          <button type="button" className="clear-player-button" onClick={handleClear}>
            {t('Clear player')}
          </button>
        )}
      </div>
    </>
  )
}

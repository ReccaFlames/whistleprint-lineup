import { LanguageContext, loadLanguage, saveLanguage, useText, type Language } from './language'
import { LoadingMark, Whistle } from './whistleprint-loader'
import { Suspense, useEffect, useEffectEvent, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import './App.css'
import fullLogo from './assets/brand/whistleprint-logo.svg'
import darkLogo from './assets/brand/whistleprint-logo-dark.svg'
import compactMark from './assets/brand/whistleprint-mark.svg'
import { Pitch, type PitchHandle } from './lineup/Pitch'
import { defaultColor, type TeamColors } from './lineup/shirtColors'
import { useRecentBadges } from './lineup/recentBadges'
import { startHistory, recordEdit, stepHistory, type History } from './lineup/history'
import { PasteLineup } from './lineup/PasteLineup'
import { applyPlayers } from './lineup/paste'
import { PlayerEditor } from './lineup/PlayerEditor'
import {
  loadClubCatalog,
  type BadgeCatalogEntry,
  type ClubCatalogStatus,
} from './lineup/badges'
import { DownloadNotices, type DownloadFeedback } from './lineup/DownloadNotices'
import { exportLineupPng, prepareShare, supportsFileShare, supportsImageCopy, type ExportAction } from './lineup/pngExport'
import {
  FORMATION_OPTIONS,
  TEAM_ROLES,
  assignRole,
  getRoleLegend,
  assignPlayer,
  changeFormation,
  clearPlayer,
  createEmptyLineup,
  findNextEmptySlot,
  getFormationSlots,
  isFormationId,
  isLineupAdjusted,
  moveSlot,
  resetPositions,
  swapPlayers,
  toggleCaptain,
  updatePlayerBadge,
  updatePlayerMarker,
  updateShirtColor,
  updatePlayerNumber,
  updatePitchLabel,
  type BadgeReference,
  type Lineup,
  type PitchPosition,
  type SlotId,
} from './lineup/model'
import {
  loadDraft,
  saveDraft,
  type DraftStatus,
} from './lineup/storage'
import {
  LINEUP_STYLE_OPTIONS,
  isSelectableLineupStyle,
  loadStylePreference,
  saveStylePreference,
  type LineupStyle,
  type LineupStyleIcon,
} from './lineup/stylePreference'
import { ShareLink } from './ShareLink'
import { readLink, type SharedLineup } from './lineup/shareLink'
import { SavedLineups } from './SavedLineups'
import { OPRAWA_ASSETS, UNIWER_ASSETS, WALASZKOWANE, sackIcon } from './lineup/styleAssets'
import shirtIcon from './assets/icons/shirt.svg'
import flagIcon from './assets/icons/flag.svg'

const STYLE_OPTION_ICONS: Record<LineupStyleIcon, string> = {
  pitch: shirtIcon,
  star: UNIWER_ASSETS.icons.star,
  flag: flagIcon,
  sack: sackIcon,
  alien: WALASZKOWANE.icon,
}

function StyleSelector({ options, value, onChange }: {
  options: readonly (typeof LINEUP_STYLE_OPTIONS)[number][]
  value: LineupStyle
  onChange: (style: LineupStyle) => void
}) {
  const t = useText()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const selected = options.find((option) => option.id === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus()
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !trigger.current?.parentElement?.contains(event.target)) {
        setOpen(false)
      }
    }
    function resize() {
      if (!trigger.current?.offsetWidth) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    window.addEventListener('resize', resize)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      window.removeEventListener('resize', resize)
    }
  }, [open])

  function close() {
    setOpen(false)
    trigger.current?.focus()
  }

  function navigate(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.stopPropagation()
      close()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return setOpen(true)
      const rows = Array.from(menu.current!.querySelectorAll('button'))
      const index = rows.indexOf(event.target as HTMLButtonElement)
      const step = event.key === 'ArrowDown' ? 1 : -1
      rows[(index + step + rows.length) % rows.length].focus()
    }
  }

  return (
    <>
      <fieldset className="style-selector">
        <legend className="visually-hidden">{t('Lineup style')}</legend>
        {options.map((style) => (
          <label className={value === style.id ? 'style-option is-active' : 'style-option'} key={style.id}>
            <input type="radio" name="lineup-style" value={style.id}
              checked={value === style.id} onChange={() => onChange(style.id)} />
            <img src={STYLE_OPTION_ICONS[style.icon]} alt="" />
            <span>{style.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="style-dropdown" onKeyDown={navigate}
        onMouseDown={(event) => { if (open) event.preventDefault() }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
        }}>
        <button ref={trigger} type="button" className="style-option"
          aria-label={`${t('Lineup style')}, ${selected.label}`} aria-haspopup="menu"
          aria-expanded={open} onClick={() => setOpen(!open)}>
          <img src={STYLE_OPTION_ICONS[selected.icon]} alt="" />
          {selected.label}
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="m5 8 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
        {open && (
          <div role="menu" aria-label={t('Lineup style')} ref={menu}>
            {options.map((style) => (
              <button key={style.id} type="button" role="menuitemradio" tabIndex={-1}
                aria-checked={value === style.id}
                className={value === style.id ? 'style-option is-active' : 'style-option'}
                onClick={() => { onChange(style.id); close() }}>
                <img src={STYLE_OPTION_ICONS[style.icon]} alt="" />
                {style.label}
                {value === style.id && <span aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

function App() {
  const [route, setRoute] = useState(() => ({ shared: readLink(window.location.hash ?? ''), revision: 0 }))
  useEffect(() => {
    const changed = () => {
      const shared = readLink(window.location.hash ?? '')
      setRoute(previous => !shared && !previous.shared ? previous : { shared, revision: previous.revision + 1 })
    }
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  const [language, setLanguage] = useState(loadLanguage)
  useEffect(() => {
    document.documentElement.lang = language
    document.title = language === 'pl' ? 'Whistleprint – Kreator składu' : 'Whistleprint Lineup Builder'
  }, [language])

  return (
    <LanguageContext value={language}>
      <Suspense fallback={<LoadingMark label={language === 'pl' ? 'Wczytywanie składu…' : 'Loading lineup…'} />}>
        <LineupPage key={route.revision} shared={route.shared} language={language} onChangeLanguage={(next) => {
          setLanguage(next)
          saveLanguage(next)
        }} />
      </Suspense>
    </LanguageContext>
  )
}

type PageProps = {
  language: Language
  onChangeLanguage: (language: Language) => void
}

function LineupPage({ shared, ...props }: PageProps & { shared: ReturnType<typeof readLink> }) {
  const t = useText()
  if (shared === 'invalid') return (
    <main className="app-shell">
      <h1>{t('Cannot open this lineup', 'Nie można otworzyć składu')}</h1>
      <p>{t('The link is damaged, too long or unsupported. Your draft is unchanged.',
        'Link jest uszkodzony, za długi lub nieobsługiwany. Twój szkic pozostał bez zmian.')}</p>
      <a href={location.pathname}>{t('Return to editor', 'Wróć do edytora')}</a>
    </main>
  )
  return <Builder {...props} shared={shared} />
}

function Builder({ language, onChangeLanguage, shared }: PageProps & {
  shared: SharedLineup | null
}) {
  const t = useText()
  const isOprawaPreview =
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get('preview') === 'oprawa'
  const styleOptions = LINEUP_STYLE_OPTIONS.filter(
    (style) => style.available || isOprawaPreview,
  )
  const [readOnly, setReadOnly] = useState(Boolean(shared))
  const [initialDraft] = useState(() => shared
    ? { lineup: shared.lineup, status: 'not-saved' as const }
    : loadDraft())
  const [history, setHistory] = useState(() => startHistory(initialDraft.lineup))
  const lineup = history.present
  const historyRef = useRef(history)
  const editingField = useRef<string | null>(null)
  const [draftStatus, setDraftStatus] = useState(initialDraft.status)
  const [selectedSlotId, setSelectedSlotId] = useState<SlotId | null>(null)
  const [pasting, setPasting] = useState(false)
  const [announcement, setAnnouncement] = useState<[string, string?]>([''])
  const [isMobile, setIsMobile] = useState(false)
  const [showNewLineupDialog, setShowNewLineupDialog] = useState(false)
  const [exportAction, setExportAction] = useState<ExportAction | null>(null)
  const shareRetry = useRef<{
    lineup: Lineup
    style: LineupStyle
    language: Language
    send: Awaited<ReturnType<typeof prepareShare>>
  } | null>(null)
  const isExporting = exportAction !== null
  const [canCopy] = useState(supportsImageCopy)
  const [canShare] = useState(supportsFileShare)
  const activeDownload = useRef<HTMLButtonElement>(null)
  const feedback = useRef<DownloadFeedback>(null)
  const [lineupStyle, setLineupStyle] = useState<LineupStyle>(() =>
    shared?.style ?? (isOprawaPreview ? 'oprawa' : loadStylePreference()),
  )
  const [stylePreferenceUnavailable, setStylePreferenceUnavailable] =
    useState(false)
  const recents = useRecentBadges()
  const [clubCatalog, setClubCatalog] = useState<
    readonly BadgeCatalogEntry[]
  >([])
  const [clubCatalogStatus, setClubCatalogStatus] =
    useState<ClubCatalogStatus>('loading')
  const [failedBadgeImages, setFailedBadgeImages] = useState<ReadonlySet<string>>(
    () => new Set(),
  )
  function availableBadge(badge: BadgeCatalogEntry | undefined) {
    return badge && !failedBadgeImages.has(badge.image) ? badge : undefined
  }

  const pitchRef = useRef<PitchHandle>(null)
  const newLineupButtonRef = useRef<HTMLButtonElement>(null)
  const newLineupDialogRef = useRef<HTMLDialogElement>(null)
  const selectionToRestore = useRef<SlotId | null>(null)
  const formationSlots = getFormationSlots(lineup.formation)
  const selectedSlot = formationSlots.find((slot) => slot.id === selectedSlotId)
  const selectedPlayer = selectedSlotId ? lineup.players[selectedSlotId] : undefined
  const assignments = formationSlots.flatMap(({ id, role }) => {
    const player = lineup.players[id]
    return player ? [{ id, role, player }] : []
  })
  const legend = getRoleLegend(lineup, t)
  const adjusted = isLineupAdjusted(lineup)
  const swapOptions =
    selectedSlotId && selectedPlayer
      ? formationSlots
          .filter((slot) => slot.id !== selectedSlotId)
          .map((slot) => {
            const player = lineup.players[slot.id]
            return {
              id: slot.id,
              label: `${t(slot.name)} (${slot.role}) - ${player ? player.name : t('vacant')}`,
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
    let active = true

    void loadClubCatalog()
      .then((catalog) => {
        if (!active) return
        setClubCatalog(catalog)
        setClubCatalogStatus('ready')
      })
      .catch((error: unknown) => {
        if (!active) return
        console.error('Club catalogue could not be loaded.', error)
        setClubCatalogStatus('unavailable')
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (selectedSlotId || !selectionToRestore.current) return
    pitchRef.current?.focusSlot(selectionToRestore.current)
    selectionToRestore.current = null
  }, [selectedSlotId])

  useEffect(() => {
    const dialog = newLineupDialogRef.current
    if (!dialog) return

    if (showNewLineupDialog && !dialog.open) {
      dialog.showModal()
    } else if (!showNewLineupDialog && dialog.open) {
      dialog.close()
    }
  }, [showNewLineupDialog])

  function closeEditor() {
    if (!selectedSlotId) return
    selectionToRestore.current = selectedSlotId
    setSelectedSlotId(null)
  }

  function handleStyleChange(style: LineupStyle) {
    setLineupStyle(style)
    if (shared || !isSelectableLineupStyle(style)) {
      setStylePreferenceUnavailable(false)
      return
    }
    setStylePreferenceUnavailable(!saveStylePreference(style))
  }

  function saveHistory(next: History) {
    historyRef.current = next
    setHistory(next)
    if (!shared) setDraftStatus(saveDraft(next.present) ? 'saved' : 'unavailable')
  }

  function commitLineup(update: (current: Lineup) => Lineup, field: string | null = null) {
    const current = historyRef.current
    const next = recordEdit(current, update(current.present), field !== null && editingField.current === field)
    if (next === current) return
    editingField.current = field
    saveHistory(next)
  }

  function navigateHistory(direction: 'undo' | 'redo') {
    const current = historyRef.current
    const next = stepHistory(current, direction)
    if (next === current) return
    editingField.current = null
    saveHistory(next)
    setSelectedSlotId(null)
    setAnnouncement([direction === 'undo' ? 'Edit undone.' : 'Edit redone.'])
  }

  const handleHistoryKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.altKey ||
        !(event.ctrlKey || event.metaKey) || pasting || document.querySelector('dialog[open]')) return
    const target = event.target
    if (target instanceof HTMLElement &&
        (target.isContentEditable || target.matches('textarea, input:not([type=checkbox]):not([type=radio]):not([type=color])'))) return
    const key = event.key.toLowerCase()
    if (key !== 'z' && !(event.ctrlKey && key === 'y')) return
    event.preventDefault()
    navigateHistory(event.shiftKey || key === 'y' ? 'redo' : 'undo')
  })

  useEffect(() => {
    function listen(event: KeyboardEvent) {
      handleHistoryKey(event)
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])

  function handleEditorKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeEditor()
      return
    }

    if (!isMobile || !selectedSlotId || event.key !== 'Tab') return

    const focusableElements = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        'summary, button:not([disabled]), input:not([disabled]), select:not([disabled])',
      ),
    ).filter((element) => element.getClientRects().length > 0)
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
    const newPlayerId = historyRef.current.present.players[slotId]?.id ?? crypto.randomUUID()
    commitLineup((current) =>
      assignPlayer(current, slotId, name, number, newPlayerId),
      `name-${slotId}`,
    )
  }

  function handleNumberChange(slotId: SlotId, number: string) {
    commitLineup((current) => updatePlayerNumber(current, slotId, number), `number-${slotId}`)
  }

  function handleBadgeChange(
    slotId: SlotId,
    badge: BadgeReference | undefined,
  ) {
    if (badge) recents.remember(badge)
    commitLineup((current) => updatePlayerBadge(current, slotId, badge))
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
    commitLineup((current) => clearPlayer(current, slotId))
  }

  function handleFormationChange(value: string) {
    if (!isFormationId(value) || value === lineup.formation) return

    commitLineup((current) => changeFormation(current, value))
  }

  function handleSwapSlots(sourceSlotId: SlotId, targetSlotId: SlotId) {
    const sourcePlayer = lineup.players[sourceSlotId]
    if (!sourcePlayer || sourceSlotId === targetSlotId) return

    const targetPlayer = lineup.players[targetSlotId]
    const targetSlot = formationSlots.find((slot) => slot.id === targetSlotId)
    setAnnouncement(
      targetPlayer
        ? [`${sourcePlayer.name} and ${targetPlayer.name} swapped positions.`,
           `Zamiana pozycji: ${sourcePlayer.name} i ${targetPlayer.name}.`]
        : [`${sourcePlayer.name} moved to ${targetSlot?.name ?? 'the selected position'}.`,
           `Przeniesiono: ${sourcePlayer.name} (${targetSlot?.role ?? ''}).`],
    )
    commitLineup((current) => swapPlayers(current, sourceSlotId, targetSlotId))
    setSelectedSlotId(targetSlotId)
  }

  function handleMoveSlot(slotId: SlotId, position: PitchPosition) {
    commitLineup((current) => moveSlot(current, slotId, position))
  }

  async function handleExport(action: ExportAction, trigger: HTMLButtonElement) {
    if (isExporting) return
    const previous = shareRetry.current
    shareRetry.current = null
    const retry = previous?.lineup === lineup && previous.style === lineupStyle && previous.language === language
      ? previous.send : undefined
    let prepared: typeof retry
    setExportAction(action)
    const target = () => action === 'download' || activeDownload.current?.closest('dialog')
      ? activeDownload.current : trigger
    try {
      const pitchElement = pitchRef.current?.getSvgElement()
      if (!pitchElement) throw new Error('The pitch is not available.')
      // A retry must reach navigator.share synchronously in the new tap.
      let result
      if (action === 'share') {
        if (retry) feedback.current?.clear()
        prepared = retry ?? await prepareShare(lineup, pitchElement, lineupStyle, legend)
        result = await prepared()
      } else {
        result = await exportLineupPng(lineup, pitchElement, lineupStyle, action, legend)
      }
      const button = target()
      if (button) feedback.current?.show(result, button, action)
    } catch (error) {
      if (action === 'share' && error instanceof DOMException && error.name === 'AbortError') return
      const denied = error instanceof DOMException && error.name === 'NotAllowedError'
      if (denied && prepared && !retry) {
        shareRetry.current = { lineup, style: lineupStyle, language, send: prepared }
      }
      const button = target()
      const reason = shareRetry.current ? 'retry' : denied ? 'denied' : undefined
      if (button) feedback.current?.show(null, button, action, reason)
    } finally {
      setExportAction(null)
    }
  }

  function setTeamColor(key: keyof TeamColors, color?: string) {
    commitLineup((current) => {
      const updated = { ...current }
      if (color) updated[key] = color
      else delete updated[key]
      return updated
    }, color ? key : null)
  }

  function handleNewLineup() {
    const hasContent =
      Boolean(lineup.title.trim() || lineup.outfieldColor || lineup.goalkeeperColor) ||
      lineup.formation !== '4-3-3' ||
      Object.keys(lineup.players).length > 0 ||
      Object.keys(lineup.positions).length > 0

    if (hasContent) {
      setShowNewLineupDialog(true)
      return
    }

    startNewLineup()
  }

  function replaceDraft(next: Lineup) {
    editingField.current = null
    saveHistory(startHistory(next))
    setSelectedSlotId(null)
    setAnnouncement([''])
    feedback.current?.clear()
    selectionToRestore.current = null
  }

  function startNewLineup() {
    replaceDraft(createEmptyLineup())
    setShowNewLineupDialog(false)
  }

  return (
    <div className="app-shell" data-style={lineupStyle}
      onBlurCapture={() => { editingField.current = null }}>
      {lineupStyle === 'walaszkowane' && (
        <style>{`
          @font-face {
            font-family: "Comic Relief";
            font-weight: 700;
            src: url("${WALASZKOWANE.font}") format("truetype");
          }
        `}</style>
      )}
      {lineupStyle === 'oprawa' && (
        <style>{`
          @font-face {
            font-family: "OprawaOswald";
            font-style: normal;
            font-weight: 700;
            font-display: swap;
            src: url("${OPRAWA_ASSETS.fonts.oswald}") format("truetype");
          }
          @font-face {
            font-family: "OprawaBarlowCondensed";
            font-style: normal;
            font-weight: 700;
            font-display: swap;
            src: url("${OPRAWA_ASSETS.fonts.barlowCondensed}") format("truetype");
          }
        `}</style>
      )}
      <header className="app-header">
        <picture className="brand-logo">
          <source media="(max-width: 359px)" srcSet={compactMark} />
          {lineupStyle === 'oprawa' || lineupStyle === 'kartoflisko' ? (
            <source srcSet={darkLogo} />
          ) : lineupStyle === 'uniwersum' ? null : (
            <source media="(prefers-color-scheme: dark)" srcSet={darkLogo} />
          )}
          <img src={fullLogo} alt="Whistleprint" />
        </picture>
        {readOnly ? <strong className="style-preference-control">{t('Shared lineup · Read only', 'Udostępniony skład · Tylko do odczytu')}</strong> :
        <div className="style-preference-control">
          <StyleSelector options={styleOptions} value={lineupStyle} onChange={handleStyleChange} />
          {stylePreferenceUnavailable && (
            <span
              className="style-preference-warning"
              role="status"
              aria-live="polite"
            >
              {t('Style changed for this session; it could not be saved.')}
            </span>
          )}
        </div>}
        <button
          type="button"
          ref={!showNewLineupDialog ? activeDownload : null}
          className="download-button"
          onClick={(event) => void handleExport('download', event.currentTarget)}
          disabled={isExporting}
        >
          {exportAction === 'download' ? (
            <span className="wp-loader wp-loader--button"><Whistle /></span>
          ) : (
            <span className="download-icon" aria-hidden="true" />
          )}
          {exportAction === 'download' ? t('Preparing PNG') : t('Download PNG')}
        </button>
      </header>
      {isExporting && !showNewLineupDialog && (
        <span className="visually-hidden" role="status">{t('Preparing PNG')}</span>
      )}
      {!showNewLineupDialog && <DownloadNotices ref={feedback} />}

      <main className="workspace">
        <div className="pitch-column">
          <div className="pitch-frame" inert={readOnly}>
            <Pitch
              ref={pitchRef}
              lineup={lineup}
              style={lineupStyle}
              availableBadge={availableBadge}
              onBadgeError={(image) => setFailedBadgeImages((current) => new Set(current).add(image))}
              clubCatalog={clubCatalog}
              selectedSlotId={selectedSlotId}
              onSelectSlot={setSelectedSlotId}
              onMoveSlot={handleMoveSlot}
              onSwapSlots={handleSwapSlots}
            />
          </div>
          {legend.length > 0 && (
            <dl className="role-legend" aria-label={t('Team roles')}>
              {legend.map(({ label, name }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd title={name}>{name}</dd>
                </div>
              ))}
            </dl>
          )}
          {(canCopy || canShare) && (
            <div className="image-actions">
              {canCopy && (
                <button type="button" aria-disabled={isExporting}
                  onClick={(event) => void handleExport('copy', event.currentTarget)}>
                  {exportAction === 'copy' ? t('Copying…') : t('Copy image')}
                </button>
              )}
              {canShare && (
                <button type="button" aria-disabled={isExporting}
                  onClick={(event) => void handleExport('share', event.currentTarget)}>
                  {exportAction === 'share' ? t('Sharing…') : t('Share')}
                </button>
              )}
            </div>
          )}
        </div>

        {isMobile && selectedSlot && (
          <button
            type="button"
            className="sheet-scrim"
            aria-label={t('Close player editor')}
            aria-hidden="true"
            tabIndex={-1}
            onClick={closeEditor}
          />
        )}

        {readOnly ? (
          <aside className="shared-summary">
            <h1>{lineup.title || t('Shared lineup', 'Udostępniony skład')}</h1>
            <p>{lineup.formation} · {styleOptions.find(option => option.id === lineupStyle)?.label}</p>
            <p>{t('Editing a copy leaves your draft and the shared lineup unchanged.',
              'Edycja kopii nie zmienia Twojego szkicu ani udostępnionego składu.')}</p>
            <div className="formation-actions">
              <button type="button" onClick={() => {
                window.history.replaceState(null, '', location.pathname)
                setReadOnly(false)
              }}>{t('Edit a copy', 'Edytuj kopię')}</button>
              <button type="button" onClick={() => location.assign(location.pathname)}>
                {t('Return to editor', 'Wróć do edytora')}
              </button>
            </div>
            {assignments.length > 0 && (
              <details>
                <summary>{t('Players', 'Zawodnicy')} ({assignments.length})</summary>
                <ul>{assignments.map(({ id, role, player }) =>
                  <li key={id}>{role} · {player.name}</li>)}</ul>
              </details>
            )}
          </aside>
        ) : (
        <aside className="editor-sidebar">
          <section className="lineup-settings" aria-labelledby="lineup-heading">
            <h1 id="lineup-heading">{t('Lineup builder')}</h1>
            <div className="lineup-fields">
              {lineupStyle !== 'oprawa' && (
                <div className="field title-field">
                  <label htmlFor="lineup-title">{t('Lineup name')}</label>
                  <input
                    id="lineup-title"
                    type="text"
                    autoComplete="off"
                    placeholder={t('My XI')}
                    value={lineup.title}
                    onChange={(event) => {
                      const title = event.currentTarget.value
                      commitLineup((current) => ({
                        ...current,
                        title,
                      }), 'title')
                    }}
                  />
                </div>
              )}
              <div className="field formation-field">
                <div className="formation-heading">
                  <label htmlFor="formation">{t('Formation')}</label>
                  <span className="lineup-count" role="status">
                    <span aria-hidden="true">{assignments.length}/{formationSlots.length}</span>
                    <span className="visually-hidden">
                      {t(`${assignments.length} of ${formationSlots.length} positions filled`,
                        `Obsadzono ${assignments.length} z ${formationSlots.length} pozycji`)}
                    </span>
                  </span>
                </div>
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
                onClick={() => commitLineup((current) => resetPositions(current))}
                disabled={!adjusted}
              >
                {t('Reset positions')}
              </button>
              <button type="button" onClick={() => navigateHistory('undo')} disabled={!history.past.length}>
                {t('Undo')}
              </button>
              <button type="button" onClick={() => navigateHistory('redo')} disabled={!history.future.length}>
                {t('Redo')}
              </button>
              <button type="button" onClick={() => setPasting(true)}>
                {t('Paste XI')}
              </button>
              <button
                ref={newLineupButtonRef}
                type="button"
                className="new-lineup-button"
                onClick={handleNewLineup}
              >
                {t('New lineup')}
              </button>
              <ShareLink lineup={lineup} style={lineupStyle} onDownload={() => activeDownload.current?.click()} />
              <SavedLineups temporary={Boolean(shared)} lineup={lineup} style={lineupStyle} onOpen={(next, style) => {
                replaceDraft(next)
                handleStyleChange(style)
              }} />
              <select className="language-select" aria-label={t('Language')} value={language}
                onChange={(event) => onChangeLanguage(event.target.value === 'pl' ? 'pl' : 'en')}>
                <option value="en" lang="en">English</option>
                <option value="pl" lang="pl">Polski</option>
              </select>
            </div>
            <details className="team-roles">
              <summary>{t('Team roles')}</summary>
              {assignments.length === 0 ? <p>{t('Add players to assign roles.')}</p> : (
                <div className="role-fields">
                  {TEAM_ROLES.map(({ key, label }) => (
                    <div className="field" key={key}>
                      <label htmlFor={key}>{t(label)}</label>
                      <select id={key} value={lineup[key] ?? ''}
                        onChange={(event) => {
                          const id = event.currentTarget.value
                          commitLineup((current) => assignRole(current, key, id))
                        }}>
                        <option value="">{t('None')}</option>
                        {assignments.map(({ role, player }) => (
                          <option key={player.id} value={player.id}
                            disabled={key === 'viceCaptainId' && player.id === lineup.captainId}>
                            {player.name} ({role})
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
              <label className="captain-toggle">
                <input type="checkbox" checked={Boolean(lineup.showRoleLegend)}
                  onChange={() => commitLineup((current) => ({
                    ...current, showRoleLegend: !current.showRoleLegend,
                  }))} />
                {t('Show roles below the pitch and in the image')}
              </label>
            </details>
            <details className="team-colors">
              <summary>{t('Team colors')}</summary>
              {(['outfieldColor', 'goalkeeperColor'] as const).map((key) => {
                const keeper = key === 'goalkeeperColor'
                const label = keeper ? 'Goalkeeper' : 'Outfield'
                return (
                  <div className="shirt-color" key={key}>
                    <label htmlFor={key}>{t(label)}</label>
                    <input
                      id={key}
                      type="color"
                      value={lineup[key] ?? defaultColor(lineupStyle, keeper)}
                      onChange={(event) => setTeamColor(key, event.target.value)}
                    />
                    <button
                      type="button"
                      aria-label={t(`Automatic ${label.toLowerCase()} color`)}
                      aria-pressed={!lineup[key]}
                      onClick={() => setTeamColor(key)}
                    >
                      Auto
                    </button>
                  </div>
                )
              })}
              <p>{t('Individual colors take priority. Auto uses badge or style colors.')}</p>
            </details>
            {shared ? <>
              <p className="draft-status">{t('Temporary copy. Use Saved lineups to keep it before leaving.',
                'Kopia tymczasowa. Użyj zapisanych składów, aby ją zachować przed wyjściem.')}</p>
              <a href={location.pathname} onClick={event => {
                if (!window.confirm(t('Leave this temporary copy? Unsaved edits will be lost.',
                  'Opuścić tymczasową kopię? Niezapisane zmiany zostaną utracone.'))) event.preventDefault()
              }}>{t('Return to editor', 'Wróć do edytora')}</a>
            </> : <p
              className={`draft-status${draftStatus === 'unavailable' || draftStatus === 'recovery-error' ? ' is-error' : ''}`}
              role={
                draftStatus === 'unavailable' || draftStatus === 'recovery-error'
                  ? 'alert'
                  : 'status'
              }
              aria-live={
                draftStatus === 'unavailable' || draftStatus === 'recovery-error'
                  ? 'assertive'
                  : 'polite'
              }
            >
              {t(getDraftStatusMessage(draftStatus))}
            </p>}
          </section>

          <p className="visually-hidden" aria-live="polite">
            {t(...announcement)}
          </p>

          {!selectedSlot && (
            <p className="editor-placeholder">
              {t('Select a position to add or edit a player.')}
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
                  teamColors={lineup}
                  captain={Boolean(selectedPlayer && selectedPlayer.id === lineup.captainId)}
                  onToggleCaptain={() =>
                    commitLineup((current) => toggleCaptain(current, selectedSlotId))
                  }
                  availableBadge={availableBadge}
                  clubCatalog={clubCatalog}
                  clubCatalogStatus={clubCatalogStatus}
                  recentIds={recents.ids}
                  onClearRecents={recents.clear}
                  swapOptions={swapOptions}
                  assignments={assignments}
                  complete={assignments.length === formationSlots.length}
                  mobile={isMobile}
                  onPitchLabelChange={(label) =>
                    commitLineup((current) => updatePitchLabel(current, selectedSlotId, label), `label-${selectedSlotId}`)
                  }
                  onNameChange={(name, number) =>
                    handleNameChange(selectedSlotId, name, number)
                  }
                  onNumberChange={(number) =>
                    handleNumberChange(selectedSlotId, number)
                  }
                  onMarkerChange={(marker) =>
                    commitLineup((current) =>
                      updatePlayerMarker(current, selectedSlotId, marker),
                    )
                  }
                  lineupStyle={lineupStyle}
                  onShirtColorChange={(color, continuous) =>
                    commitLineup((current) =>
                      updateShirtColor(current, selectedSlotId, color),
                      continuous ? `shirt-${selectedSlotId}` : null,
                    )
                  }
                  onBadgeChange={(badge) =>
                    handleBadgeChange(selectedSlotId, badge)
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
        )}
      </main>
      {pasting && (
        <PasteLineup
          lineup={lineup}
          onCancel={() => setPasting(false)}
          onApply={(assignments) => {
            commitLineup((current) => applyPlayers(current, assignments))
            setSelectedSlotId(null)
            setPasting(false)
          }}
        />
      )}
      <dialog
        ref={newLineupDialogRef}
        className="new-lineup-dialog"
        aria-labelledby="new-lineup-dialog-title"
        aria-describedby="new-lineup-dialog-description"
        onClose={() => newLineupButtonRef.current?.focus()}
        onCancel={(event) => {
          event.preventDefault()
          setShowNewLineupDialog(false)
        }}
      >
        <h2 id="new-lineup-dialog-title">{t('Start a new lineup?')}</h2>
        <p id="new-lineup-dialog-description">
          {shared ? t('This clears the temporary copy only.', 'Wyczyścisz tylko tymczasową kopię.') :
            t('This will clear your current lineup from this tab and replace any draft saved on this device. Download a PNG first if you want to keep a copy.')}
        </p>
        {isExporting && showNewLineupDialog && (
          <span className="visually-hidden" role="status">{t('Preparing PNG')}</span>
        )}
        {showNewLineupDialog && <DownloadNotices ref={feedback} />}
        <div className="new-lineup-dialog-actions">
          <button
            type="button"
            className="cancel-new-lineup"
            autoFocus
            onClick={() => setShowNewLineupDialog(false)}
          >
            {t('Cancel')}
          </button>
          <button
            type="button"
            ref={showNewLineupDialog ? activeDownload : null}
            className="download-before-clear"
            onClick={(event) => void handleExport('download', event.currentTarget)}
            disabled={isExporting}
          >
            {isExporting && (
              <span className="wp-loader wp-loader--button"><Whistle /></span>
            )}
            {exportAction === 'download' ? t('Preparing PNG') : t('Download PNG')}
          </button>
          <button
            type="button"
            className="confirm-new-lineup"
            onClick={startNewLineup}
            disabled={isExporting}
          >
            {t('New lineup')}
          </button>
        </div>
      </dialog>
    </div>
  )
}

function getDraftStatusMessage(status: DraftStatus) {
  switch (status) {
    case 'not-saved':
      return 'No saved draft on this device yet.'
    case 'restored':
      return 'Draft restored from this device.'
    case 'saved':
      return 'Saved on this device.'
    case 'unavailable':
      return 'Draft unavailable. Your changes are only available in this tab.'
    case 'recovery-error':
      return "The saved draft couldn't be opened. Your previous data is unchanged."
  }
}

export default App

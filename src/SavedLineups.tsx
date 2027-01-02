import { useRef, useState } from 'react'
import { useText } from './language'
import type { Lineup } from './lineup/model'
import { readSaves, writeSave, type SavedLineup } from './lineup/saves'
import { LINEUP_STYLE_OPTIONS, type LineupStyle } from './lineup/stylePreference'

export function SavedLineups({ temporary, lineup, style, onOpen }: {
  temporary: boolean
  lineup: Lineup
  style: LineupStyle
  onOpen: (next: Lineup, style: LineupStyle) => void
}) {
  const t = useText()
  const dialog = useRef<HTMLDialogElement>(null)
  const [library, setLibrary] = useState<ReturnType<typeof readSaves>>({ saves: [], unreadable: false })
  const [name, setName] = useState('')
  const [failed, setFailed] = useState(false)
  const title = t('Saved lineups', 'Zapisane składy')

  function change(action: () => void) {
    try {
      action()
      setFailed(false)
      setLibrary(readSaves())
    } catch {
      setFailed(true)
    }
  }

  function rename(save: SavedLineup, copy: boolean) {
    const next = window.prompt(t('Save name', 'Nazwa zapisu'),
      copy ? save.name + t(' (copy)', ' (kopia)') : save.name)?.trim()
    if (next) change(() => writeSave(next, save.lineup, save.style, copy ? undefined : save.key))
  }

  return (
    <>
      <button type="button" onClick={() => {
        setLibrary(readSaves())
        setName(lineup.title)
        setFailed(false)
        dialog.current?.showModal()
      }}>{title}</button>
      <dialog ref={dialog} className="save-library" aria-labelledby="library-title">
        <header>
          <h2 id="library-title">{title}</h2>
          <button type="button" onClick={() => dialog.current?.close()}>{t('Close', 'Zamknij')}</button>
        </header>
        <p>{temporary ? t('Only in this browser. Temporary copies do not autosave.',
          'Tylko w tej przeglądarce. Kopie tymczasowe nie zapisują się automatycznie.') : t('Only in this browser. Edits autosave to the draft, leaving named saves unchanged.',
          'Tylko w tej przeglądarce. Zmiany zapisują się automatycznie w szkicu, a nie w nazwanych składach.')}</p>
        <form onSubmit={event => {
          event.preventDefault()
          if (name.trim()) change(() => {
            writeSave(name.trim(), lineup, style)
            setName('')
          })
        }}>
          <input aria-label={t('Save name', 'Nazwa zapisu')} placeholder={t('Save name', 'Nazwa zapisu')}
            value={name} onChange={event => setName(event.target.value)} />
          <button disabled={!name.trim()}>{t('Save new', 'Zapisz nowy')}</button>
        </form>
        {library.unreadable && <p role="alert">{t('Some saves could not be read.', 'Nie udało się odczytać zapisów.')}</p>}
        {failed && <p role="alert">{t('Change failed. Check browser storage. Previous saves are unchanged.',
          'Zmiana nie powiodła się. Sprawdź pamięć przeglądarki. Poprzednie zapisy są bez zmian.')}</p>}
        {library.saves.map(save => (
          <article key={save.key}>
            <strong>{save.name}</strong>
            <small>{t('Last edited', 'Ostatnia zmiana')} · {new Date(save.edited).toLocaleString()}</small>
            <p>{[save.lineup.title, save.lineup.formation,
              LINEUP_STYLE_OPTIONS.find(option => option.id === save.style)?.label,
              Object.values(save.lineup.players).map(player => player.name).join(', '),
            ].filter(Boolean).join(' · ')}</p>
            <div>
              <button type="button" onClick={() => {
                if (!window.confirm(temporary ? t('Replace this temporary copy?', 'Zastąpić kopię tymczasową?') : t('Replace the current draft? Unsaved edits will be lost.',
                  'Zastąpić bieżący szkic? Niezapisane zmiany zostaną utracone.'))) return
                onOpen(save.lineup, save.style)
                dialog.current?.close()
              }}>{t('Open', 'Otwórz')}</button>
              <button type="button" onClick={() => {
                if (window.confirm(t('Replace this save with the current lineup?', 'Zastąpić ten zapis bieżącym składem?') + ' ' + save.name))
                  change(() => writeSave(save.name, lineup, style, save.key))
              }}>{t('Update', 'Aktualizuj')}</button>
              <button type="button" onClick={() => rename(save, false)}>{t('Rename', 'Zmień nazwę')}</button>
              <button type="button" onClick={() => rename(save, true)}>{t('Duplicate', 'Powiel')}</button>
              <button type="button" onClick={() => {
                if (window.confirm(t('Delete this save?', 'Usunąć ten zapis?') + ' ' + save.name))
                  change(() => window.localStorage.removeItem(save.key))
              }}>{t('Delete', 'Usuń')}</button>
            </div>
          </article>
        ))}
      </dialog>
    </>
  )
}

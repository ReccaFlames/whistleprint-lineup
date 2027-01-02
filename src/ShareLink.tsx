import { useRef, useState } from 'react'
import { useText } from './language'
import { shareFragment, type SharedLineup } from './lineup/shareLink'

export function ShareLink({ lineup, style, onDownload }: SharedLineup & { onDownload: () => void }) {
  const t = useText()
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState('')
  const title = t('Share link', 'Udostępnij link')
  const photos = Object.values(lineup.players).some(player => typeof player.marker === 'object')

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus(t('Link copied.', 'Link skopiowany.'))
    } catch {
      field.current?.select()
      setStatus(t('Select and copy the link manually.', 'Zaznacz i skopiuj link ręcznie.'))
    }
  }

  return <>
    <button type="button" onClick={() => {
      const fragment = shareFragment({ lineup, style })
      setUrl(fragment ? location.origin + location.pathname + fragment : '')
      setStatus('')
      dialog.current?.showModal()
    }}>{title}</button>
    <dialog className="share-link" ref={dialog} aria-labelledby="share-title">
      <h2 id="share-title">{title}</h2>
      <p>{t('Anyone with this link can see the lineup, including player names, and edit a separate copy.',
        'Każdy, kto ma link, zobaczy skład wraz z nazwiskami i będzie mógł edytować własną kopię.')}</p>
      {photos && <p>{t('Links replace local photos with the usual style markers. Download a PNG to include photos.',
        'W linku zamiast lokalnych zdjęć pojawią się standardowe znaczniki. Pobierz PNG, aby zachować zdjęcia.')}</p>}
      {url ? <>
        <input style={{ width: '100%' }} aria-label={t('Lineup link', 'Link do składu')}
          ref={field} readOnly value={url} onFocus={event => event.target.select()} />
        <p role="status">{status}</p>
      </> : <p role="alert">{t('This lineup is too large for a link. Share a PNG instead.',
        'Skład jest zbyt duży na link. Udostępnij PNG.')}</p>}
      {url && <button type="button" onClick={copy}>{t('Copy link', 'Kopiuj link')}</button>}
      <button type="button" onClick={() => { dialog.current?.close(); onDownload() }}>{t('Download PNG')}</button>
      <button type="button" onClick={() => dialog.current?.close()}>{t('Close', 'Zamknij')}</button>
    </dialog>
  </>
}

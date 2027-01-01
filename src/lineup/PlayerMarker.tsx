import { useText } from '../language'
import { LoadingMark } from '../whistleprint-loader'
import { useRef, useState } from 'react'
import type { Player } from './model'

// Decode only local raster files. Re-encoding strips metadata and bounds storage.
async function thumbnail(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size > 5 * 1024 * 1024) {
    throw new Error('Choose a PNG, JPEG or WebP up to 5 MB.')
  }
  const image = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 160 / Math.max(image.width, image.height))
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error()
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/png')
  } finally {
    image.close()
  }
}

export function PlayerMarker({ player, onChange, kitLabel = 'Shirt' }: {
  player: Player
  kitLabel?: string
  onChange: (marker: Player['marker']) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const t = useText()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function chooseImage(file: File) {
    setError('')
    setBusy(true)
    try {
      const src = await thumbnail(file)
      if (input.current) onChange({ src })
    } catch (reason) {
      setError(reason instanceof Error && reason.message.startsWith('Choose')
        ? reason.message : 'Cannot read this image. Try another file.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="field marker-picker">
      <span className="field-label" id="marker-label">{t('Player marker')}</span>
      <div className="badge-category-selector" role="group" aria-labelledby="marker-label">
        {(['shirt', 'badge', 'photo'] as const).map((mode) => {
          const active = mode === 'shirt' ? !player.marker
            : mode === 'badge' ? player.marker === 'badge'
            : typeof player.marker === 'object'
          return (
            <button
              key={mode}
              type="button"
              disabled={busy || (mode === 'badge' && !player.badge)}
              aria-pressed={active}
              className={active ? 'is-active' : ''}
              onClick={() => {
                setError('')
                if (mode === 'photo') input.current?.click()
                else onChange(mode === 'badge' ? 'badge' : undefined)
              }}
            >
              {mode === 'shirt' ? t(kitLabel) : mode === 'badge' ? t('Badge / flag')
                : active ? t('Replace…') : t('Image…')}
            </button>
          )
        })}
      </div>
      <input
        hidden
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) void chooseImage(file)
        }}
      />
      <small>
        {!player.badge && t('Choose a badge below to enable Badge / flag. ')}
        {t('Images stay in this browser. PNG, JPEG or WebP up to 5 MB.')}
      </small>
      {busy && <LoadingMark label="Preparing image…" />}
      {error && <span role="alert">{t(error)}</span>}
    </div>
  )
}

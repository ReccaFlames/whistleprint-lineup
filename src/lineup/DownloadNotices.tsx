import { useText } from '../language'
import type { ExportAction } from './pngExport'
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'

type Result = { filename: string; omittedBadgeCount: number }
type Notice = {
  id: number
  action: ExportAction
  kind: 'success' | 'warning' | 'error'
  detail: string
  trigger: HTMLButtonElement
}

export type DownloadFeedback = {
  show: (result: Result | null, trigger: HTMLButtonElement, action: ExportAction, reason?: 'retry' | 'denied') => void
  clear: () => void
}

const durations = { success: 5000, warning: 8000, error: 10000 }
const icons = { success: '✓', warning: '⚠', error: '!' }

function heading(card: Notice) {
  if (card.action === 'copy') return card.kind === 'error' ? 'Could not copy image' : 'Image copied'
  if (card.action === 'share') return card.kind === 'error' ? 'Could not share image' : 'Image shared'
  return card.kind === 'error' ? 'PNG could not be generated' : 'PNG downloaded'
}

// Each keyed card retains its own elapsed time while another card is in front.
function Countdown({ card, paused, expire }: {
  card: Notice
  paused: boolean
  expire: (id: number) => void
}) {
  const bar = useRef<HTMLDivElement>(null)
  const timer = useRef<Animation | null>(null)

  useEffect(() => {
    const animation = bar.current!.animate(
      [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
      { duration: durations[card.kind], fill: 'forwards' },
    )
    timer.current = animation
    animation.onfinish = () => expire(card.id)
    return () => {
      animation.onfinish = null
      animation.cancel()
    }
  }, [card, expire])

  useEffect(() => {
    const update = () => {
      if (paused || document.hidden) timer.current?.pause()
      else timer.current?.play()
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [paused])

  return <div aria-hidden="true" className="notice-countdown" ref={bar} />
}

export function DownloadNotices({ ref }: { ref: Ref<DownloadFeedback> }) {
  const t = useText()
  const [cards, setCards] = useState<Notice[]>([])
  const nextId = useRef(0)
  const [latestId, setLatestId] = useState(0)
  const front = cards[0]

  useImperativeHandle(ref, () => ({
    clear: () => setCards([]),
    show(result, trigger, action, reason) {
      const kind = !result ? 'error' : result.omittedBadgeCount ? 'warning' : 'success'
      const failure = action === 'download' ? 'Your lineup is unchanged. Try again.'
        : reason === 'retry' ? 'Tap Share again to share the prepared image.'
        : reason === 'denied' ? 'Permission denied. Check browser permissions or use Download PNG.'
        : 'Try again or use Download PNG.'
      const detail = !result ? failure
        : result.omittedBadgeCount ? 'One or more badges could not be included.'
        : result.filename
      const card: Notice = { id: ++nextId.current, kind, detail, trigger, action }
      setLatestId(card.id)
      setCards((old) => kind === 'success'
        ? [card, ...old.filter((item) => item.kind === 'success' && item.detail !== detail)].slice(0, 3)
        : [card])
    },
  }), [])

  const dismiss = useCallback((id: number) => {
    setCards((old) => old.filter((item) => item.id !== id))
  }, [])

  return (
    <>
      {(['status', 'alert'] as const).map((role) => (
        <div key={role} role={role} className="visually-hidden" aria-atomic="true">
          {front && front.id === latestId && (role === 'alert') === (front.kind === 'error') &&
            <span key={front.id}>{t(heading(front))}. {t(front.detail)}</span>}
        </div>
      ))}
      {front && <NoticeStack cards={cards} dismiss={dismiss} />}
    </>
  )
}

function NoticeStack({ cards, dismiss }: {
  cards: Notice[]
  dismiss: (id: number) => void
}) {
  const t = useText()
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const stack = useRef<HTMLDivElement>(null)
  const restore = useRef<HTMLButtonElement | null>(null)
  const expanded = hover || focus

  useLayoutEffect(() => {
    if (restore.current) {
      const next = stack.current?.querySelector('button')
      ;(next ?? restore.current).focus()
      restore.current = null
    }
  }, [cards])

  return (
    <div className="download-notices" ref={stack} data-expanded={expanded}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHover(true) }}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false)
      }}>
      {cards.map((card, index) => (
        <div key={card.id} className="download-notice" data-kind={card.kind}
          inert={index > 0 && !expanded}>
          <span aria-hidden="true">{icons[card.kind]}</span>
          <div><strong>{t(heading(card))}</strong><div>{t(card.detail)}</div></div>
          <button type="button" aria-label={t(`Dismiss ${card.action} notification`)}
            onClick={(event) => {
              if (event.currentTarget === document.activeElement) {
                if (cards.length === 1) card.trigger.focus()
                else restore.current = card.trigger
              }
              dismiss(card.id)
            }}>×</button>
          <Countdown card={card} paused={expanded || index > 0} expire={dismiss} />
        </div>
      ))}
    </div>
  )
}

import animated from './whistleprint-loader.svg?no-inline'
import still from './whistleprint-mark.svg?no-inline'

export function LoadingMark({ label }: { label: string }) {
  return (
    <span className="wp-loader wp-loader--compact" role="status">
      <Whistle />
      <span className="wp-loader__message">{label}</span>
    </span>
  )
}

// Buttons already have a visible label. Keep the artwork decorative.
export function Whistle() {
  return (
    <picture className="wp-loader__icon">
      <source media="(prefers-reduced-motion: reduce)" srcSet={still} />
      <img src={animated} alt="" />
    </picture>
  )
}

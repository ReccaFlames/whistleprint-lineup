import type { PitchPosition } from './model'

export const OPRAWA_MARKER_Y_SCALE = 0.63

export const OPRAWA_PRESENTATION = {
  id: 'oprawa',
  canvas: { width: 1080, height: 1350 },
  viewBox: { width: 400, height: 500 },
  playableArea: { x: 42, y: 354, width: 996, height: 896 },
  colors: {
    stand: '#E8341E',
    pennant: '#D42C1A',
    keeper: '#E7B45A',
    cream: '#F6E8CC',
    pitch: '#101113',
    selection: '#FF5034',
  },
} as const

const viewBoxUnitsPerPosterX =
  OPRAWA_PRESENTATION.viewBox.width / OPRAWA_PRESENTATION.canvas.width
const viewBoxUnitsPerPosterY =
  OPRAWA_PRESENTATION.viewBox.height / OPRAWA_PRESENTATION.canvas.height

export function toOprawaViewBoxPosition(
  position: PitchPosition,
): PitchPosition {
  const { playableArea } = OPRAWA_PRESENTATION
  return {
    x:
      (playableArea.x + (playableArea.width * position.x) / 100) *
      viewBoxUnitsPerPosterX,
    y:
      (playableArea.y + (playableArea.height * position.y) / 100) *
      viewBoxUnitsPerPosterY,
  }
}

export function toOprawaMarkerTransform(position: PitchPosition) {
  const { x, y } = toOprawaViewBoxPosition(position)
  return `translate(${x} ${y}) scale(1 ${OPRAWA_MARKER_Y_SCALE})`
}

export function fromOprawaViewBoxPosition(
  position: PitchPosition,
): PitchPosition {
  const { canvas, playableArea, viewBox } = OPRAWA_PRESENTATION
  const posterX = (position.x * canvas.width) / viewBox.width
  const posterY = (position.y * canvas.height) / viewBox.height

  return {
    x: ((posterX - playableArea.x) / playableArea.width) * 100,
    y: ((posterY - playableArea.y) / playableArea.height) * 100,
  }
}

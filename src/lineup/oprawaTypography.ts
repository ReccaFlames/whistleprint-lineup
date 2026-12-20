export type OprawaLabelLayout = {
  text: string
  fontSize: number
  plateWidth: number
  plateHeight: number
  badgeX: number
  textX: number
  textY: number
}

let labelMeasureContext: CanvasRenderingContext2D | null | undefined

export function fitOprawaLabel(
  name: string,
  hasBadge: boolean,
  fontReady: boolean,
): OprawaLabelLayout {
  const context = getLabelMeasureContext()
  const maxPlateWidth = 68
  const badgeSpace = hasBadge ? 11 : 0
  const padding = hasBadge ? 8 : 10
  const maxTextWidth = maxPlateWidth - badgeSpace - padding
  let fontSize = 18
  let text = name

  if (context) {
    context.font = `700 ${fontSize}px ${fontReady ? '"OprawaBarlowCondensed"' : 'Inter'}, sans-serif`
    while (fontSize > 10 && context.measureText(text).width > maxTextWidth) {
      fontSize -= 1
      context.font = `700 ${fontSize}px ${fontReady ? '"OprawaBarlowCondensed"' : 'Inter'}, sans-serif`
    }

    if (context.measureText(text).width > maxTextWidth) {
      const graphemes = Array.from(
        new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(name),
        (part) => part.segment,
      )
      while (
        graphemes.length > 0 &&
        context.measureText(`${graphemes.join('')}…`).width > maxTextWidth
      ) {
        graphemes.pop()
      }
      text = `${graphemes.join('')}…`
    }

    return createLabelLayout(
      text,
      fontSize,
      Math.min(
        maxPlateWidth,
        Math.max(38, context.measureText(text).width + badgeSpace + padding),
      ),
      hasBadge,
    )
  }

  const maxCharacters = hasBadge ? 9 : 12
  const characters = Array.from(name)
  if (characters.length > maxCharacters) {
    text = `${characters.slice(0, maxCharacters - 1).join('')}…`
  }
  return createLabelLayout(
    text,
    15,
    Math.min(
      maxPlateWidth,
      Math.max(38, Array.from(text).length * 8 + badgeSpace + padding),
    ),
    hasBadge,
  )
}

function createLabelLayout(
  text: string,
  fontSize: number,
  plateWidth: number,
  hasBadge: boolean,
): OprawaLabelLayout {
  const plateHeight = (plateWidth * 60) / 170
  const badgeX = -plateWidth / 2 + 5
  return {
    text,
    fontSize,
    plateWidth,
    plateHeight,
    badgeX,
    textX: hasBadge ? badgeX + 10 : 0,
    textY: 9 + plateHeight * 0.68,
  }
}

function getLabelMeasureContext() {
  if (labelMeasureContext === undefined) {
    labelMeasureContext = document.createElement('canvas').getContext('2d')
  }
  return labelMeasureContext
}

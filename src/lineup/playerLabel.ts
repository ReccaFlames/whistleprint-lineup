import { useEffect, useState } from 'react'
import { SLOT_MARKER_BOUNDS, type Player } from './model'
import { fitOprawaLabel } from './oprawaTypography'
import type { LineupStyle } from './stylePreference'

export const BADGE_TEXT_OFFSET = 19

type LabelLayout = {
  text: string
  fontSize: number
  plateWidth?: number
  plateHeight?: number
  badgeX?: number
  textX?: number
  textY?: number
  badgeTextX?: number
}

const labelFonts: Record<LineupStyle, string[]> = {
  professional: ['700 12px Inter'],
  kartoflisko: ['700 12px Inter'],
  uniwersum: ['700 40px "UniwersumCaveat"'],
  oprawa: ['700 18px "OprawaOswald"', '700 18px "OprawaBarlowCondensed"'],
  walaszkowane: ['700 12.5px "Comic Relief"'],
}

export function useLabelFonts(style: LineupStyle) {
  const [loadedStyle, setLoadedStyle] = useState<LineupStyle>()
  useEffect(() => {
    let active = true
    const fonts = labelFonts[style]
    void Promise.allSettled(fonts.map((font) => document.fonts.load(font))).then(() => {
      if (active) setLoadedStyle(style)
    })
    return () => { active = false }
  }, [style])
  return loadedStyle === style
}

export function fitPlayerLabel(
  player: Player,
  style: LineupStyle,
  hasBadge: boolean,
  fontReady: boolean,
  replacement = Boolean(player.marker),
): LabelLayout {
  const alien = style === 'walaszkowane'
  const prefix = alien && replacement && player.number ? player.number + ' ' : ''
  const name = prefix + (player.pitchLabel ?? player.name)
  if (style === 'uniwersum') return getUniwersumLabel(name, hasBadge, fontReady)
  if (style === 'oprawa') return fitOprawaLabel(name, hasBadge, fontReady)

  const context = getLabelMeasureContext()
  const badgeSpace = hasBadge ? BADGE_TEXT_OFFSET : 0
  const available = alien ? (hasBadge ? 50 : 71)
    : SLOT_MARKER_BOUNDS.right - SLOT_MARKER_BOUNDS.left - 8 - badgeSpace
  const family = alien && fontReady ? '"Comic Relief"' : 'Inter'
  let fontSize = alien ? 12.5 : hasBadge ? 10 : 12
  function width(text: string) {
    if (!context) return Array.from(text).length * fontSize * 0.6
    context.font = `700 ${fontSize}px ${family}, sans-serif`
    return context.measureText(text).width
  }

  while (fontSize > (alien ? 8.5 : 9) && width(name) > available) fontSize -= 0.5
  let text = name
  if (width(text) > available) {
    let prefix = ''
    for (const { segment } of new Intl.Segmenter().segment(name)) {
      if (width(prefix + segment + '…') > available) break
      prefix += segment
    }
    text = prefix.trimEnd() + '…'
  }
  return { text, fontSize, badgeTextX: (badgeSpace - width(text)) / 2 }
}

function getUniwersumLabel(
  name: string,
  hasBadge: boolean,
  fontReady: boolean,
) {
  const context = getLabelMeasureContext()
  const maxPlateWidth = 170
  const badgeSpace = hasBadge ? 52 : 0
  const padding = hasBadge ? 14 : 22
  const maxTextWidth = maxPlateWidth - badgeSpace - padding
  let fontSize = 40
  let text = name

  if (context) {
    context.font = `700 ${fontSize}px ${fontReady ? '"UniwersumCaveat"' : 'Inter'}, sans-serif`
    while (fontSize > 30 && context.measureText(text).width > maxTextWidth) {
      fontSize -= 2
      context.font = `700 ${fontSize}px ${fontReady ? '"UniwersumCaveat"' : 'Inter'}, sans-serif`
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

    return {
      text,
      fontSize,
      plateWidth: Math.min(
        maxPlateWidth,
        Math.max(110, context.measureText(text).width + badgeSpace + padding),
      ),
    }
  }

  const characters = Array.from(name)
  const maxCharacters = hasBadge ? 8 : 12
  if (characters.length > maxCharacters) {
    text = `${characters.slice(0, maxCharacters - 1).join('')}…`
  }
  return {
    text,
    fontSize: 36,
    plateWidth: Math.min(
      maxPlateWidth,
      Math.max(110, Array.from(text).length * 18 + badgeSpace + padding),
    ),
  }
}

let labelMeasureContext: CanvasRenderingContext2D | null | undefined

function getLabelMeasureContext() {
  if (labelMeasureContext === undefined) {
    labelMeasureContext = document.createElement('canvas').getContext('2d')
  }
  return labelMeasureContext
}

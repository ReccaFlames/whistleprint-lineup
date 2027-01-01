import { shirtColor } from './shirtColors'
import { fitPlayerLabel } from './playerLabel'
import darkLogo from '../assets/brand/whistleprint-logo-dark.svg'
import fullLogo from '../assets/brand/whistleprint-logo.svg'
import interFont from '../assets/brand/inter-variable.woff2'
import keeperShirt from '../assets/lineup/shirt-keeper.svg'
import outfieldShirt from '../assets/lineup/shirt.svg'
import {
  getSlotPosition,
  isLineupAdjusted,
  SLOT_IDS,
  type Lineup,
  type RoleLegend,
  type SlotId,
} from './model'
import {
  getUniwersumExpression,
  OPRAWA_ASSETS,
  UNIWER_ASSETS,
  WALASZKOWANE,
} from './styleAssets'
import type { SelectableLineupStyle } from './stylePreference'
import { toOprawaMarkerTransform } from './oprawaGeometry'
import { fitOprawaLabel } from './oprawaTypography'

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg'
const CANVAS_WIDTH = 1080
const CANVAS_HEIGHT = 1350
const PITCH_X = 60
const PITCH_Y = 96
const PITCH_WIDTH = 960
const PITCH_HEIGHT = 1200
const FOOTER_TOP = PITCH_Y + PITCH_HEIGHT
const FOOTER_HEIGHT = CANVAS_HEIGHT - FOOTER_TOP
const BADGE_IMAGE_SELECTOR = 'image.player-badge, image.player-replacement'
const INLINE_STYLE_PROPERTIES = [
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-opacity',
  'stroke-width',
  'paint-order',
  'opacity',
  'font-family',
  'font-size',
  'font-style',
  'font-weight',
  'text-anchor',
  'dominant-baseline',
  'pointer-events',
] as const

export type PngExportResult = {
  blob: Blob
  omittedBadgeCount: number
}

// Fit the complete poster above the legend without cropping artwork or players.
function drawWithLegend(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  legend: RoleLegend,
  style: SelectableLineupStyle,
) {
  const columns = Math.min(legend.length, 3)
  const rows = Math.ceil(legend.length / columns)
  const rowHeight = 82
  const height = CANVAS_HEIGHT - rows * rowHeight - 20
  const width = CANVAS_WIDTH * height / CANVAS_HEIGHT
  context.fillStyle = style === 'oprawa' ? '#0b0b0b' : style === 'uniwersum' ? '#fffef7' : '#f6f1e7'
  context.fillRect(0, 0, CANVAS_WIDTH, height)
  context.drawImage(image, (CANVAS_WIDTH - width) / 2, 0, width, height)
  context.fillStyle = '#12221c'
  context.fillRect(0, height, CANVAS_WIDTH, CANVAS_HEIGHT - height)
  context.textAlign = 'center'
  legend.forEach(({ label, name }, index) => {
    const row = Math.floor(index / columns)
    const count = Math.min(columns, legend.length - row * columns)
    const cell = CANVAS_WIDTH / count
    const x = (index % columns + 0.5) * cell
    const y = height + 10 + row * rowHeight
    context.fillStyle = '#ff916e'
    context.font = '700 24px Inter, sans-serif'
    context.fillText(label, x, y + 29)
    context.fillStyle = '#fff'
    const fitted = fitTitle(context, name, cell - 32, 'Inter, sans-serif', 700, 32, 24, 0)
    context.font = `700 ${fitted.fontSize}px Inter, sans-serif`
    context.fillText(fitted.text, x, y + 66)
  })
}

export async function createLineupPng(
  lineup: Lineup,
  pitchElement: SVGSVGElement,
  style: SelectableLineupStyle,
  legend: RoleLegend,
): Promise<PngExportResult> {
  const pitchClone = preparePitchClone(lineup, pitchElement, style)
  const assetCache = new Map<string, Promise<string>>()
  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_WIDTH
  canvas.height = CANVAS_HEIGHT
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is unavailable.')

  const cloneHost = document.createElement('div')
  cloneHost.setAttribute(
    'style',
    'position:fixed;left:-10000px;top:0;width:400px;height:500px;visibility:hidden;pointer-events:none',
  )
  cloneHost.append(pitchClone)
  document.body.append(cloneHost)

  try {
    inlineSvgStyles(pitchClone)
    const alien = style === 'walaszkowane'
    const [
      fontData,
      logoData,
      caveatFontData,
      gridData,
      underlineData,
      oswaldFontData,
      barlowFontData,
    ] = await Promise.all([
      style === 'oprawa'
        ? Promise.resolve('')
        : getDataUrl(alien ? WALASZKOWANE.font : interFont, assetCache),
      style === 'oprawa'
        ? Promise.resolve('')
        : getDataUrl(alien ? darkLogo : fullLogo, assetCache),
      style === 'uniwersum'
        ? getDataUrl(UNIWER_ASSETS.caveatFont, assetCache)
        : Promise.resolve(''),
      style === 'uniwersum'
        ? getDataUrl(UNIWER_ASSETS.grid, assetCache)
        : Promise.resolve(''),
      style === 'uniwersum'
        ? getDataUrl(UNIWER_ASSETS.underline, assetCache)
        : Promise.resolve(''),
      style === 'oprawa'
        ? getDataUrl(OPRAWA_ASSETS.fonts.oswald, assetCache)
        : Promise.resolve(''),
      style === 'oprawa'
        ? getDataUrl(OPRAWA_ASSETS.fonts.barlowCondensed, assetCache)
        : Promise.resolve(''),
    ])
    if (style === 'oprawa') {
      const exportFonts = document.createElement('style')
      exportFonts.textContent = `
        @font-face {
          font-family: "OprawaOswald";
          font-style: normal;
          font-weight: 700;
          src: url("${oswaldFontData}") format("truetype");
        }
        @font-face {
          font-family: "OprawaBarlowCondensed";
          font-style: normal;
          font-weight: 700;
          src: url("${barlowFontData}") format("truetype");
        }
      `
      cloneHost.append(exportFonts)
    }
    const fontLoads: Promise<FontFace[]>[] = []
    if (alien) {
      // Keep the font available even if the editor switches style during export.
      const font = document.createElement('style')
      font.textContent = comicFontFace(fontData)
      cloneHost.append(font)
      fontLoads.push(document.fonts.load('700 60px "Comic Relief"'))
    }
    if (style !== 'oprawa') {
      fontLoads.push(
        document.fonts.load('800 60px Inter'),
        document.fonts.load('700 29px Inter'),
      )
    }
    if (style === 'uniwersum') {
      fontLoads.push(document.fonts.load('700 60px "UniwersumCaveat"'))
    }
    if (style === 'oprawa') {
      fontLoads.push(
        document.fonts.load('700 18px "OprawaOswald"'),
        document.fonts.load('700 18px "OprawaBarlowCondensed"'),
      )
    }
    await Promise.all(fontLoads)
    await document.fonts.ready

    if (alien) {
      for (const marker of pitchClone.querySelectorAll<SVGGElement>('.pitch-marker')) {
        const id = marker.getAttribute('data-slot-id')
        const player = isSlotId(id) && lineup.players[id]
        const name = marker.querySelector<SVGTextElement>('.alien-name')
        if (!player || !name) continue
        const fitted = fitPlayerLabel(player, style, !!marker.querySelector('.player-badge'),
          true, !!marker.querySelector('.player-replacement'))
        name.textContent = fitted.text
        name.style.fontSize = fitted.fontSize + 'px'
        name.setAttribute('y', String(24 + fitted.fontSize / 3))
      }
    }
    if (style === 'oprawa') fitOprawaExportLabels(pitchClone, lineup)
    const omittedBadgeCount = await inlinePitchImages(
      pitchClone,
      assetCache,
    )

    const exportSvg = createExportSvg(
      lineup,
      pitchClone,
      logoData,
      fontData,
      style,
      caveatFontData,
      gridData,
      underlineData,
      oswaldFontData,
      barlowFontData,
      context,
    )
    const svgBlob = new Blob(
      [new XMLSerializer().serializeToString(exportSvg)],
      {
        type: 'image/svg+xml;charset=utf-8',
      },
    )
    const svgUrl = URL.createObjectURL(svgBlob)

    try {
      const image = await loadImage(svgUrl)
      if (legend.length) {
        drawWithLegend(context, image, legend, style)
      } else {
        context.drawImage(image, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      }
      const blob = await canvasToBlob(canvas)
      return { blob, omittedBadgeCount }
    } finally {
      URL.revokeObjectURL(svgUrl)
    }
  } finally {
    cloneHost.remove()
  }
}

export type ExportAction = 'download' | 'copy' | 'share'

export function supportsImageCopy() {
  return typeof navigator !== 'undefined' && typeof navigator.clipboard?.write === 'function' &&
    typeof ClipboardItem !== 'undefined' && (ClipboardItem.supports?.('image/png') ?? true)
}

export function supportsFileShare() {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' ||
      typeof navigator.canShare !== 'function' || typeof File === 'undefined') return false
  return navigator.canShare({ files: [new File(['png'], 'lineup.png', { type: 'image/png' })] })
}

async function writeImage(image: Promise<Blob>) {
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': image })])
}

function pngFilename(lineup: Lineup, style: SelectableLineupStyle) {
  return style === 'oprawa'
    ? 'whistleprint-oprawa.png'
    : `${getDownloadName(lineup.title)}.png`
}

export async function prepareShare(
  lineup: Lineup,
  pitchElement: SVGSVGElement,
  style: SelectableLineupStyle,
  legend: RoleLegend,
) {
  const { blob, omittedBadgeCount } = await createLineupPng(lineup, pitchElement, style, legend)
  const filename = pngFilename(lineup, style)
  const files = [new File([blob], filename, { type: 'image/png' })]
  if (!navigator.canShare({ files })) throw new Error('PNG sharing unavailable')
  return async () => {
    await navigator.share({ files })
    return { filename, omittedBadgeCount }
  }
}

export async function exportLineupPng(
  lineup: Lineup,
  pitchElement: SVGSVGElement,
  style: SelectableLineupStyle,
  action: 'download' | 'copy',
  legend: RoleLegend,
) {
  const filename = pngFilename(lineup, style)
  const rendered = createLineupPng(lineup, pitchElement, style, legend)
  if (action === 'copy') {
    // Start the write within the user gesture, before asynchronous rendering.
    const image = rendered.then(({ blob }) => blob)
    const [result] = await Promise.all([
      rendered,
      image,
      writeImage(image),
    ])
    return { filename, omittedBadgeCount: result.omittedBadgeCount }
  }

  const { blob, omittedBadgeCount } = await rendered
  downloadBlob(blob, filename)
  return { filename, omittedBadgeCount }
}

function downloadBlob(blob: Blob, filename: string) {
  const downloadUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = downloadUrl
  link.download = filename
  link.style.display = 'none'
  document.body.append(link)

  try {
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
  }
}

function preparePitchClone(
  lineup: Lineup,
  pitchElement: SVGSVGElement,
  style: SelectableLineupStyle,
): SVGSVGElement {
  const pitch = pitchElement.cloneNode(true) as SVGSVGElement
  pitch.classList.remove('is-dragging')
  pitch.removeAttribute('role')
  pitch.removeAttribute('aria-label')
  pitch.querySelector('desc')?.remove()

  for (const marker of pitch.querySelectorAll<SVGGElement>('.pitch-marker')) {
    const slotId = marker.getAttribute('data-slot-id')
    if (!isSlotId(slotId) || !lineup.players[slotId]) {
      marker.remove()
      continue
    }

    marker.classList.remove('is-selected', 'is-source', 'is-drop-target')
    for (const attribute of ['role', 'aria-label', 'aria-pressed', 'tabindex']) {
      marker.removeAttribute(attribute)
    }
    marker.querySelector('.marker-focus')?.remove()
    const position = getSlotPosition(lineup, slotId)
    if (style === 'oprawa') {
      marker.setAttribute('transform', toOprawaMarkerTransform(position))
      marker.querySelector('.oprawa-selection-corners')?.remove()
      marker
        .querySelector<SVGImageElement>('.player-nameplate')
        ?.setAttribute('href', OPRAWA_ASSETS.nameplates.normal)
    } else {
      marker.setAttribute(
        'transform',
        `translate(${position.x * 4} ${position.y * 5})`,
      )
      // Custom and badge kits already use the unselected artwork.
      if (style === 'walaszkowane') {
        marker.querySelector('.alien-frame')?.remove()
      } else if (style !== 'kartoflisko' && !marker.querySelector('.player-replacement') &&
          !shirtColor(lineup.players[slotId], slotId === 'gk', lineup)) {
        marker
          .querySelector<SVGImageElement>(
            style === 'uniwersum'
              ? '.player-shirt'
              : 'image:not(.player-badge)',
          )
          ?.setAttribute(
            'href',
            style === 'uniwersum'
              ? slotId === 'gk'
                ? UNIWER_ASSETS.shirts.keeper
                : getUniwersumExpression(lineup.players[slotId].id)
              : slotId === 'gk'
                ? keeperShirt
                : outfieldShirt,
          )
      }
    }
    if (style === 'uniwersum') {
      marker.querySelector('.selection-rays')?.remove()
      marker
        .querySelector<SVGImageElement>('.player-nameplate')
        ?.setAttribute('href', UNIWER_ASSETS.nameplate)
    }
  }

  if (style === 'uniwersum') addExportSnail(lineup, pitch)
  return pitch
}

function addExportSnail(lineup: Lineup, pitch: SVGSVGElement) {
  const snailBounds = { left: 57, top: 1048, right: 171, bottom: 1162 }
  const overlapsPlayer = SLOT_IDS.some((slotId) => {
    if (!lineup.players[slotId]) return false
    const position = getSlotPosition(lineup, slotId)
    const centerX = position.x * 9.6
    const centerY = position.y * 12
    return (
      centerX - 90 < snailBounds.right &&
      centerX + 90 > snailBounds.left &&
      centerY - 108 < snailBounds.bottom &&
      centerY + 94 > snailBounds.top
    )
  })
  if (overlapsPlayer) return

  const snail = createSvgElement('image')
  snail.classList.add('export-snail')
  setSvgAttributes(snail, {
    href: UNIWER_ASSETS.snail,
    x: (snailBounds.left * 400) / 960,
    y: (snailBounds.top * 500) / 1200,
    width: (114 * 400) / 960,
    height: (114 * 500) / 1200,
    preserveAspectRatio: 'xMidYMid meet',
    'pointer-events': 'none',
  })
  snail.setAttribute('aria-hidden', 'true')

  const firstMarker = pitch.querySelector('.pitch-marker')
  if (firstMarker) pitch.insertBefore(snail, firstMarker)
  else pitch.append(snail)
}

function inlineSvgStyles(pitch: SVGSVGElement) {
  const elements = [pitch, ...pitch.querySelectorAll<SVGElement>('*')]
  for (const element of elements) {
    const computed = getComputedStyle(element)
    const style = INLINE_STYLE_PROPERTIES.map((property) => {
      const value = computed.getPropertyValue(property)
      return value ? `${property}:${value}` : ''
    })
      .filter(Boolean)
      .join(';')

    if (style) element.setAttribute('style', style)
  }
}

function fitOprawaExportLabels(pitch: SVGSVGElement, lineup: Lineup) {
  for (const marker of pitch.querySelectorAll<SVGGElement>('.pitch-marker')) {
    const slotId = marker.getAttribute('data-slot-id')
    if (!isSlotId(slotId)) continue

    const player = lineup.players[slotId]
    const nameplate = marker.querySelector<SVGImageElement>('.player-nameplate')
    const name = marker.querySelector<SVGTextElement>('.oprawa-player-name')
    if (!player || !nameplate || !name) {
      throw new Error('Oprawa player artwork is incomplete.')
    }

    const badge = marker.querySelector<SVGImageElement>('.player-badge')
    const layout = fitOprawaLabel(player.pitchLabel ?? player.name, Boolean(badge), true)
    nameplate.setAttribute('href', OPRAWA_ASSETS.nameplates.normal)
    nameplate.setAttribute('x', String(-layout.plateWidth / 2))
    nameplate.setAttribute('y', '9')
    nameplate.setAttribute('width', String(layout.plateWidth))
    nameplate.setAttribute('height', String(layout.plateHeight))
    name.textContent = layout.text
    name.setAttribute('x', String(layout.textX))
    name.setAttribute('y', String(layout.textY))
    name.setAttribute('font-size', String(layout.fontSize))
    name.classList.toggle('has-badge', Boolean(badge))
    name.style.setProperty('font-size', `${layout.fontSize}px`)
    name.style.setProperty(
      'text-anchor',
      badge ? 'start' : 'middle',
    )
    badge?.setAttribute('x', String(layout.badgeX))
  }
}

async function inlinePitchImages(
  pitch: SVGSVGElement,
  assetCache: Map<string, Promise<string>>,
) {
  let omittedBadgeCount = 0

  for (const image of pitch.querySelectorAll<SVGImageElement>('image[href]')) {
    const href = image.getAttribute('href')
    if (!href || href.startsWith('data:')) continue

    try {
      image.setAttribute(
        'href',
        await getDataUrl(
          href,
          assetCache,
          image.matches(BADGE_IMAGE_SELECTOR) ? 'image/svg+xml' : undefined,
        ),
      )
    } catch (error) {
      if (!image.matches(BADGE_IMAGE_SELECTOR)) throw error
      image.remove()
      omittedBadgeCount += 1
    }
  }

  return omittedBadgeCount
}

function comicFontFace(data: string) {
  return `@font-face {
    font-family: "Comic Relief";
    font-weight: 700;
    src: url("${data}") format("truetype");
  }`
}

function appendSpacePoster(
  svg: SVGSVGElement,
  pitch: SVGSVGElement,
  lineup: Lineup,
  logoData: string,
  context: CanvasRenderingContext2D,
) {
  // Reuse the already inlined crop as the single full-bleed background.
  const background = pitch.querySelector<SVGImageElement>('.pitch-texture')
  if (!background) throw new Error('Missing poster background')
  setSvgAttributes(background, { x: 0, y: 0, width: CANVAS_WIDTH, height: CANVAS_HEIGHT })
  setSvgAttributes(pitch, { x: PITCH_X, y: PITCH_Y, width: PITCH_WIDTH, height: PITCH_HEIGHT })
  svg.append(background, pitch)

  const title = fitTitle(context, lineup.title.trim() || 'My XI', 530, '"Comic Relief"', 700, 60, 40, 0)
  const heading = createSvgElement('text')
  const type = { 'font-family': 'Comic Relief', 'font-weight': 700 }
  setSvgAttributes(heading, { ...type, x: 58, y: 68, fill: 'white', 'font-size': title.fontSize })
  heading.textContent = title.text
  svg.append(heading)
  if (!isLineupAdjusted(lineup)) {
    const formation = createSvgElement('text')
    setSvgAttributes(formation, {
      ...type, x: 1020, y: 66, fill: '#B5E61D', 'font-size': 48, 'text-anchor': 'end',
    })
    formation.textContent = lineup.formation
    svg.append(formation)
  }
  const logo = createSvgElement('image')
  setSvgAttributes(logo, { href: logoData, x: 447, y: 1305, width: 186, height: 40 })
  svg.append(logo)
}

function createExportSvg(
  lineup: Lineup,
  pitch: SVGSVGElement,
  logoData: string,
  fontData: string,
  style: SelectableLineupStyle,
  caveatFontData: string,
  gridData: string,
  underlineData: string,
  oswaldFontData: string,
  barlowFontData: string,
  context: CanvasRenderingContext2D,
) {
  const svg = createSvgElement('svg')
  svg.setAttribute('width', String(CANVAS_WIDTH))
  svg.setAttribute('height', String(CANVAS_HEIGHT))
  svg.setAttribute('viewBox', `0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`)

  const styleElement = createSvgElement('style')
  if (style === 'walaszkowane') {
    styleElement.textContent = comicFontFace(fontData)
    svg.append(styleElement)
    appendSpacePoster(svg, pitch, lineup, logoData, context)
    return svg
  }
  styleElement.textContent = `
    ${
      fontData
        ? `@font-face {
      font-family: "Inter";
      font-style: normal;
      font-weight: 100 900;
      src: url("${fontData}") format("woff2");
    }`
        : ''
    }
    ${
      style === 'uniwersum'
        ? `@font-face {
      font-family: "UniwersumCaveat";
      font-style: normal;
      font-weight: 700;
      src: url("${caveatFontData}") format("woff");
    }`
        : ''
    }
    ${
      style === 'oprawa'
        ? `@font-face {
      font-family: "OprawaOswald";
      font-style: normal;
      font-weight: 700;
      src: url("${oswaldFontData}") format("truetype");
    }
    @font-face {
      font-family: "OprawaBarlowCondensed";
      font-style: normal;
      font-weight: 700;
      src: url("${barlowFontData}") format("truetype");
    }`
        : ''
    }
  `
  svg.append(styleElement)

  if (style === 'oprawa') {
    setSvgAttributes(pitch, {
      x: 0,
      y: 0,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      preserveAspectRatio: 'none',
    })
    svg.append(pitch)
    return svg
  }

  const background = createSvgElement('rect')
  setSvgAttributes(background, {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    fill: style === 'uniwersum' ? '#FFFEF7' : '#f6f1e7',
  })
  svg.append(background)
  if (style === 'uniwersum') {
    const pattern = createSvgElement('pattern')
    setSvgAttributes(pattern, {
      id: 'uniwersum-grid',
      width: 48,
      height: 48,
      patternUnits: 'userSpaceOnUse',
    })
    const gridImage = createSvgElement('image')
    setSvgAttributes(gridImage, {
      href: gridData,
      x: 0,
      y: 0,
      width: 48,
      height: 48,
      preserveAspectRatio: 'none',
    })
    pattern.append(gridImage)
    const patternDefs = createSvgElement('defs')
    patternDefs.append(pattern)
    svg.append(patternDefs)
    const grid = createSvgElement('rect')
    setSvgAttributes(grid, {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      fill: 'url(#uniwersum-grid)',
    })
    svg.append(grid)
  }

  const adjusted = isLineupAdjusted(lineup)
  const isUniwersum = style === 'uniwersum'
  const titleFontFamily = isUniwersum
    ? '"UniwersumCaveat", Inter, sans-serif'
    : 'Inter'
  const titleFontWeight = isUniwersum ? 700 : 800
  const formationFontSize = 48
  context.font = `${titleFontWeight} ${formationFontSize}px ${titleFontFamily}`
  const formationWidth = context.measureText(lineup.formation).width
  const formationStart = CANVAS_WIDTH - 60 - formationWidth
  const titleMaxWidth = adjusted
    ? CANVAS_WIDTH - 120
    : formationStart - 60 - 48
  const title = fitTitle(
    context,
    lineup.title.trim() || 'My XI',
    titleMaxWidth,
    titleFontFamily,
    titleFontWeight,
    isUniwersum ? 62 : 60,
    isUniwersum ? 42 : 40,
    isUniwersum ? 0 : -2,
  )
  const titleText = createSvgElement('text')
  setSvgAttributes(titleText, {
    x: 60,
    y: isUniwersum ? 66 : 68,
    fill: isUniwersum ? '#101A50' : '#12221c',
    'font-family': titleFontFamily,
    'font-size': title.fontSize,
    'font-weight': titleFontWeight,
    'letter-spacing': isUniwersum ? 0 : '-2px',
  })
  titleText.textContent = title.text
  svg.append(titleText)
  if (isUniwersum) {
    const titleUnderline = createSvgElement('image')
    setSvgAttributes(titleUnderline, {
      href: underlineData,
      x: 60,
      y: 76,
      width: Math.min(
        270,
        Math.max(100, context.measureText(title.text).width),
      ),
      height: 16,
      preserveAspectRatio: 'none',
    })
    svg.append(titleUnderline)
  }

  if (!adjusted) {
    if (!isUniwersum) {
      const formationDot = createSvgElement('circle')
      setSvgAttributes(formationDot, {
        cx: formationStart - 24,
        cy: 51,
        r: 10,
        fill: '#ff5c35',
      })
      svg.append(formationDot)
    }

    const formationText = createSvgElement('text')
    setSvgAttributes(formationText, {
      x: CANVAS_WIDTH - 60,
      y: isUniwersum ? 66 : 68,
      fill: isUniwersum ? '#101A50' : '#12221c',
      'font-family': titleFontFamily,
      'font-size': formationFontSize,
      'font-weight': titleFontWeight,
      'letter-spacing': isUniwersum ? 0 : '-1px',
      'text-anchor': 'end',
    })
    formationText.textContent = lineup.formation
    svg.append(formationText)
  }

  const defs = createSvgElement('defs')
  const clip = createSvgElement('clipPath')
  clip.setAttribute('id', 'pitch-clip')
  clip.setAttribute('clipPathUnits', 'userSpaceOnUse')
  const clipRect = createSvgElement('rect')
  setSvgAttributes(clipRect, {
    x: PITCH_X,
    y: PITCH_Y,
    width: PITCH_WIDTH,
    height: PITCH_HEIGHT,
    rx: isUniwersum ? 0 : 12,
  })
  clip.append(clipRect)
  defs.append(clip)
  svg.append(defs)

  pitch.setAttribute('x', String(PITCH_X))
  pitch.setAttribute('y', String(PITCH_Y))
  pitch.setAttribute('width', String(PITCH_WIDTH))
  pitch.setAttribute('height', String(PITCH_HEIGHT))
  pitch.setAttribute('preserveAspectRatio', 'none')
  const clippedPitch = createSvgElement('g')
  clippedPitch.setAttribute('clip-path', 'url(#pitch-clip)')
  clippedPitch.append(pitch)
  svg.append(clippedPitch)

  const logoHeight = (186 * 109) / 512
  const logo = createSvgElement('image')
  setSvgAttributes(logo, {
    href: logoData,
    x: (CANVAS_WIDTH - 186) / 2,
    y: FOOTER_TOP + (FOOTER_HEIGHT - logoHeight) / 2,
    width: 186,
    height: logoHeight,
    preserveAspectRatio: 'xMidYMid meet',
  })
  svg.append(logo)

  return svg
}

function fitTitle(
  context: CanvasRenderingContext2D,
  title: string,
  maxWidth: number,
  fontFamily = 'Inter',
  fontWeight = 800,
  startingFontSize = 60,
  minimumFontSize = 40,
  letterSpacing = -2,
) {
  let fontSize = startingFontSize
  while (fontSize > minimumFontSize) {
    context.font = `${fontWeight} ${fontSize}px ${fontFamily}`
    if (measureTitle(context, title, letterSpacing) <= maxWidth) {
      return { text: title, fontSize }
    }
    fontSize -= 2
  }

  context.font = `${fontWeight} ${fontSize}px ${fontFamily}`
  const characters = Array.from(title)
  while (
    characters.length > 0 &&
    measureTitle(context, `${characters.join('')}…`, letterSpacing) > maxWidth
  ) {
    characters.pop()
  }
  return { text: `${characters.join('')}…`, fontSize }
}

function measureTitle(
  context: CanvasRenderingContext2D,
  title: string,
  letterSpacing: number,
) {
  return (
    context.measureText(title).width -
    Math.max(0, Array.from(title).length - 1) * Math.abs(letterSpacing)
  )
}

function getDownloadName(title: string) {
  const safeTitle = Array.from(title.trim(), (character) =>
    (character.codePointAt(0) ?? 0) < 0x20 || '\\/:*?"<>|'.includes(character)
      ? ' '
      : character,
  )
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
  return safeTitle || 'My XI'
}

async function getDataUrl(
  source: string,
  cache: Map<string, Promise<string>>,
  expectedContentType?: string,
): Promise<string> {
  if (source.startsWith('data:')) return source

  let dataUrlPromise = cache.get(source)
  if (!dataUrlPromise) {
    dataUrlPromise = (async () => {
      const response = await fetch(source)
      if (!response.ok) {
        throw new Error(`Asset request failed with status ${response.status}.`)
      }
      const blob = await response.blob()
      if (
        expectedContentType &&
        blob.type.split(';', 1)[0].trim().toLowerCase() !==
          expectedContentType
      ) {
        throw new Error('Badge asset is not an SVG.')
      }
      return blobToDataUrl(blob)
    })()
    cache.set(source, dataUrlPromise)
  }
  return dataUrlPromise
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read an export asset.'))
    })
    reader.addEventListener('error', () => {
      reject(reader.error ?? new Error('Could not read an export asset.'))
    })
    reader.readAsDataURL(blob)
  })
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image), { once: true })
    image.addEventListener(
      'error',
      () => reject(new Error('Could not render the PNG artwork.')),
      { once: true },
    )
    image.src = source
  })
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Could not encode the PNG artwork.'))
    }, 'image/png')
  })
}

function createSvgElement<K extends keyof SVGElementTagNameMap>(
  tagName: K,
): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NAMESPACE, tagName)
}

function setSvgAttributes(
  element: SVGElement,
  attributes: Record<string, number | string>,
) {
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, String(value))
  }
}

function isSlotId(value: string | null): value is SlotId {
  return value !== null && SLOT_IDS.some((slotId) => slotId === value)
}

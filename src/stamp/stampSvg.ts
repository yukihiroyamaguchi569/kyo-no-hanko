/** Drawing a round date stamp as an SVG string. All lengths are in a 200x200 view box. */

export interface StampContent {
  top: string
  date: string
  bottom: string
}

export interface StampStyle {
  color: string
  fontFamily: string
  fontSize: number
  borderWidth: number
  background: 'transparent' | 'white'
}

const VIEW = 200
const CENTER = VIEW / 2
const MARGIN = 2
/** Distance of each dividing line from the centre, as a share of the radius. */
const LINE_RATIO = 0.3
/** Space kept between the text and the inner edge of the ring. */
const TEXT_PADDING = 6
/** Share of the font size, above and below the row centre, that glyphs actually reach. */
const GLYPH_HALF_HEIGHT = 0.25

export interface StampGeometry {
  radius: number
  innerRadius: number
  lineOffset: number
  lineWidth: number
  rowY: { top: number; date: number; bottom: number }
}

export function stampGeometry(style: StampStyle): StampGeometry {
  const radius = CENTER - MARGIN - style.borderWidth / 2
  const innerRadius = radius - style.borderWidth / 2
  const lineOffset = radius * LINE_RATIO
  const outerRowCenter = lineOffset + (innerRadius - lineOffset) * 0.45
  return {
    radius,
    innerRadius,
    lineOffset,
    lineWidth: Math.max(1, style.borderWidth * 0.7),
    rowY: { top: CENTER - outerRowCenter, date: CENTER, bottom: CENTER + outerRowCenter },
  }
}

/** Width of the circle's chord at the given distance from the centre. */
export function chordWidth(innerRadius: number, distance: number): number {
  const d = Math.abs(distance)
  return d >= innerRadius ? 0 : 2 * Math.sqrt(innerRadius ** 2 - d ** 2)
}

/** Width of the text drawn in one line, in view box units. */
export type MeasureText = (
  text: string,
  style: Pick<StampStyle, 'fontFamily' | 'fontSize'>,
) => number

export function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

/** One centred row; `squeezeTo` is the width to shrink the text to, or null to leave it as is. */
function textRow(text: string, y: number, fontSize: number, squeezeTo: number | null): string {
  const squeeze =
    squeezeTo === null ? '' : ` textLength="${round(squeezeTo)}" lengthAdjust="spacingAndGlyphs"`
  return (
    `<text x="${CENTER}" y="${round(y)}" font-size="${fontSize}"` +
    ` text-anchor="middle" dominant-baseline="central"${squeeze}>${escapeXml(text)}</text>`
  )
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}

/** Builds the stamp as an SVG document, on a transparent or a white square. */
export function buildStampSvg(
  content: StampContent,
  style: StampStyle,
  sizePx: number,
  measure: MeasureText,
): string {
  const g = stampGeometry(style)
  const half = style.fontSize * GLYPH_HALF_HEIGHT
  const outerRowWidth = (rowY: number) =>
    chordWidth(g.innerRadius, Math.abs(rowY - CENTER) + half) - TEXT_PADDING * 2
  const dateWidth = chordWidth(g.innerRadius, half) - TEXT_PADDING * 2
  const row = (text: string, y: number, maxWidth: number) =>
    textRow(text, y, style.fontSize, measure(text, style) > maxWidth ? maxWidth : null)
  const lineHalf = chordWidth(g.radius, g.lineOffset) / 2
  const line = (y: number) =>
    `<line x1="${round(CENTER - lineHalf)}" y1="${round(y)}" x2="${round(CENTER + lineHalf)}" y2="${round(y)}"/>`
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="0 0 ${VIEW} ${VIEW}">`,
    style.background === 'white'
      ? `<rect x="0" y="0" width="${VIEW}" height="${VIEW}" fill="#fff"/>`
      : '',
    `<g fill="none" stroke="${escapeXml(style.color)}">`,
    `<circle cx="${CENTER}" cy="${CENTER}" r="${round(g.radius)}" stroke-width="${style.borderWidth}"/>`,
    `<g stroke-width="${round(g.lineWidth)}">`,
    line(CENTER - g.lineOffset),
    line(CENTER + g.lineOffset),
    `</g></g>`,
    `<g fill="${escapeXml(style.color)}" font-family="${escapeXml(style.fontFamily)}">`,
    row(content.top, g.rowY.top, outerRowWidth(g.rowY.top)),
    row(content.date, g.rowY.date, dateWidth),
    row(content.bottom, g.rowY.bottom, outerRowWidth(g.rowY.bottom)),
    `</g></svg>`,
  ].join('')
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

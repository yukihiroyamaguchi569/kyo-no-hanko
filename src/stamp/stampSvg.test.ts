import { describe, expect, it } from 'vitest'
import {
  buildStampSvg,
  chordWidth,
  escapeXml,
  stampGeometry,
  svgToDataUrl,
  type MeasureText,
  type StampContent,
  type StampStyle,
} from './stampSvg'

const style: StampStyle = {
  color: '#e83929',
  fontFamily: '"Yu Gothic", sans-serif',
  fontSize: 28,
  borderWidth: 6,
  background: 'transparent',
}
const content = { top: '部署名', date: '2026.12.14', bottom: 'なまえ' }

/** Full-width characters are 1em, others half of that: close to a real Mincho font. */
const measure: MeasureText = (text, { fontSize }) =>
  [...text].reduce((ems, char) => ems + (char > '\u00ff' ? 1 : 0.5), 0) * fontSize
const build = (stampContent: StampContent, stampStyle: StampStyle, sizePx = 256) =>
  buildStampSvg(stampContent, stampStyle, sizePx, measure)

function texts(svg: string): { y: number; body: string; squeezed: boolean }[] {
  return [...svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)].map((m) => ({
    y: Number(/ y="([\d.]+)"/.exec(m[1])?.[1]),
    body: m[2],
    squeezed: m[1].includes('textLength'),
  }))
}

describe('stampGeometry', () => {
  it('keeps the ring inside the view box', () => {
    const g = stampGeometry(style)
    expect(g.radius + style.borderWidth / 2).toBeLessThanOrEqual(100)
    expect(g.innerRadius).toBe(g.radius - 3)
  })

  it('orders the rows top, date, bottom between the lines', () => {
    const g = stampGeometry(style)
    expect(g.rowY.top).toBeLessThan(100 - g.lineOffset)
    expect(g.rowY.date).toBe(100)
    expect(g.rowY.bottom).toBeGreaterThan(100 + g.lineOffset)
    expect(100 - g.rowY.top).toBeCloseTo(g.rowY.bottom - 100)
  })

  it('never draws a line thinner than 1', () => {
    expect(stampGeometry({ ...style, borderWidth: 0.5 }).lineWidth).toBe(1)
  })
})

describe('chordWidth', () => {
  it('is the diameter through the centre', () => {
    expect(chordWidth(50, 0)).toBe(100)
  })

  it('is zero at and beyond the edge', () => {
    expect(chordWidth(50, 50)).toBe(0)
    expect(chordWidth(50, -60)).toBe(0)
  })

  it('is symmetric', () => {
    expect(chordWidth(50, -30)).toBe(chordWidth(50, 30))
    expect(chordWidth(50, 30)).toBe(80)
  })
})

describe('escapeXml', () => {
  it('escapes markup characters', () => {
    expect(escapeXml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;',
    )
  })
})

describe('buildStampSvg', () => {
  const svg = build(content, style)

  it('is a standalone SVG of the requested size with no background', () => {
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="256" height="256"/)
    expect(svg).not.toContain('<rect')
    expect(svg.endsWith('</svg>')).toBe(true)
  })

  it('fills the whole square with white, under everything else, when asked', () => {
    const white = build(content, { ...style, background: 'white' })
    expect(white.match(/<rect /g)).toHaveLength(1)
    expect(white).toMatch(
      /viewBox="0 0 200 200"><rect x="0" y="0" width="200" height="200" fill="#fff"\/>/,
    )
  })

  it('draws one ring and two dividing lines in the stamp colour', () => {
    expect(svg.match(/<circle /g)).toHaveLength(1)
    expect(svg.match(/<line /g)).toHaveLength(2)
    expect(svg).toContain('stroke="#e83929"')
    expect(svg).toContain('fill="#e83929"')
    expect(svg).toContain('stroke-width="6"')
  })

  it('places the three rows from top to bottom', () => {
    const rows = texts(svg)
    expect(rows.map((r) => r.body)).toEqual(['部署名', '2026.12.14', 'なまえ'])
    expect(rows[0].y).toBeLessThan(rows[1].y)
    expect(rows[1].y).toBeLessThan(rows[2].y)
  })

  it('keeps the default rows and a 4-character title at their natural width', () => {
    expect(texts(svg).some((r) => r.squeezed)).toBe(false)
    const four = build({ ...content, top: '総務課長' }, style)
    expect(texts(four)[0].squeezed).toBe(false)
  })

  it('keeps a date that fits at its natural width in a larger size', () => {
    // 10 characters at 30: 150 wide, in a row of about 171.
    expect(texts(build(content, { ...style, fontSize: 30 }))[1].squeezed).toBe(false)
  })

  it('never widens a row: the squeezed width is below the natural one', () => {
    for (let fontSize = 12; fontSize <= 60; fontSize += 2) {
      const sized = { ...style, fontSize }
      const row = /textLength="([\d.]+)"[^>]*>2026/.exec(build(content, sized))
      if (row) expect(Number(row[1])).toBeLessThanOrEqual(measure(content.date, sized))
    }
    expect(texts(build(content, { ...style, fontSize: 60 }))[1].squeezed).toBe(true)
  })

  it('squeezes text that would overflow the ring', () => {
    const long = build({ ...content, top: '総務課長補佐代理' }, style)
    const top = texts(long)[0]
    expect(top.squeezed).toBe(true)
    const width = Number(/<text [^>]*textLength="([\d.]+)"/.exec(long)?.[1])
    expect(width).toBeGreaterThan(0)
    expect(width).toBeLessThan(180)
  })

  it('escapes user text so it cannot inject markup', () => {
    const evil = build({ ...content, top: '<script>x</script>' }, style)
    expect(evil).not.toContain('<script>')
    expect(evil).toContain('&lt;script&gt;')
  })

  it('escapes the colour and font attributes', () => {
    const odd = build(content, { ...style, color: '"/><x', fontFamily: '"A"' })
    expect(odd).not.toContain('"/><x')
    expect(odd).toContain('font-family="&quot;A&quot;"')
  })

  it('renders empty rows without breaking the document', () => {
    const empty = build({ top: '', date: '', bottom: '' }, style, 64)
    expect(texts(empty).map((r) => r.body)).toEqual(['', '', ''])
  })
})

describe('svgToDataUrl', () => {
  it('encodes the SVG as a data URL', () => {
    const url = svgToDataUrl('<svg>日#</svg>')
    expect(url.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true)
    expect(decodeURIComponent(url.split(',')[1])).toBe('<svg>日#</svg>')
  })
})

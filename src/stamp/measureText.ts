import type { MeasureText } from './stampSvg'

/** Measures text with the browser's own fonts, the same ones that draw the stamp. */
export function createMeasureText(): MeasureText {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) throw new Error('Canvas 2D is not available')
  return (text, { fontSize, fontFamily }) => {
    context.font = `${fontSize}px ${fontFamily}`
    return context.measureText(text).width
  }
}

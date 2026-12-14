import { toIsoDate, type LocalDate } from '../date/localDate'
import { svgToDataUrl } from './stampSvg'

export function exportFileName(date: LocalDate): string {
  return `hanko-${toIsoDate(date)}.png`
}

/** The parts of the browser that image copying needs. */
export interface ClipboardEnv {
  clipboard?: { write?: unknown }
  ClipboardItem?: unknown
}

export function canCopyImage(env: ClipboardEnv): boolean {
  return typeof env.clipboard?.write === 'function' && typeof env.ClipboardItem === 'function'
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Failed to load the stamp image'))
    image.src = url
  })
}

/** Draws the SVG on a transparent canvas of `sizePx` square and returns it as PNG. */
export async function svgToPngBlob(svg: string, sizePx: number): Promise<Blob> {
  const image = await loadImage(svgToDataUrl(svg))
  const canvas = document.createElement('canvas')
  canvas.width = sizePx
  canvas.height = sizePx
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D is not available')
  context.drawImage(image, 0, 0, sizePx, sizePx)
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed'))))
  })
}

/** How long the object URL stays valid, so the browser can start the download first. */
export const REVOKE_DELAY_MS = 10_000

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
}

/** Puts a PNG on the clipboard. The blob is passed as a promise so Safari keeps the click. */
export async function copyPng(png: Promise<Blob>): Promise<void> {
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
}

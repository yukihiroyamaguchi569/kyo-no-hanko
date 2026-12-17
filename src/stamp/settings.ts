import type { DateFormatId } from '../date/dateFormat'

export const FONT_OPTIONS = [
  {
    id: 'gothic',
    label: 'ゴシック',
    family: '"Yu Gothic", YuGothic, "Hiragino Sans", Meiryo, "MS Gothic", sans-serif',
  },
  {
    id: 'mincho',
    label: '明朝',
    family: '"Yu Mincho", YuMincho, "Hiragino Mincho ProN", "MS Mincho", serif',
  },
] as const

export type FontId = (typeof FONT_OPTIONS)[number]['id']

/** Pixel sizes offered for the saved and copied image. */
export const EXPORT_SIZES = [
  { px: 128, label: '小' },
  { px: 256, label: '中' },
  { px: 512, label: '大' },
] as const

export type ExportSize = (typeof EXPORT_SIZES)[number]['px']

/** White is the default: some programs turn transparent pixels black when pasting. */
export const BACKGROUND_OPTIONS = [
  { id: 'transparent', label: '透明' },
  { id: 'white', label: '白' },
] as const

export type BackgroundId = (typeof BACKGROUND_OPTIONS)[number]['id']

export interface StampSettings {
  top: string
  bottom: string
  fontSize: number
  borderWidth: number
  color: string
  font: FontId
  dateFormat: DateFormatId
  exportSize: ExportSize
  background: BackgroundId
}

/** Vermilion, the usual colour of a date stamp. */
export const VERMILION = '#e83929'

export const DEFAULT_SETTINGS: StampSettings = {
  top: '部署名',
  bottom: 'なまえ',
  fontSize: 28,
  borderWidth: 6,
  color: VERMILION,
  font: 'mincho',
  dateFormat: 'dot',
  exportSize: 256,
  background: 'white',
}

export function fontFamilyOf(font: FontId): string {
  return FONT_OPTIONS.find((option) => option.id === font)?.family ?? 'sans-serif'
}

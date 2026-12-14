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

export interface StampSettings {
  top: string
  bottom: string
  fontSize: number
  borderWidth: number
  color: string
  font: FontId
  dateFormat: DateFormatId
}

/** Vermilion, the usual colour of a date stamp. */
export const VERMILION = '#e83929'

export const DEFAULT_SETTINGS: StampSettings = {
  top: '部署名',
  bottom: 'なまえ',
  fontSize: 28,
  borderWidth: 6,
  color: VERMILION,
  font: 'gothic',
  dateFormat: 'dot',
}

export function fontFamilyOf(font: FontId): string {
  return FONT_OPTIONS.find((option) => option.id === font)?.family ?? 'sans-serif'
}

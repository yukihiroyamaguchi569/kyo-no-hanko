import { toLocalNoon, type LocalDate } from './localDate'

export const DATE_FORMATS = [
  { id: 'dot', label: '西暦（2026.12.14）' },
  { id: 'short-dot', label: "西暦 2 けた（'26.12.14）" },
  { id: 'era-dot', label: '和暦（R8.12.14）' },
  { id: 'slash', label: '西暦（2026/12/14）' },
] as const

export type DateFormatId = (typeof DATE_FORMATS)[number]['id']

export function isDateFormatId(value: unknown): value is DateFormatId {
  return DATE_FORMATS.some((format) => format.id === value)
}

const eraFormatter = new Intl.DateTimeFormat('ja-JP-u-ca-japanese', {
  era: 'narrow',
  year: 'numeric',
})

/** Japanese era as a letter and year, e.g. "R8". The first year is written "1", not "元". */
export function formatEraYear(date: LocalDate): string {
  const parts = eraFormatter.formatToParts(toLocalNoon(date))
  const era = parts.find((part) => part.type === 'era')?.value ?? ''
  const year = parts.find((part) => part.type === 'year')?.value ?? ''
  return `${era}${year === '元' ? '1' : year}`
}

export function formatDate(date: LocalDate, format: DateFormatId): string {
  const { year, month, day } = date
  switch (format) {
    case 'dot':
      return `${year}.${month}.${day}`
    case 'short-dot':
      return `'${String(year % 100).padStart(2, '0')}.${month}.${day}`
    case 'era-dot':
      return `${formatEraYear(date)}.${month}.${day}`
    case 'slash':
      return `${year}/${month}/${day}`
  }
}

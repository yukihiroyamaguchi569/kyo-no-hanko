import { describe, expect, it } from 'vitest'
import { DATE_FORMATS, formatDate, formatEraYear, isDateFormatId } from './dateFormat'

const dec14 = { year: 2026, month: 12, day: 14 }
const jan5 = { year: 2027, month: 1, day: 5 }

describe('formatDate', () => {
  it.each([
    ['dot', '2026.12.14'],
    ['short-dot', "'26.12.14"],
    ['era-dot', 'R8.12.14'],
    ['slash', '2026/12/14'],
  ] as const)('formats %s', (format, expected) => {
    expect(formatDate(dec14, format)).toBe(expected)
  })

  it('does not zero-pad month and day', () => {
    expect(formatDate(jan5, 'dot')).toBe('2027.1.5')
    expect(formatDate(jan5, 'slash')).toBe('2027/1/5')
  })

  it('zero-pads the two-digit year', () => {
    expect(formatDate({ year: 2005, month: 3, day: 1 }, 'short-dot')).toBe("'05.3.1")
    expect(formatDate({ year: 2000, month: 3, day: 1 }, 'short-dot')).toBe("'00.3.1")
  })

  it('has a formatter for every listed format', () => {
    for (const { id } of DATE_FORMATS) {
      expect(formatDate(dec14, id)).toMatch(/12[./]14$/)
    }
  })
})

describe('formatEraYear', () => {
  it('writes the first year of Reiwa as R1', () => {
    expect(formatEraYear({ year: 2019, month: 5, day: 1 })).toBe('R1')
  })

  it('switches era on the boundary day', () => {
    expect(formatEraYear({ year: 2019, month: 4, day: 30 })).toBe('H31')
  })

  it('counts Reiwa years', () => {
    expect(formatEraYear({ year: 2027, month: 1, day: 1 })).toBe('R9')
  })
})

describe('isDateFormatId', () => {
  it('accepts listed ids only', () => {
    expect(isDateFormatId('dot')).toBe(true)
    expect(isDateFormatId('DOT')).toBe(false)
    expect(isDateFormatId(undefined)).toBe(false)
    expect(isDateFormatId(1)).toBe(false)
  })
})

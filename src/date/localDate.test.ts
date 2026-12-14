import { describe, expect, it } from 'vitest'
import { parseIsoDate, todayFrom, toIsoDate, toLocalNoon } from './localDate'

describe('todayFrom', () => {
  it('runs in Japan time (guards the setup of these tests)', () => {
    expect(new Date(2026, 11, 14).getTimezoneOffset()).toBe(-540)
  })

  it('reads the date from the injected clock', () => {
    const clock = () => new Date(2026, 11, 14, 15, 30)
    expect(todayFrom(clock)).toEqual({ year: 2026, month: 12, day: 14 })
  })

  it.each(['00:00', '00:30', '08:59', '09:00'])(
    'does not fall back to the previous day at %s in Japan time',
    (time) => {
      const clock = () => new Date(`2026-12-14T${time}:00+09:00`)
      expect(todayFrom(clock)).toEqual({ year: 2026, month: 12, day: 14 })
    },
  )

  it('turns to the next day right after midnight', () => {
    const clock = () => new Date('2026-12-14T23:59:59+09:00')
    expect(todayFrom(clock).day).toBe(14)
    expect(todayFrom(() => new Date('2026-12-15T00:00:00+09:00')).day).toBe(15)
  })

  it('handles the turn of the year and leap days', () => {
    expect(todayFrom(() => new Date('2027-01-01T00:05:00+09:00'))).toEqual({
      year: 2027,
      month: 1,
      day: 1,
    })
    expect(todayFrom(() => new Date('2028-02-29T07:00:00+09:00'))).toEqual({
      year: 2028,
      month: 2,
      day: 29,
    })
  })
})

describe('toLocalNoon', () => {
  it('returns noon of the same local date', () => {
    const noon = toLocalNoon({ year: 2026, month: 1, day: 5 })
    expect([noon.getFullYear(), noon.getMonth(), noon.getDate(), noon.getHours()]).toEqual([
      2026, 0, 5, 12,
    ])
  })
})

describe('toIsoDate', () => {
  it('zero-pads for <input type="date">', () => {
    expect(toIsoDate({ year: 2027, month: 1, day: 5 })).toBe('2027-01-05')
    expect(toIsoDate({ year: 2026, month: 12, day: 14 })).toBe('2026-12-14')
  })
})

describe('parseIsoDate', () => {
  it('reads a valid date', () => {
    expect(parseIsoDate('2026-12-14')).toEqual({ year: 2026, month: 12, day: 14 })
    expect(parseIsoDate('2028-02-29')).toEqual({ year: 2028, month: 2, day: 29 })
  })

  it('round-trips with toIsoDate', () => {
    const date = { year: 2027, month: 1, day: 5 }
    expect(parseIsoDate(toIsoDate(date))).toEqual(date)
  })

  it.each([
    '',
    '2026-1-5',
    '2026/12/14',
    '2026-13-01',
    '2026-00-10',
    '2026-02-30',
    '2027-02-29',
    '0000-01-01',
    ' 2026-12-14',
  ])('rejects %j', (text) => {
    expect(parseIsoDate(text)).toBeNull()
  })

  it('keeps years below 100 as written', () => {
    expect(parseIsoDate('0050-03-01')).toEqual({ year: 50, month: 3, day: 1 })
  })
})

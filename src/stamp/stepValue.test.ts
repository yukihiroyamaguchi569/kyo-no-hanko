import { describe, expect, it } from 'vitest'
import { LIMITS } from './settingsStore'
import { stepValue } from './stepValue'

const range = { min: 12, max: 60, step: 2 }

describe('stepValue', () => {
  it.each([
    ['goes up by one step', 28, 1, 30],
    ['goes down by one step', 28, -1, 26],
    ['stays at the maximum', 60, 1, 60],
    ['stays at the minimum', 12, -1, 12],
    ['stops at the maximum from an odd value', 59, 1, 60],
    ['stops at the minimum from an odd value', 13, -1, 12],
    ['keeps an odd value odd inside the range', 29, 1, 31],
  ] as const)('%s', (_name, value, direction, expected) => {
    expect(stepValue(value, direction, range)).toBe(expected)
  })

  it.each([LIMITS.fontSize, LIMITS.borderWidth])('reaches both ends of %o', (limit) => {
    let value: number = limit.min
    for (let i = 0; i < 100; i++) value = stepValue(value, 1, limit)
    expect(value).toBe(limit.max)
    for (let i = 0; i < 100; i++) value = stepValue(value, -1, limit)
    expect(value).toBe(limit.min)
  })
})

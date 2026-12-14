import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, FONT_OPTIONS, fontFamilyOf, VERMILION } from './settings'

describe('DEFAULT_SETTINGS', () => {
  it('uses placeholder words, not a real name, and vermilion', () => {
    expect(DEFAULT_SETTINGS.top).toBe('部署名')
    expect(DEFAULT_SETTINGS.bottom).toBe('なまえ')
    expect(DEFAULT_SETTINGS.color).toBe(VERMILION)
  })
})

describe('fontFamilyOf', () => {
  it('returns the family of each option', () => {
    for (const option of FONT_OPTIONS) {
      expect(fontFamilyOf(option.id)).toBe(option.family)
    }
  })

  it('ends every family with a generic fallback', () => {
    for (const option of FONT_OPTIONS) {
      expect(option.family).toMatch(/(sans-serif|serif)$/)
    }
  })
})

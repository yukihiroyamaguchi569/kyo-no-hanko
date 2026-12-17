import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, type StampSettings } from './settings'
import {
  LIMITS,
  loadSettings,
  parseSettings,
  saveSettings,
  STORAGE_KEY,
  type KeyValueStore,
} from './settingsStore'

const custom: StampSettings = {
  top: '総務課',
  bottom: 'やまだ',
  fontSize: 36,
  borderWidth: 3,
  color: '#1a2b3c',
  font: 'gothic',
  dateFormat: 'era-dot',
  exportSize: 512,
  background: 'white',
}

function fakeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  const store: KeyValueStore = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  }
  return { store, data }
}

const throwing: KeyValueStore = {
  getItem: () => {
    throw new Error('SecurityError')
  },
  setItem: () => {
    throw new Error('QuotaExceededError')
  },
}

describe('parseSettings', () => {
  it('keeps every valid field', () => {
    expect(parseSettings(custom)).toEqual(custom)
  })

  it.each([null, undefined, 'text', 42, [], true])('returns defaults for %j', (raw) => {
    expect(parseSettings(raw)).toEqual(DEFAULT_SETTINGS)
  })

  it('replaces only the malformed fields with defaults', () => {
    const parsed = parseSettings({ ...custom, fontSize: '36', color: 'red', font: 'comic' })
    expect(parsed).toEqual({
      ...custom,
      fontSize: DEFAULT_SETTINGS.fontSize,
      color: DEFAULT_SETTINGS.color,
      font: DEFAULT_SETTINGS.font,
    })
  })

  const malformed: [keyof StampSettings, unknown][] = [
    ['fontSize', 11],
    ['fontSize', Number.NaN],
    ['fontSize', Number.POSITIVE_INFINITY],
    ['borderWidth', 0],
    ['borderWidth', 17],
    ['borderWidth', Number.POSITIVE_INFINITY],
    ['top', 'あ'.repeat(21)],
    ['bottom', 5],
    ['dateFormat', 'iso'],
    ['color', '#12345'],
    ['color', '#1234567'],
    ['color', 'url(#x)'],
    ['exportSize', 300],
    ['exportSize', '256'],
    ['background', 'black'],
    ['background', '#fff'],
  ]
  it.each(malformed)('rejects %s = %j', (key, value) => {
    const parsed = parseSettings({ ...custom, [key]: value })
    expect(parsed[key]).toBe(DEFAULT_SETTINGS[key])
  })

  it.each([39, 59, 60, 61, 1000])('lowers a saved font size of %d to the maximum, 38', (saved) => {
    expect(LIMITS.fontSize.max).toBe(38)
    expect(parseSettings({ ...custom, fontSize: saved })).toEqual({ ...custom, fontSize: 38 })
  })

  it('reads settings saved before the background choice existed as transparent', () => {
    const older: Record<string, unknown> = { ...custom }
    delete older.background
    expect(parseSettings(older)).toEqual({ ...custom, background: 'transparent' })
  })

  it('accepts the limits themselves', () => {
    const edge = { ...custom, fontSize: 12, borderWidth: 16, top: 'あ'.repeat(20), bottom: '' }
    expect(parseSettings(edge)).toEqual(edge)
    expect(parseSettings({ ...edge, fontSize: 38 }).fontSize).toBe(38)
  })

  it('drops unknown fields, including a stored date', () => {
    const parsed = parseSettings({ ...custom, date: '2020-01-01', extra: 1 })
    expect(Object.keys(parsed).sort()).toEqual(Object.keys(DEFAULT_SETTINGS).sort())
  })

  it('returns a copy, not the shared defaults object', () => {
    expect(parseSettings(null)).not.toBe(DEFAULT_SETTINGS)
  })
})

describe('loadSettings', () => {
  it('reads saved settings', () => {
    const { store } = fakeStore({ [STORAGE_KEY]: JSON.stringify(custom) })
    expect(loadSettings(store)).toEqual(custom)
  })

  it('returns defaults when nothing is saved, storage is missing, or JSON is broken', () => {
    expect(loadSettings(fakeStore().store)).toEqual(DEFAULT_SETTINGS)
    expect(loadSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(loadSettings(fakeStore({ [STORAGE_KEY]: '{oops' }).store)).toEqual(DEFAULT_SETTINGS)
  })

  it('returns defaults when the browser blocks reading', () => {
    expect(loadSettings(throwing)).toEqual(DEFAULT_SETTINGS)
  })
})

describe('saveSettings', () => {
  it('stores the settings as JSON under its key, without a date', () => {
    const { store, data } = fakeStore()
    expect(saveSettings(store, custom)).toBe(true)
    expect(JSON.parse(data.get(STORAGE_KEY) ?? '')).toEqual(custom)
    expect(data.get(STORAGE_KEY)).not.toContain('date"')
  })

  it('round-trips through load', () => {
    const { store } = fakeStore()
    saveSettings(store, custom)
    expect(loadSettings(store)).toEqual(custom)
  })

  it('reports failure instead of throwing', () => {
    expect(saveSettings(throwing, custom)).toBe(false)
    expect(saveSettings(null, custom)).toBe(false)
  })
})

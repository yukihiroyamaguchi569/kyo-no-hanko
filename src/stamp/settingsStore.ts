import { isDateFormatId } from '../date/dateFormat'
import {
  BACKGROUND_OPTIONS,
  DEFAULT_SETTINGS,
  EXPORT_SIZES,
  FONT_OPTIONS,
  type BackgroundId,
  type ExportSize,
  type FontId,
  type StampSettings,
} from './settings'

export const STORAGE_KEY = 'kyo-no-hanko:settings'

export const LIMITS = {
  textLength: 20,
  // Above 38 some text touches the ring at the default border width.
  fontSize: { min: 12, max: 38, step: 2 },
  borderWidth: { min: 1, max: 16, step: 1 },
} as const

/** The part of Web Storage this app uses, so tests can pass a fake. */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>

const isText = (v: unknown): v is string => typeof v === 'string' && v.length <= LIMITS.textLength
const inRange =
  (range: { min: number; max: number }) =>
  (v: unknown): v is number =>
    typeof v === 'number' && Number.isFinite(v) && v >= range.min && v <= range.max
const isColor = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)
const isFontId = (v: unknown): v is FontId => FONT_OPTIONS.some((option) => option.id === v)
const isBackground = (v: unknown): v is BackgroundId =>
  BACKGROUND_OPTIONS.some((option) => option.id === v)
const isExportSize = (v: unknown): v is ExportSize => EXPORT_SIZES.some((size) => size.px === v)

const validators: { [K in keyof StampSettings]: (v: unknown) => v is StampSettings[K] } = {
  top: isText,
  bottom: isText,
  fontSize: inRange(LIMITS.fontSize),
  borderWidth: inRange(LIMITS.borderWidth),
  color: isColor,
  font: isFontId,
  dateFormat: isDateFormatId,
  exportSize: isExportSize,
  background: isBackground,
}

function pick<K extends keyof StampSettings>(
  record: Record<string, unknown>,
  key: K,
): StampSettings[K] {
  const value = record[key]
  return validators[key](value) ? value : DEFAULT_SETTINGS[key]
}

/** A size saved before the maximum was lowered becomes the maximum, not the default. */
const capFontSize = (v: unknown): unknown =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(v, LIMITS.fontSize.max) : v

/** Checks each stored field; a missing or malformed field falls back to its default. */
export function parseSettings(raw: unknown): StampSettings {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return { ...DEFAULT_SETTINGS }
  const record: Record<string, unknown> = { ...raw }
  record.fontSize = capFontSize(record.fontSize)
  return {
    top: pick(record, 'top'),
    bottom: pick(record, 'bottom'),
    fontSize: pick(record, 'fontSize'),
    borderWidth: pick(record, 'borderWidth'),
    color: pick(record, 'color'),
    font: pick(record, 'font'),
    dateFormat: pick(record, 'dateFormat'),
    exportSize: pick(record, 'exportSize'),
    background: pick(record, 'background'),
  }
}

export function loadSettings(store: KeyValueStore | null): StampSettings {
  try {
    const text = store?.getItem(STORAGE_KEY)
    return parseSettings(text ? JSON.parse(text) : null)
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

/** Saves the settings; returns false when the browser refuses (private mode, quota). */
export function saveSettings(store: KeyValueStore | null, settings: StampSettings): boolean {
  if (!store) return false
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(settings))
    return true
  } catch {
    return false
  }
}

/** window.localStorage, or null when the browser blocks access to it. */
export function browserStorage(): KeyValueStore | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

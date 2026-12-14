/** A calendar date on the device's local time, independent of time zones. */
export interface LocalDate {
  readonly year: number
  readonly month: number
  readonly day: number
}

/** Source of the current time. Injected so tests can fix "now". */
export type Clock = () => Date

export const systemClock: Clock = () => new Date()

/** Today's date in the device's local time zone (never UTC). */
export function todayFrom(clock: Clock): LocalDate {
  const now = clock()
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() }
}

/** Noon of the given local date, a safe instant for formatting it. */
export function toLocalNoon(date: LocalDate): Date {
  return new Date(date.year, date.month - 1, date.day, 12)
}

/** "YYYY-MM-DD", the value format of <input type="date">. */
export function toIsoDate(date: LocalDate): string {
  const pad = (n: number, width: number) => String(n).padStart(width, '0')
  return `${pad(date.year, 4)}-${pad(date.month, 2)}-${pad(date.day, 2)}`
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
    return leap ? 29 : 28
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

/**
 * Parses "YYYY-MM-DD"; returns null for anything that is not a real calendar date.
 * Checked by calendar arithmetic, not Date, so a day a time zone skipped still counts.
 */
export function parseIsoDate(text: string): LocalDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (!match) return null
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const valid = year > 0 && month >= 1 && month <= 12 && day >= 1
  return valid && day <= daysInMonth(year, month) ? { year, month, day } : null
}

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

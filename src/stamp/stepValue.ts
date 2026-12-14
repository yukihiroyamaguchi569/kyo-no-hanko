export interface StepRange {
  min: number
  max: number
  step: number
}

/** Moves a value one step up or down, stopping at the ends of the range. */
export function stepValue(value: number, direction: 1 | -1, range: StepRange): number {
  return Math.min(range.max, Math.max(range.min, value + direction * range.step))
}

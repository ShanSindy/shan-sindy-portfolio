import { describe, expect, it } from 'vitest'
import { isoDayToDate, isoDayToTime } from './date'

describe('ISO calendar dates', () => {
  it('reads a date as midnight UTC, in any time zone', () => {
    expect(isoDayToTime('2026-03-08')).toBe(Date.parse('2026-03-08T00:00:00Z'))
    expect(isoDayToDate('2026-12-31').toISOString()).toBe('2026-12-31T00:00:00.000Z')
    // Leap day, and the day after.
    expect(isoDayToTime('2028-03-01') - isoDayToTime('2028-02-29')).toBe(86_400_000)
  })
})

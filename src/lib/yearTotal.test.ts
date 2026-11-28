import { describe, expect, it, vi } from 'vitest'
import { at, day, run } from '../test/fixtures'
import { computeYearTotal } from './yearTotal'

describe('computeYearTotal', () => {
  it('sums from January 1 through today, ignoring last year and the future', () => {
    const days = run('2025-12-30', [5, 5, 1, 2, 3, 9])

    expect(computeYearTotal(days, at('2026-01-03T12:00:00Z'))).toEqual({
      year: 2026,
      total: 6,
      from: '2026-01-01',
      to: '2026-01-03',
      throughToday: true,
    })
  })

  it('returns null when the data starts after January 1, instead of undercounting', () => {
    expect(computeYearTotal(run('2026-03-01', [1, 1]), at('2026-03-02T12:00:00Z'))).toBeNull()
  })

  it('returns null when the data starts on January 2', () => {
    expect(computeYearTotal(run('2026-01-02', [4]), at('2026-01-02T12:00:00Z'))).toBeNull()
  })

  it('counts data that starts exactly on January 1', () => {
    expect(computeYearTotal(run('2026-01-01', [4, 1]), at('2026-01-02T12:00:00Z'))?.total).toBe(5)
  })

  it('returns null when there are no days', () => {
    expect(computeYearTotal([], at('2026-01-02T12:00:00Z'))).toBeNull()
  })

  it('returns null for stale data that ends last year, instead of a total of 0', () => {
    // A snapshot that covers January 1 of last year's window but has no day yet
    // in the current UTC year, as early in January.
    const days = run('2025-01-01', Array.from({ length: 365 }, () => 1))

    expect(computeYearTotal(days, at('2026-01-03T12:00:00Z'))).toBeNull()
  })

  it('returns null when the only current-year days are in the future', () => {
    expect(computeYearTotal([day('2025-12-31', 3), day('2026-01-05', 2)], at('2026-01-02T12:00:00Z'))).toBeNull()
  })

  it('keeps a genuine 0 when current-year days are present but all zero', () => {
    expect(computeYearTotal(run('2025-12-30', [5, 5, 0, 0]), at('2026-01-02T12:00:00Z'))).toEqual({
      year: 2026,
      total: 0,
      from: '2026-01-01',
      to: '2026-01-02',
      throughToday: true,
    })
  })

  it('uses the UTC year at instants where Chicago or Auckland are in a different year', () => {
    const days = run('2025-01-01', Array.from({ length: 366 }, () => 1)) // through 2026-01-01

    // 2026-01-01 03:00 UTC is still December 31 in Chicago: the UTC year is 2026.
    expect(computeYearTotal(days, at('2026-01-01T03:00:00Z'))).toEqual({
      year: 2026,
      total: 1,
      from: '2026-01-01',
      to: '2026-01-01',
      throughToday: true,
    })
    // 2025-12-31 12:00 UTC is already January 1 in Auckland: the UTC year is 2025.
    expect(computeYearTotal(days, at('2025-12-31T12:00:00Z'))?.total).toBe(365)
    // One day later than the data, in UTC: stale for 2026 in every time zone.
    expect(computeYearTotal(days.slice(0, -1), at('2026-01-01T03:00:00Z'))).toBeNull()
  })

  it('handles unsorted input and skips future dates', () => {
    const days = [day('2026-01-03', 2), day('2026-01-01', 4), day('2026-01-05', 100), day('2026-01-02', 1)]

    expect(computeYearTotal(days, at('2026-01-03T12:00:00Z'))?.total).toBe(7)
  })

  it('returns null when a day is missing, instead of counting it as zero', () => {
    const days = [day('2026-01-01', 3), day('2026-01-02', 1), day('2026-01-04', 2)]

    expect(computeYearTotal(days, at('2026-01-04T12:00:00Z'))).toBeNull()
  })

  it('totals delayed data through its last day, and marks it as not reaching today', () => {
    // The data ends on March 10; today is March 14.
    const days = run('2026-01-01', Array.from({ length: 69 }, () => 1))

    expect(computeYearTotal(days, at('2026-03-14T12:00:00Z'))).toEqual({
      year: 2026,
      total: 69,
      from: '2026-01-01',
      to: '2026-03-10',
      throughToday: false,
    })
  })

  it('keeps a genuine 0 for delayed data whose current-year days are all zero', () => {
    expect(computeYearTotal(run('2025-12-31', [4, 0, 0]), at('2026-01-05T12:00:00Z'))).toEqual({
      year: 2026,
      total: 0,
      from: '2026-01-01',
      to: '2026-01-02',
      throughToday: false,
    })
  })

  it('keeps the first entry for a duplicated date', () => {
    const days = [day('2026-01-01', 2), day('2026-01-01', 50)]

    expect(computeYearTotal(days, at('2026-01-01T12:00:00Z'))?.total).toBe(2)
  })

  it('switches year exactly at midnight UTC on January 1', () => {
    const days = run('2026-01-01', Array.from({ length: 366 }, () => 1))

    expect(computeYearTotal(days, at('2026-12-31T23:59:59.999Z'))).toEqual({
      year: 2026,
      total: 365,
      from: '2026-01-01',
      to: '2026-12-31',
      throughToday: true,
    })
    expect(computeYearTotal(days, at('2027-01-01T00:00:00.000Z'))).toEqual({
      year: 2027,
      total: 1,
      from: '2027-01-01',
      to: '2027-01-01',
      throughToday: true,
    })
  })

  it('counts all 366 days of a leap year', () => {
    const days = run('2028-01-01', Array.from({ length: 366 }, () => 1))

    expect(computeYearTotal(days, at('2028-12-31T12:00:00Z'))?.total).toBe(366)
  })

  it('uses the current time when no time is given', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(at('2026-01-02T12:00:00Z'))

    expect(computeYearTotal(run('2025-12-31', [9, 1, 2, 3]))).toEqual({
      year: 2026,
      total: 3,
      from: '2026-01-01',
      to: '2026-01-02',
      throughToday: true,
    })
  })
})

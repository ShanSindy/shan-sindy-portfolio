import { describe, expect, it, vi } from 'vitest'
import { at, day, run } from '../test/fixtures'
import { computeStreaks } from './streaks'

const none = { length: 0, start: null, end: null, reachesWindowStart: false }

describe('computeStreaks: current streak', () => {
  it('ends today when today already has contributions', () => {
    const days = run('2026-11-10', [0, 1, 2, 0, 3, 1, 4])
    const result = computeStreaks(days, at('2026-11-16T12:00:00Z'))

    expect(result.current).toEqual({ length: 3, start: '2026-11-14', end: '2026-11-16', reachesWindowStart: false })
    expect(result.todayHasContributions).toBe(true)
    expect(result.today).toBe('2026-11-16')
    expect(result.lastActive).toBe('2026-11-16')
    expect(result.periodStart).toBe('2026-11-10')
    expect(result.periodEnd).toBe('2026-11-16')
  })

  it('stays alive through an empty today and ends yesterday', () => {
    const days = run('2026-11-10', [0, 1, 2, 3, 0])
    const result = computeStreaks(days, at('2026-11-14T12:00:00Z'))

    expect(result.current).toEqual({ length: 3, start: '2026-11-11', end: '2026-11-13', reachesWindowStart: false })
    expect(result.todayHasContributions).toBe(false)
  })

  it('treats a today missing from the data as a day without contributions', () => {
    const days = run('2026-06-01', [0, 1, 1, 1])
    const result = computeStreaks(days, at('2026-06-05T12:00:00Z'))

    expect(result.today).toBe('2026-06-05')
    expect(result.periodEnd).toBe('2026-06-04')
    expect(result.current).toEqual({ length: 3, start: '2026-06-02', end: '2026-06-04', reachesWindowStart: false })
    expect(result.todayHasContributions).toBe(false)
  })

  it('is zero when neither today nor yesterday has contributions', () => {
    const days = run('2026-11-10', [1, 2, 3, 0, 0])
    const result = computeStreaks(days, at('2026-11-14T12:00:00Z'))

    expect(result.current).toEqual(none)
    expect(result.lastActive).toBe('2026-11-12')
    expect(result.longest).toEqual({ length: 3, start: '2026-11-10', end: '2026-11-12', reachesWindowStart: true })
  })

  it('treats a date missing from the data as a break', () => {
    const days = run('2026-03-01', [1, 1, 1, 1, 1]).filter((d) => d.date !== '2026-03-03')
    const result = computeStreaks(days, at('2026-03-05T12:00:00Z'))

    expect(result.current).toEqual({ length: 2, start: '2026-03-04', end: '2026-03-05', reachesWindowStart: false })
    expect(result.longest).toEqual({ length: 2, start: '2026-03-04', end: '2026-03-05', reachesWindowStart: false })
  })

  it('flags a current streak that reaches the start of the data window', () => {
    const result = computeStreaks(run('2026-01-01', [1, 1, 1]), at('2026-01-03T12:00:00Z'))

    expect(result.current).toEqual({ length: 3, start: '2026-01-01', end: '2026-01-03', reachesWindowStart: true })
  })
})

describe('computeStreaks: longest streak', () => {
  it('picks the most recent streak when two are equally long', () => {
    const days = run('2026-01-01', [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0])
    const result = computeStreaks(days, at('2026-01-12T12:00:00Z'))

    expect(result.longest).toEqual({ length: 3, start: '2026-01-08', end: '2026-01-10', reachesWindowStart: false })
    expect(result.current).toEqual(none)
  })

  it('is empty when there are no contributions at all', () => {
    const result = computeStreaks(run('2026-01-01', [0, 0, 0]), at('2026-01-03T12:00:00Z'))

    expect(result.longest).toEqual(none)
    expect(result.current).toEqual(none)
    expect(result.lastActive).toBeNull()
    expect(result.todayHasContributions).toBe(false)
  })

  it('flags only a streak that starts on the first day of the window', () => {
    const result = computeStreaks(run('2026-01-01', [2, 2, 2, 0, 1]), at('2026-01-05T12:00:00Z'))

    expect(result.longest).toEqual({ length: 3, start: '2026-01-01', end: '2026-01-03', reachesWindowStart: true })
    expect(result.current).toEqual({ length: 1, start: '2026-01-05', end: '2026-01-05', reachesWindowStart: false })
  })
})

describe('computeStreaks: input normalisation', () => {
  it('gives the same result for unsorted input', () => {
    const sorted = run('2026-11-10', [0, 1, 2, 0, 3, 1, 4])
    const shuffled = [sorted[4], sorted[0], sorted[6], sorted[2], sorted[5], sorted[1], sorted[3]]
    const now = at('2026-11-16T12:00:00Z')

    expect(computeStreaks(shuffled, now)).toEqual(computeStreaks(sorted, now))
  })

  it('keeps the first entry for a duplicated date', () => {
    const days = [day('2026-02-01', 0), day('2026-02-01', 5), day('2026-02-02', 1)]
    const result = computeStreaks(days, at('2026-02-02T12:00:00Z'))

    expect(result.current).toEqual({ length: 1, start: '2026-02-02', end: '2026-02-02', reachesWindowStart: false })
  })

  it('ignores dates after today', () => {
    const result = computeStreaks(run('2026-11-10', [1, 1, 1, 1]), at('2026-11-12T12:00:00Z'))

    expect(result.periodEnd).toBe('2026-11-12')
    expect(result.current).toEqual({ length: 3, start: '2026-11-10', end: '2026-11-12', reachesWindowStart: true })
    expect(result.longest.end).toBe('2026-11-12')
  })

  it('throws when there are no days', () => {
    expect(() => computeStreaks([], at('2026-11-12T12:00:00Z'))).toThrow(
      'No contribution days to calculate streaks from',
    )
  })

  it('throws when every day is in the future', () => {
    expect(() => computeStreaks(run('2026-12-01', [1, 1]), at('2026-11-26T12:00:00Z'))).toThrow(
      'No contribution days to calculate streaks from',
    )
  })
})

describe('computeStreaks: UTC day boundaries', () => {
  const fourDays = run('2026-11-15', [1, 1, 1, 1])
  const emptyEnd = run('2026-11-15', [1, 1, 0, 0])

  it('uses the UTC date in the last millisecond of a UTC day', () => {
    const result = computeStreaks(fourDays, at('2026-11-17T23:59:59.999Z'))

    expect(result.today).toBe('2026-11-17')
    expect(result.current).toEqual({ length: 3, start: '2026-11-15', end: '2026-11-17', reachesWindowStart: true })
  })

  it('moves to the next UTC date at midnight UTC', () => {
    const result = computeStreaks(fourDays, at('2026-11-18T00:00:00.000Z'))

    expect(result.today).toBe('2026-11-18')
    expect(result.current.length).toBe(4)
    expect(result.current.end).toBe('2026-11-18')
  })

  it('keeps a streak alive until midnight UTC when today is empty', () => {
    expect(computeStreaks(emptyEnd, at('2026-11-17T23:59:59.999Z')).current.length).toBe(2)
  })

  it('ends the streak at midnight UTC after a second empty day', () => {
    expect(computeStreaks(emptyEnd, at('2026-11-18T00:00:00.000Z')).current).toEqual(none)
  })

  it('uses the UTC date when it is already tomorrow east of UTC (Auckland)', () => {
    // 2026-11-24T12:00Z is 01:00 on November 25 in Auckland.
    const days = [...run('2026-11-22', [1, 1, 1]), day('2026-11-25', 5)]
    const result = computeStreaks(days, at('2026-11-24T12:00:00Z'))

    expect(result.today).toBe('2026-11-24')
    expect(result.periodEnd).toBe('2026-11-24')
    expect(result.current).toEqual({ length: 3, start: '2026-11-22', end: '2026-11-24', reachesWindowStart: true })
  })

  it('uses the UTC date when it is still yesterday west of UTC (Chicago)', () => {
    // 2026-11-25T03:00Z is 21:00 on November 24 in Chicago.
    const result = computeStreaks(run('2026-11-23', [1, 1, 0]), at('2026-11-25T03:00:00Z'))

    expect(result.today).toBe('2026-11-25')
    expect(result.todayHasContributions).toBe(false)
    expect(result.current).toEqual({ length: 2, start: '2026-11-23', end: '2026-11-24', reachesWindowStart: true })
  })
})

describe('computeStreaks: calendar edge cases', () => {
  it('counts February 29 in a leap year', () => {
    const result = computeStreaks(run('2028-02-27', [1, 1, 1, 1]), at('2028-03-01T12:00:00Z'))

    expect(result.current).toEqual({ length: 4, start: '2028-02-27', end: '2028-03-01', reachesWindowStart: true })
  })

  it('breaks a streak when February 29 is missing in a leap year', () => {
    const days = [day('2028-02-28', 1), day('2028-03-01', 1)]
    const result = computeStreaks(days, at('2028-03-01T12:00:00Z'))

    expect(result.current).toEqual({ length: 1, start: '2028-03-01', end: '2028-03-01', reachesWindowStart: false })
    expect(result.longest.length).toBe(1)
  })

  it('continues a streak across the new year', () => {
    const result = computeStreaks(run('2025-12-30', [1, 1, 1, 1]), at('2026-01-02T12:00:00Z'))

    expect(result.current).toEqual({ length: 4, start: '2025-12-30', end: '2026-01-02', reachesWindowStart: true })
  })

  it('is unaffected by the US spring daylight saving change', () => {
    // Chicago moves to CDT on 2026-03-08. 04:30Z on March 9 is 23:30 on March 8 there.
    const result = computeStreaks(run('2026-03-07', [1, 1, 1]), at('2026-03-09T04:30:00Z'))

    expect(result.today).toBe('2026-03-09')
    expect(result.current).toEqual({ length: 3, start: '2026-03-07', end: '2026-03-09', reachesWindowStart: true })
  })

  it('is unaffected by the US autumn daylight saving change', () => {
    // Chicago returns to CST on 2026-11-01. 05:30Z on November 2 is 23:30 on November 1 there.
    const result = computeStreaks(run('2026-10-31', [1, 1, 1]), at('2026-11-02T05:30:00Z'))

    expect(result.today).toBe('2026-11-02')
    expect(result.current.length).toBe(3)
  })
})

describe('computeStreaks: default clock', () => {
  it('uses the current time when no time is given', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(at('2026-11-16T12:00:00Z'))

    const result = computeStreaks(run('2026-11-14', [1, 1, 1, 1]))

    expect(result.today).toBe('2026-11-16')
    expect(result.periodEnd).toBe('2026-11-16')
    expect(result.current.length).toBe(3)
  })
})

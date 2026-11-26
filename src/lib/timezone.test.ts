import { describe, expect, it } from 'vitest'

/**
 * Guard for `npm run test:tz`, which runs the whole suite once per time zone in
 * separate processes. It proves each run really used the requested zone, so a
 * run that silently fell back to the machine's zone cannot pass. In a plain
 * `npm test` run, EXPECTED_TZ is not set and this test is skipped.
 */

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
const expected = env?.EXPECTED_TZ

// Minutes returned by getTimezoneOffset() on 2026-01-15 and 2026-07-15.
const offsets: Record<string, [number, number]> = {
  UTC: [0, 0],
  'America/Chicago': [360, 300],
  'Pacific/Auckland': [-780, -720],
}

describe('time zone guard', () => {
  it.skipIf(!expected)(`runs with the local time zone set to ${expected ?? '(not set)'}`, () => {
    expect(offsets).toHaveProperty([expected as string])
    const winter = new Date(Date.UTC(2026, 0, 15, 12)).getTimezoneOffset()
    const summer = new Date(Date.UTC(2026, 6, 15, 12)).getTimezoneOffset()

    expect([winter, summer]).toEqual(offsets[expected as string])
  })
})

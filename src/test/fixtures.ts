import type { ContributionDay, ContributionLevel } from '../lib/github'

/**
 * Synthetic test data. Nothing here is real account data.
 */

const DAY_MS = 86_400_000

/** One contribution day. The level is derived from the count. */
export function day(date: string, count: number): ContributionDay {
  const level = Math.max(0, Math.min(4, Math.ceil(count))) as ContributionLevel
  return { date, count, level }
}

/** Consecutive UTC dates starting at `start`, one per count. */
export function run(start: string, counts: number[]): ContributionDay[] {
  const first = Date.parse(`${start}T00:00:00Z`)
  return counts.map((count, i) => day(new Date(first + i * DAY_MS).toISOString().slice(0, 10), count))
}

/** A fixed instant. Requires an explicit UTC ("Z") timestamp. */
export function at(iso: string): number {
  if (!iso.endsWith('Z')) throw new Error(`Test instant must be UTC: ${iso}`)
  const time = Date.parse(iso)
  if (Number.isNaN(time)) throw new Error(`Invalid test instant: ${iso}`)
  return time
}

/** A payload shaped like the contributions API response. */
export function contributionsPayload(days: ContributionDay[], lastYear = 0): unknown {
  return {
    total: { lastYear },
    contributions: days.map((d) => ({ ...d })),
  }
}

/** A public, original repository as the GitHub REST API returns it. */
export function repo(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  const name = typeof overrides.name === 'string' ? overrides.name : 'example-project'
  return {
    name,
    description: 'An example project.',
    language: 'TypeScript',
    html_url: `https://github.com/example-user/${name}`,
    pushed_at: '2026-10-01T12:00:00Z',
    private: false,
    fork: false,
    archived: false,
    ...overrides,
  }
}

/** A minimal fetch Response with a JSON body. */
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

import { test as base, expect, type Page } from '@playwright/test'
import { github } from '../src/data/github'

/**
 * Shared browser-test fixtures.
 * - Every request leaves the browser through one route. Requests to the local
 *   preview server pass through; the two GitHub data URLs are answered from
 *   deterministic, synthetic fixtures; anything else is aborted and fails the
 *   test afterwards.
 * - The clock is fixed, so dates, streaks and yearly totals never change.
 */

/** The fixed "now" for every test: Friday, November 20, 2026, 15:00 UTC. */
export const FIXED_NOW = new Date('2026-11-20T15:00:00Z')

const DAY_MS = 86_400_000
const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10)

/** Synthetic contribution days: `count` days ending on `end` (inclusive). */
export function contributionDays(end = FIXED_NOW, count = 371) {
  const last = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate())
  return Array.from({ length: count }, (_, i) => {
    const date = isoDay(last - (count - 1 - i) * DAY_MS)
    // A repeating, irregular pattern with some empty days.
    const n = (i * 7 + 3) % 11
    const c = n < 3 ? 0 : n - 2
    const level = c === 0 ? 0 : c < 3 ? 1 : c < 5 ? 2 : c < 7 ? 3 : 4
    return { date, count: c, level }
  })
}

/** A body shaped like the contributions API response. */
export function contributionsBody(days = contributionDays()) {
  const total = days.reduce((sum, day) => sum + day.count, 0)
  return { total: { lastYear: total }, contributions: days }
}

/** A body shaped like the GitHub REST repository list (synthetic repositories). */
export function reposBody() {
  const repo = (name: string, description: string, language: string, pushedAt: string) => ({
    name,
    description,
    language,
    html_url: `https://github.com/${github.username}/${name}`,
    pushed_at: pushedAt,
    private: false,
    fork: false,
    archived: false,
  })
  return [
    repo('example-dashboard', 'Synthetic test repository for a dashboard.', 'TypeScript', '2026-11-18T10:00:00Z'),
    repo('example-service', 'Synthetic test repository for a service.', 'Python', '2026-11-10T10:00:00Z'),
    repo('example-tools', 'Synthetic test repository for tooling.', 'Go', '2026-10-30T10:00:00Z'),
  ]
}

/** A public event body (a push) at the given time, as the events feed returns it. */
export function eventsBody(at: Date) {
  return [{ type: 'PushEvent', created_at: at.toISOString() }]
}

export type Source = 'contributions' | 'repos' | 'events'

/** One response to a GitHub data request. */
export interface MockResponse {
  status?: number
  body?: unknown
  /** The response is held until this promise settles (for loading states). */
  gate?: Promise<unknown>
  /** Fail at the network level instead of responding. */
  networkError?: boolean
}

export interface GitHubMock {
  /** Queues responses for a source; once the queue is empty, the default success is used. */
  respond: (source: Source, ...responses: MockResponse[]) => void
  /** How many requests reached a source. */
  requests: (source: Source) => number
}

const sourceOf = (url: string): Source | null =>
  url === github.contributionsUrl ? 'contributions' : url === github.reposUrl ? 'repos' : url === github.eventsUrl ? 'events' : null

type Fixtures = {
  githubMock: GitHubMock
  /** Use Playwright's fake timers (page.clock.install) instead of only fixing Date. */
  fakeTimers: boolean
}

export const test = base.extend<Fixtures>({
  fakeTimers: [false, { option: true }],

  githubMock: [
    async ({ page, baseURL, fakeTimers }, use) => {
      // Requests that tried to leave the test environment.
      const blockedRequests: string[] = []
      const queues: Record<Source, MockResponse[]> = { contributions: [], repos: [], events: [] }
      const counts: Record<Source, number> = { contributions: 0, repos: 0, events: 0 }
      const defaults: Record<Source, () => MockResponse> = {
        contributions: () => ({ body: contributionsBody() }),
        repos: () => ({ body: reposBody() }),
        events: () => ({ body: [] }),
      }

      if (fakeTimers) await page.clock.install({ time: FIXED_NOW })
      else await page.clock.setFixedTime(FIXED_NOW)

      await page.route('**/*', async (route) => {
        const url = route.request().url()
        if (baseURL && url.startsWith(baseURL)) return route.continue()
        const source = sourceOf(url)
        if (!source) {
          blockedRequests.push(url)
          return route.abort('blockedbyclient')
        }
        counts[source] += 1
        const queued = queues[source].shift()
        // A response with neither a status nor a body (for example, only a gate)
        // gets the default success body.
        const response =
          queued && (queued.status !== undefined || queued.body !== undefined || queued.networkError)
            ? queued
            : { ...defaults[source](), ...queued }
        if (response.gate) await response.gate.catch(() => {})
        if (response.networkError) return route.abort('failed')
        return route.fulfill({
          status: response.status ?? 200,
          contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify(response.body ?? { message: 'error' }),
        })
      })

      await use({
        respond: (source, ...responses) => queues[source].push(...responses),
        requests: (source) => counts[source],
      })

      expect(blockedRequests, 'unexpected external requests').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

/** A promise to hold a response open, and the function that releases it. */
export function hold() {
  let release!: () => void
  const gate = new Promise<void>((resolve) => (release = resolve))
  return { gate, release }
}

/** Opens the page and waits for the app to render. */
export async function openHome(page: Page, path = '/') {
  await page.goto(path)
  await expect(page.getByRole('banner')).toBeVisible()
}

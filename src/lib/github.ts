import { github } from '../data/github'

/* ---------------------------------------------------------------------------
   Types
--------------------------------------------------------------------------- */

export type ContributionLevel = 0 | 1 | 2 | 3 | 4

export interface ContributionDay {
  /** YYYY-MM-DD */
  date: string
  count: number
  level: ContributionLevel
}

export interface ContributionData {
  /** Total for the last year, as reported by GitHub. */
  total: number
  days: ContributionDay[]
}

export interface Repo {
  name: string
  description: string
  language: string | null
  url: string
  /** ISO timestamp of the latest push. */
  pushedAt: string
}

/* ---------------------------------------------------------------------------
   Fetching
   One request per URL until a refresh is asked for: results are shared
   between components and React StrictMode's double effects. The cached
   promise includes validation, so a request that fails for any reason
   (network, HTTP status, invalid JSON or unexpected data) is forgotten and
   the next attempt starts fresh. A failure only removes its own entry, never
   a newer request that has replaced it.
--------------------------------------------------------------------------- */

const TIMEOUT_MS = 10_000
const requests = new Map<string, Promise<unknown>>()

function getParsed<T>(
  url: string,
  accept: string,
  parse: (json: unknown) => T,
  fresh = false,
  // 'no-cache' revalidates with the browser cache only (Cache-Control: max-age=0). 'no-store' also
  // sends Cache-Control: no-cache, which is what asks a shared cache or CDN to refetch from the source.
  freshCache: RequestCache = 'no-cache',
): Promise<T> {
  const cached = fresh ? undefined : (requests.get(url) as Promise<T> | undefined)
  if (cached) return cached

  const request = fetch(url, {
    headers: { Accept: accept },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    // A refresh revalidates instead of reusing the browser's cached copy.
    cache: fresh ? freshCache : 'default',
  })
    .then((response) => {
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
      return response.json() as Promise<unknown>
    })
    .then(parse)
  request.catch(() => {
    if (requests.get(url) === request) requests.delete(url)
  })
  requests.set(url, request)
  return request
}

/* ---------------------------------------------------------------------------
   Validation: never trust the shape of remote data.
--------------------------------------------------------------------------- */

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

export function parseContributions(json: unknown): ContributionData {
  if (!isRecord(json) || !isRecord(json.total) || !Array.isArray(json.contributions)) {
    throw new Error('Unexpected contribution data')
  }
  const total = json.total.lastYear
  if (typeof total !== 'number') throw new Error('Unexpected contribution total')

  const days = json.contributions.map((item): ContributionDay => {
    if (
      !isRecord(item) ||
      typeof item.date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.date) ||
      typeof item.count !== 'number' ||
      !Number.isInteger(item.count) ||
      item.count < 0 ||
      typeof item.level !== 'number' ||
      ![0, 1, 2, 3, 4].includes(item.level)
    ) {
      throw new Error('Unexpected contribution day')
    }
    return { date: item.date, count: item.count, level: item.level as ContributionLevel }
  })
  if (days.length === 0) throw new Error('No contribution days')
  // Chronological order (a new array, so the input is never changed).
  days.sort((a, b) => a.date.localeCompare(b.date))
  return { total, days }
}

export function parseRepos(json: unknown): Repo[] {
  if (!Array.isArray(json)) throw new Error('Unexpected repository data')
  return json.flatMap((item): Repo[] => {
    if (!isRecord(item) || typeof item.name !== 'string' || typeof item.html_url !== 'string') return []
    // Only public, original, active work with a real description.
    if (item.private !== false || item.fork !== false || item.archived !== false) return []
    if (typeof item.description !== 'string' || item.description.trim() === '') return []
    if (item.name.toLowerCase() === github.username.toLowerCase()) return [] // profile README repo
    if (!item.html_url.startsWith('https://github.com/')) return []
    return [
      {
        name: item.name,
        description: item.description.trim(),
        language: typeof item.language === 'string' ? item.language : null,
        url: item.html_url,
        pushedAt: typeof item.pushed_at === 'string' ? item.pushed_at : '',
      },
    ]
  })
}

/** Priority repositories first, then the most recently pushed. */
export function pickFeatured(repos: Repo[]): Repo[] {
  const priority = github.priorityRepos.map((name) => name.toLowerCase())
  const rank = (repo: Repo) => {
    const index = priority.indexOf(repo.name.toLowerCase())
    return index === -1 ? priority.length : index
  }
  return [...repos]
    .sort((a, b) => rank(a) - rank(b) || b.pushedAt.localeCompare(a.pushedAt))
    .slice(0, github.maxRepos)
}

/* ---------------------------------------------------------------------------
   Public loaders (stable references, safe to pass to hooks)
--------------------------------------------------------------------------- */

/* ---------------------------------------------------------------------------
   Contribution freshness
   The calendar comes from a community scraper that keeps each result in a CDN
   cache for about an hour (measured here: up to 84 minutes). A browser's
   "max-age=0" revalidation is ignored by that cache, so refreshing the page
   or the old 30-minute reload only re-read the same stale copy. The provider
   documents one way past its cache, a "Cache-Control: no-cache" request, and
   asks that it is not used by default. So it is used only on evidence: when
   GitHub's own public events show activity newer than the last snapshot this
   browser knows to be fresh, and for a visitor's explicit retry.
--------------------------------------------------------------------------- */

const FRESH_AT_KEY = 'github-contributions-fresh-at'
/** Activity older than this is certainly inside the provider's cached snapshot. */
export const ACTIVITY_WINDOW_MS = 3 * 60 * 60_000
/** Public events that count as contributions on the profile calendar. */
const COUNTED_EVENTS = ['PushEvent', 'PullRequestEvent', 'IssuesEvent', 'PullRequestReviewEvent']

function readFreshAt(): number {
  try {
    const value = Number(globalThis.localStorage.getItem(FRESH_AT_KEY))
    return Number.isFinite(value) && value > 0 ? value : 0
  } catch {
    return 0
  }
}
let lastFreshAt = readFreshAt()

function markFresh(at: number) {
  lastFreshAt = at
  try {
    globalThis.localStorage.setItem(FRESH_AT_KEY, String(at))
  } catch {
    /* storage unavailable: keep it in memory only */
  }
}

/** Time (ms) of the newest contribution-type public event, or null. */
export function parseLatestActivity(json: unknown): number | null {
  if (!Array.isArray(json)) throw new Error('Unexpected event data')
  let latest: number | null = null
  for (const item of json) {
    if (!isRecord(item) || typeof item.type !== 'string' || !COUNTED_EVENTS.includes(item.type)) continue
    const at = typeof item.created_at === 'string' ? Date.parse(item.created_at) : NaN
    if (Number.isFinite(at) && (latest === null || at > latest)) latest = at
  }
  return latest
}

/** True when activity happened after the last known-fresh snapshot and recently enough to matter. */
export function snapshotMayBeStale(latestActivity: number | null, freshAt: number, now: number): boolean {
  return latestActivity !== null && latestActivity > freshAt && now - latestActivity < ACTIVITY_WINDOW_MS
}

export function loadContributions(fresh = false): Promise<ContributionData> {
  const startedAt = Date.now()
  const request = getParsed(github.contributionsUrl, 'application/json', parseContributions, fresh, 'no-store')
  if (fresh) request.then(() => markFresh(startedAt), () => undefined)
  return request
}

/** Cheap check (GitHub's cached, unauthenticated events feed) for whether to bypass the provider's cache. */
export const contributionsProbe = {
  everyMs: github.freshnessCheckSeconds * 1000,
  async check(): Promise<boolean> {
    const response = await fetch(github.eventsUrl, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: 'no-cache',
    })
    if (!response.ok) return false
    return snapshotMayBeStale(parseLatestActivity(await response.json()), lastFreshAt, Date.now())
  },
}

const parseFeatured = (json: unknown) => pickFeatured(parseRepos(json))

export function loadFeaturedRepos(fresh = false): Promise<Repo[]> {
  return getParsed(github.reposUrl, 'application/vnd.github+json', parseFeatured, fresh)
}

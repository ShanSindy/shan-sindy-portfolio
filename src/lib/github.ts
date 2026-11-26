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

function getParsed<T>(url: string, accept: string, parse: (json: unknown) => T, fresh = false): Promise<T> {
  const cached = fresh ? undefined : (requests.get(url) as Promise<T> | undefined)
  if (cached) return cached

  const request = fetch(url, {
    headers: { Accept: accept },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    // A refresh revalidates instead of reusing the browser's cached copy.
    cache: fresh ? 'no-cache' : 'default',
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

export function loadContributions(fresh = false): Promise<ContributionData> {
  return getParsed(github.contributionsUrl, 'application/json', parseContributions, fresh)
}

const parseFeatured = (json: unknown) => pickFeatured(parseRepos(json))

export function loadFeaturedRepos(fresh = false): Promise<Repo[]> {
  return getParsed(github.reposUrl, 'application/vnd.github+json', parseFeatured, fresh)
}

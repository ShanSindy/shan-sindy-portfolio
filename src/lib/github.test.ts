import { describe, expect, it, vi } from 'vitest'
import { github } from '../data/github'
import { contributionsPayload, jsonResponse, repo, run } from '../test/fixtures'
import { parseContributions, parseLatestActivity, parseRepos, pickFeatured, snapshotMayBeStale, type Repo } from './github'

/**
 * The loaders keep a module-level request cache, so every loader test imports
 * a fresh copy of the module.
 */
async function freshModule() {
  vi.resetModules()
  return import('./github')
}

/** Replaces the default "no network" fetch for one test. */
function mockFetch(respond: () => Promise<Response>) {
  const fetchMock = vi.fn<typeof fetch>(() => respond())
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const validPayload = () => contributionsPayload(run('2026-11-20', [0, 2, 1]), 3)

describe('test environment', () => {
  it('fails any fetch that a test has not stubbed', () => {
    expect(() => fetch('https://example.com/')).toThrow('Unexpected network request in unit test')
    expect(fetch).toHaveBeenCalledTimes(1)
    // This attempt is intentional; clear it so the after-test check passes.
    vi.mocked(fetch).mockClear()
  })
})

/* ---------------------------------------------------------------------------
   parseContributions
--------------------------------------------------------------------------- */

describe('parseContributions', () => {
  it('returns the total and the days', () => {
    expect(parseContributions(validPayload())).toEqual({
      total: 3,
      days: [
        { date: '2026-11-20', count: 0, level: 0 },
        { date: '2026-11-21', count: 2, level: 2 },
        { date: '2026-11-22', count: 1, level: 1 },
      ],
    })
  })

  it('keeps only the known fields', () => {
    const result = parseContributions({
      total: { lastYear: 1, 2026: 1 },
      contributions: [{ date: '2026-11-20', count: 1, level: 1, extra: 'ignored' }],
      extra: true,
    })

    expect(result).toEqual({ total: 1, days: [{ date: '2026-11-20', count: 1, level: 1 }] })
  })

  it.each([
    ['null', null],
    ['a string', 'not an object'],
    ['an array', []],
    ['an empty object', {}],
    ['a numeric total', { total: 5, contributions: [] }],
    ['missing contributions', { total: { lastYear: 5 } }],
    ['contributions that are not an array', { total: { lastYear: 5 }, contributions: {} }],
  ])('rejects %s as unexpected data', (_label, json) => {
    expect(() => parseContributions(json)).toThrow('Unexpected contribution data')
  })

  it.each([
    ['a missing total', { total: {}, contributions: [] }],
    ['a string total', { total: { lastYear: '5' }, contributions: [] }],
  ])('rejects %s', (_label, json) => {
    expect(() => parseContributions(json)).toThrow('Unexpected contribution total')
  })

  it.each([
    ['null', null],
    ['a numeric date', { date: 20261120, count: 1, level: 1 }],
    ['a date that only looks right as text', { date: ['2026-11-20'], count: 1, level: 1 }],
    ['a date in another format', { date: '2026-11-1', count: 1, level: 1 }],
    ['a date with a time', { date: '2026-11-20T00:00:00Z', count: 1, level: 1 }],
    ['a string count', { date: '2026-11-20', count: '1', level: 1 }],
    ['a missing count', { date: '2026-11-20', level: 1 }],
    ['a missing level', { date: '2026-11-20', count: 1 }],
    ['level 5', { date: '2026-11-20', count: 1, level: 5 }],
    ['level -1', { date: '2026-11-20', count: 1, level: -1 }],
    ['a fractional level', { date: '2026-11-20', count: 1, level: 1.5 }],
    ['a string level', { date: '2026-11-20', count: 1, level: '1' }],
  ])('rejects a day with %s', (_label, item) => {
    expect(() => parseContributions({ total: { lastYear: 1 }, contributions: [item] })).toThrow(
      'Unexpected contribution day',
    )
  })

  it('rejects a payload with no days', () => {
    expect(() => parseContributions({ total: { lastYear: 0 }, contributions: [] })).toThrow('No contribution days')
  })

  it('ENG-10a: rejects a negative contribution count', () => {
    const json = { total: { lastYear: 0 }, contributions: [{ date: '2026-11-20', count: -1, level: 0 }] }
    expect(() => parseContributions(json)).toThrow('Unexpected contribution day')
  })

  it('ENG-10b: rejects a fractional contribution count', () => {
    const json = { total: { lastYear: 1 }, contributions: [{ date: '2026-11-20', count: 1.5, level: 1 }] }
    expect(() => parseContributions(json)).toThrow('Unexpected contribution day')
  })

  it.each([
    ['NaN', Number.NaN],
    ['Infinity', Number.POSITIVE_INFINITY],
  ])('rejects a count of %s', (_label, count) => {
    const json = { total: { lastYear: 1 }, contributions: [{ date: '2026-11-20', count, level: 1 }] }
    expect(() => parseContributions(json)).toThrow('Unexpected contribution day')
  })

  it('accepts a count of zero', () => {
    const json = { total: { lastYear: 0 }, contributions: [{ date: '2026-11-20', count: 0, level: 0 }] }
    expect(parseContributions(json).days[0].count).toBe(0)
  })

  it('ENG-10c: returns days in date order (or rejects unsorted days)', () => {
    const json = {
      total: { lastYear: 2 },
      contributions: [
        { date: '2026-11-21', count: 1, level: 1 },
        { date: '2026-11-20', count: 1, level: 1 },
      ],
    }
    const dates = parseContributions(json).days.map((d) => d.date)
    expect(dates).toEqual(['2026-11-20', '2026-11-21'])
  })

  it('does not reorder or change the input when sorting', () => {
    const contributions = [
      { date: '2026-11-22', count: 3, level: 3 },
      { date: '2026-11-20', count: 1, level: 1 },
      { date: '2026-11-21', count: 2, level: 2 },
    ]
    const before = structuredClone(contributions)

    const { days } = parseContributions({ total: { lastYear: 6 }, contributions })

    expect(days.map((d) => d.count)).toEqual([1, 2, 3])
    expect(contributions).toEqual(before)
  })
})

/* ---------------------------------------------------------------------------
   parseRepos
--------------------------------------------------------------------------- */

describe('parseRepos', () => {
  it('maps a public, original repository', () => {
    expect(parseRepos([repo({ name: 'alpha', description: '  Trimmed.  ', extra: 1 })])).toEqual([
      {
        name: 'alpha',
        description: 'Trimmed.',
        language: 'TypeScript',
        url: 'https://github.com/example-user/alpha',
        pushedAt: '2026-10-01T12:00:00Z',
      },
    ])
  })

  it('uses null for a missing language and an empty string for a missing push date', () => {
    const [result] = parseRepos([repo({ language: null, pushed_at: undefined })])

    expect(result.language).toBeNull()
    expect(result.pushedAt).toBe('')
  })

  it('rejects data that is not an array', () => {
    expect(() => parseRepos({ message: 'Not Found' })).toThrow('Unexpected repository data')
    expect(() => parseRepos(null)).toThrow('Unexpected repository data')
  })

  it.each([
    ['null', null],
    ['a missing name', repo({ name: undefined })],
    ['a missing URL', repo({ html_url: undefined })],
    ['a private repository', repo({ private: true })],
    ['an unknown visibility', repo({ private: undefined })],
    ['a fork', repo({ fork: true })],
    ['an unknown fork flag', repo({ fork: undefined })],
    ['an archived repository', repo({ archived: true })],
    ['an unknown archived flag', repo({ archived: undefined })],
    ['no description', repo({ description: null })],
    ['an empty description', repo({ description: '' })],
    ['a blank description', repo({ description: '   ' })],
    ['the profile README repository', repo({ name: github.username.toLowerCase() })],
    ['a URL outside GitHub', repo({ html_url: 'https://example.com/example-user/alpha' })],
    ['a plain HTTP URL', repo({ html_url: 'http://github.com/example-user/alpha' })],
    ['a look-alike host', repo({ html_url: 'https://github.com.example.com/alpha' })],
  ])('leaves out %s', (_label, item) => {
    expect(parseRepos([item, repo({ name: 'kept' })]).map((r) => r.name)).toEqual(['kept'])
  })
})

/* ---------------------------------------------------------------------------
   pickFeatured
--------------------------------------------------------------------------- */

const card = (name: string, pushedAt: string): Repo => ({
  name,
  description: 'Example.',
  language: null,
  url: `https://github.com/example-user/${name}`,
  pushedAt,
})

describe('pickFeatured', () => {
  it('puts priority repositories first, then the most recently pushed', () => {
    const priority = github.priorityRepos[0]
    const repos = [
      card('older', '2026-01-01T00:00:00Z'),
      card('newest', '2026-11-01T00:00:00Z'),
      card(priority.toUpperCase(), '2025-01-01T00:00:00Z'),
      card('middle', '2026-06-01T00:00:00Z'),
    ]

    expect(pickFeatured(repos).map((r) => r.name)).toEqual([priority.toUpperCase(), 'newest', 'middle'])
  })

  it(`returns at most ${github.maxRepos} repositories`, () => {
    const repos = Array.from({ length: 6 }, (_, i) => card(`repo-${i}`, `2026-0${i + 1}-01T00:00:00Z`))

    expect(pickFeatured(repos)).toHaveLength(github.maxRepos)
  })

  it('does not reorder the input array', () => {
    const repos = [card('a', '2026-01-01T00:00:00Z'), card('b', '2026-02-01T00:00:00Z')]
    pickFeatured(repos)

    expect(repos.map((r) => r.name)).toEqual(['a', 'b'])
  })

  it('returns an empty list for no repositories', () => {
    expect(pickFeatured([])).toEqual([])
  })
})

/* ---------------------------------------------------------------------------
   loadContributions (fetch is mocked; no network is used)
--------------------------------------------------------------------------- */

describe('loadContributions', () => {
  it('requests the contributions URL and returns parsed data', async () => {
    const fetchMock = mockFetch(async () => jsonResponse(validPayload()))
    const { loadContributions } = await freshModule()

    const result = await loadContributions()

    expect(result.total).toBe(3)
    expect(result.days).toHaveLength(3)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(github.contributionsUrl, {
      headers: { Accept: 'application/json' },
      signal: expect.any(AbortSignal),
      cache: 'default',
    })
  })

  it('sets a 10 second timeout', async () => {
    mockFetch(async () => jsonResponse(validPayload()))
    const timeout = vi.spyOn(AbortSignal, 'timeout')
    const { loadContributions } = await freshModule()

    await loadContributions()

    expect(timeout).toHaveBeenCalledWith(10_000)
  })

  it('shares one request between callers', async () => {
    const fetchMock = mockFetch(async () => jsonResponse(validPayload()))
    const { loadContributions } = await freshModule()

    const [first, second] = await Promise.all([loadContributions(), loadContributions()])
    const third = await loadContributions()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(second).toEqual(first)
    expect(third).toEqual(first)
  })

  it('makes a new request that bypasses the provider cache when fresh data is asked for', async () => {
    const fetchMock = mockFetch(async () => jsonResponse(validPayload()))
    const { loadContributions } = await freshModule()

    await loadContributions()
    await loadContributions(true)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ cache: 'no-store' })
  })

  it('rejects on an HTTP error and tries again on the next call', async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ error: 'unavailable' }, 503))
    const { loadContributions } = await freshModule()

    await expect(loadContributions()).rejects.toThrow('Request failed with status 503')

    fetchMock.mockImplementation(async () => jsonResponse(validPayload()))
    await expect(loadContributions()).resolves.toMatchObject({ total: 3 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('rejects when the request is rate limited (429)', async () => {
    mockFetch(async () => jsonResponse({ error: 'Too many requests' }, 429))
    const { loadContributions } = await freshModule()

    await expect(loadContributions()).rejects.toThrow('Request failed with status 429')
  })

  it('rejects when the network request fails, and tries again on the next call', async () => {
    const fetchMock = mockFetch(async () => {
      throw new TypeError('Failed to fetch')
    })
    const { loadContributions } = await freshModule()

    await expect(loadContributions()).rejects.toThrow('Failed to fetch')

    fetchMock.mockImplementation(async () => jsonResponse(validPayload()))
    await expect(loadContributions()).resolves.toMatchObject({ total: 3 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('rejects a response that is not valid JSON', async () => {
    mockFetch(async () => new Response('<html>Service unavailable</html>', { status: 200 }))
    const { loadContributions } = await freshModule()

    await expect(loadContributions()).rejects.toThrow(SyntaxError)
  })

  it('rejects valid JSON with an unexpected shape', async () => {
    mockFetch(async () => jsonResponse({ unexpected: true }))
    const { loadContributions } = await freshModule()

    await expect(loadContributions()).rejects.toThrow('Unexpected contribution data')
  })

  it('OBS-1: requests again after a response with an unexpected shape', async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ unexpected: true }))
    const { loadContributions } = await freshModule()

    await expect(loadContributions()).rejects.toThrow('Unexpected contribution data')
    fetchMock.mockImplementation(async () => jsonResponse(validPayload()))
    await expect(loadContributions()).resolves.toMatchObject({ total: 3 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('requests again after a response that is not valid JSON', async () => {
    const fetchMock = mockFetch(async () => new Response('not json', { status: 200 }))
    const { loadContributions } = await freshModule()

    await expect(loadContributions()).rejects.toThrow(SyntaxError)
    fetchMock.mockImplementation(async () => jsonResponse(validPayload()))
    await expect(loadContributions()).resolves.toMatchObject({ total: 3 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('caches the parsed result, so a later call returns the same object', async () => {
    mockFetch(async () => jsonResponse(validPayload()))
    const { loadContributions } = await freshModule()

    const first = await loadContributions()

    expect(await loadContributions()).toBe(first)
  })

  it('keeps the newer request when an older one succeeds late', async () => {
    let finishFirst: (response: Response) => void = () => {}
    const fetchMock = mockFetch(() => {
      if (fetchMock.mock.calls.length === 1) {
        return new Promise<Response>((resolve) => {
          finishFirst = resolve
        })
      }
      return Promise.resolve(jsonResponse(contributionsPayload(run('2026-11-20', [5]), 5)))
    })
    const { loadContributions } = await freshModule()

    const older = loadContributions()
    const newer = await loadContributions(true)
    finishFirst(jsonResponse(validPayload()))
    await older

    expect(await loadContributions()).toBe(newer)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('OBS-2: a failing older request does not evict a newer cached one', async () => {
    let failFirst: (reason: Error) => void = () => {}
    const fetchMock = mockFetch(() => {
      if (fetchMock.mock.calls.length === 1) {
        return new Promise<Response>((_resolve, reject) => {
          failFirst = reject
        })
      }
      return Promise.resolve(jsonResponse(validPayload()))
    })
    const { loadContributions } = await freshModule()

    const older = loadContributions()
    const newer = await loadContributions(true)
    failFirst(new TypeError('Failed to fetch'))
    await expect(older).rejects.toThrow('Failed to fetch')

    expect(await loadContributions()).toBe(newer)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})

/* ---------------------------------------------------------------------------
   loadFeaturedRepos (fetch is mocked; no network is used)
--------------------------------------------------------------------------- */

describe('loadFeaturedRepos', () => {
  it('requests the repositories URL with the GitHub media type', async () => {
    const fetchMock = mockFetch(async () => jsonResponse([repo()]))
    const { loadFeaturedRepos } = await freshModule()

    await loadFeaturedRepos()

    expect(fetchMock).toHaveBeenCalledWith(github.reposUrl, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: expect.any(AbortSignal),
      cache: 'default',
    })
  })

  it('filters, orders and limits the repositories', async () => {
    mockFetch(async () =>
      jsonResponse([
        repo({ name: 'fork', fork: true, pushed_at: '2026-11-20T00:00:00Z' }),
        repo({ name: 'old', pushed_at: '2026-01-01T00:00:00Z' }),
        repo({ name: 'recent', pushed_at: '2026-11-01T00:00:00Z' }),
        repo({ name: 'mid', pushed_at: '2026-06-01T00:00:00Z' }),
        repo({ name: 'oldest', pushed_at: '2025-01-01T00:00:00Z' }),
        repo({ name: 'undocumented', description: '', pushed_at: '2026-11-25T00:00:00Z' }),
      ]),
    )
    const { loadFeaturedRepos } = await freshModule()

    const names = (await loadFeaturedRepos()).map((r) => r.name)

    expect(names).toEqual(['recent', 'mid', 'old'])
  })

  it('shares one request between callers', async () => {
    const fetchMock = mockFetch(async () => jsonResponse([repo()]))
    const { loadFeaturedRepos } = await freshModule()

    const [first, second] = await Promise.all([loadFeaturedRepos(), loadFeaturedRepos()])

    expect(second).toBe(first)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('tries again after a rate limit, revalidating when fresh data is asked for', async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ message: 'API rate limit exceeded' }, 403))
    const { loadFeaturedRepos } = await freshModule()

    await expect(loadFeaturedRepos()).rejects.toThrow('Request failed with status 403')
    fetchMock.mockImplementation(async () => jsonResponse([repo({ name: 'alpha' })]))

    expect((await loadFeaturedRepos(true)).map((r) => r.name)).toEqual(['alpha'])
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ cache: 'no-cache' })
  })

  it('requests again after a response with an unexpected shape', async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ message: 'Not Found' }))
    const { loadFeaturedRepos } = await freshModule()

    await expect(loadFeaturedRepos()).rejects.toThrow('Unexpected repository data')
    fetchMock.mockImplementation(async () => jsonResponse([repo({ name: 'alpha' })]))
    await expect(loadFeaturedRepos()).resolves.toHaveLength(1)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it.each([403, 429])('rejects when GitHub rate limits the request (%i)', async (status) => {
    mockFetch(async () => jsonResponse({ message: 'API rate limit exceeded' }, status))
    const { loadFeaturedRepos } = await freshModule()

    await expect(loadFeaturedRepos()).rejects.toThrow(`Request failed with status ${status}`)
  })

  it('rejects when the network request fails', async () => {
    mockFetch(async () => {
      throw new TypeError('Failed to fetch')
    })
    const { loadFeaturedRepos } = await freshModule()

    await expect(loadFeaturedRepos()).rejects.toThrow('Failed to fetch')
  })

  it('rejects a response that is not valid JSON', async () => {
    mockFetch(async () => new Response('<html>Service unavailable</html>', { status: 200 }))
    const { loadFeaturedRepos } = await freshModule()

    await expect(loadFeaturedRepos()).rejects.toThrow(SyntaxError)
  })

  it('rejects an error object returned in place of the list', async () => {
    mockFetch(async () => jsonResponse({ message: 'Not Found' }))
    const { loadFeaturedRepos } = await freshModule()

    await expect(loadFeaturedRepos()).rejects.toThrow('Unexpected repository data')
  })
})

describe('contribution freshness', () => {
  const NOW = Date.parse('2026-12-12T09:00:00Z')
  const minutesAgo = (m: number) => NOW - m * 60_000
  const event = (type: string, at: number) => ({ type, created_at: new Date(at).toISOString() })

  it('reads the newest event that counts as a contribution', () => {
    const json = [event('WatchEvent', minutesAgo(1)), event('PushEvent', minutesAgo(10)), event('IssuesEvent', minutesAgo(30))]
    expect(parseLatestActivity(json)).toBe(minutesAgo(10))
    expect(parseLatestActivity([event('WatchEvent', minutesAgo(1)), { type: 5 }, null])).toBeNull()
    expect(() => parseLatestActivity({})).toThrow('Unexpected event data')
  })

  it('treats the snapshot as stale only for recent activity newer than the last fresh load', () => {
    expect(snapshotMayBeStale(minutesAgo(5), 0, NOW)).toBe(true)
    // The last fresh load already saw it.
    expect(snapshotMayBeStale(minutesAgo(5), minutesAgo(2), NOW)).toBe(false)
    // Activity from the past day is certainly inside the cached snapshot.
    expect(snapshotMayBeStale(minutesAgo(24 * 60), 0, NOW)).toBe(false)
    expect(snapshotMayBeStale(null, 0, NOW)).toBe(false)
  })

  it('asks the provider’s cache to refetch only on a fresh load, and remembers when', async () => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    })
    const { loadContributions } = await freshModule()
    const fetchMock = mockFetch(() => Promise.resolve(jsonResponse(validPayload())))
    await loadContributions()
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ cache: 'default' })
    await loadContributions(true)
    // 'no-store' makes the browser send Cache-Control: no-cache, the provider's documented bypass.
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ cache: 'no-store' })
    expect(Number(store.get('github-contributions-fresh-at'))).toBeGreaterThan(0)
  })

  it('the probe reports stale after new activity and fresh once reloaded', async () => {
    const { contributionsProbe, loadContributions } = await freshModule()
    const activity = Date.now() - 60_000
    const fetchMock = vi.fn<typeof fetch>((input) =>
      Promise.resolve(
        jsonResponse(input === github.eventsUrl ? [event('PushEvent', activity)] : validPayload()),
      ),
    )
    vi.stubGlobal('fetch', fetchMock)
    expect(await contributionsProbe.check()).toBe(true)
    await loadContributions(true)
    expect(await contributionsProbe.check()).toBe(false)
  })

  it('the probe never asks for a reload when the events feed fails', async () => {
    const { contributionsProbe } = await freshModule()
    mockFetch(() => Promise.resolve(jsonResponse({ message: 'rate limited' }, 403)))
    expect(await contributionsProbe.check()).toBe(false)
  })
})

import { describe, expect, it, vi } from 'vitest'
import { github } from '../data/github'
import { contributionsPayload, jsonResponse, repo, run } from '../test/fixtures'
import { parseContributions, parseRepos, pickFeatured, type Repo } from './github'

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

  // Pending (ENG-10): the parser does not yet check counts or date order. These
  // describe the desired future behaviour and are skipped until it is fixed.
  it.skip('PENDING ENG-10a: should reject a negative contribution count', () => {
    const json = { total: { lastYear: 0 }, contributions: [{ date: '2026-11-20', count: -1, level: 0 }] }
    expect(() => parseContributions(json)).toThrow('Unexpected contribution day')
  })

  it.skip('PENDING ENG-10b: should reject a fractional contribution count', () => {
    const json = { total: { lastYear: 1 }, contributions: [{ date: '2026-11-20', count: 1.5, level: 1 }] }
    expect(() => parseContributions(json)).toThrow('Unexpected contribution day')
  })

  it.skip('PENDING ENG-10c: should return days in date order (or reject unsorted days)', () => {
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

  it('makes a new request that revalidates when fresh data is asked for', async () => {
    const fetchMock = mockFetch(async () => jsonResponse(validPayload()))
    const { loadContributions } = await freshModule()

    await loadContributions()
    await loadContributions(true)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ cache: 'no-cache' })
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

  // Pending observations: current behaviour differs from what is desired.
  it.skip('PENDING OBS-1: should request again after a response with an unexpected shape', async () => {
    const fetchMock = mockFetch(async () => jsonResponse({ unexpected: true }))
    const { loadContributions } = await freshModule()

    await expect(loadContributions()).rejects.toThrow('Unexpected contribution data')
    fetchMock.mockImplementation(async () => jsonResponse(validPayload()))
    await expect(loadContributions()).resolves.toMatchObject({ total: 3 })
  })

  it.skip('PENDING OBS-2: a failing older request should not evict a newer cached one', async () => {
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
    await loadContributions(true)
    failFirst(new TypeError('Failed to fetch'))
    await expect(older).rejects.toThrow('Failed to fetch')

    await loadContributions()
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

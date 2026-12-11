import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { github } from '../../data/github'
import { deferred, installIntersectionObserver, settle } from '../../test/dom'
import { at, contributionsPayload, jsonResponse, repo, run } from '../../test/fixtures'

/**
 * The real loaders run (request cache, HTTP checks and validation); only
 * fetch is replaced. The loaders keep a module-level cache, so each test gets
 * a fresh copy of the GitHub module behind stable wrapper functions.
 */
type GitHubModule = typeof import('../../lib/github')
let lib: GitHubModule
vi.mock('../../lib/github', async (importOriginal) => {
  const actual = await importOriginal<GitHubModule>()
  return {
    ...actual,
    loadContributions: (fresh?: boolean) => lib.loadContributions(fresh),
    loadFeaturedRepos: (fresh?: boolean) => lib.loadFeaturedRepos(fresh),
  }
})

// The stats and repository cards are off by default; tests choose.
const shown = vi.hoisted(() => ({ stats: true, repos: true }))
vi.mock('../../data/github', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../data/github')>()
  return {
    github: {
      ...actual.github,
      get showStats() {
        return shown.stats
      },
      get showRepos() {
        return shown.repos
      },
    },
  }
})

// Lets a test make the calendar fail to render.
const calendar = vi.hoisted(() => ({ broken: false }))
vi.mock('../github/ContributionCalendar', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../github/ContributionCalendar')>()
  return {
    ContributionCalendar: (props: Parameters<typeof actual.ContributionCalendar>[0]) => {
      if (calendar.broken) throw new Error('calendar failed to render')
      return actual.ContributionCalendar(props)
    },
  }
})

const { GitHubActivity } = await import('./GitHubActivity')

type Respond = () => Promise<Response>
let responders: Record<'contributions' | 'repos', Respond[]>
let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

/** Queues the responses for each URL, in order. */
function respond(kind: 'contributions' | 'repos', ...responses: Respond[]) {
  responders[kind].push(...responses)
}
const ok = (body: unknown) => () => Promise.resolve(jsonResponse(body))
const status = (code: number) => () => Promise.resolve(jsonResponse({ message: 'error' }, code))
const requests = (kind: 'contributions' | 'repos') =>
  fetchMock.mock.calls.filter(([url]) => url === (kind === 'contributions' ? github.contributionsUrl : github.reposUrl))
    .length

const contributionsBody = contributionsPayload(run('2026-10-01', [1, 0, 2]), 3)
const reposBody = [repo({ name: 'alpha-app', description: 'First example project.' })]
const contributions = ok(contributionsBody)
const repos = ok(reposBody)

beforeEach(async () => {
  calendar.broken = false
  shown.stats = true
  shown.repos = true
  vi.resetModules()
  lib = await vi.importActual<GitHubModule>('../../lib/github')

  responders = { contributions: [], repos: [] }
  fetchMock = vi.fn<typeof fetch>((input) => {
    const kind = input === github.contributionsUrl ? 'contributions' : input === github.reposUrl ? 'repos' : null
    const next = kind && responders[kind].shift()
    if (!next) throw new Error(`Unexpected request: ${String(input)}`)
    return next()
  })
  vi.stubGlobal('fetch', fetchMock)

  installIntersectionObserver()
  // Load straight away, as if the browser were already idle.
  vi.stubGlobal('requestIdleCallback', (callback: IdleRequestCallback) => {
    callback({ didTimeout: false, timeRemaining: () => 50 })
    return 1
  })
  vi.stubGlobal('cancelIdleCallback', () => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

const statusText = () => screen.getByRole('status').textContent

describe('GitHubActivity', () => {
  it('announces loading, then shows the calendar and repositories', async () => {
    const contributionsRequest = deferred<Response>()
    const reposRequest = deferred<Response>()
    respond('contributions', () => contributionsRequest.promise)
    respond('repos', () => reposRequest.promise)

    render(<GitHubActivity />)
    expect(statusText()).toBe('Loading GitHub contribution activity. Loading featured repositories.')
    expect(requests('contributions')).toBe(1)
    expect(requests('repos')).toBe(1)

    const region = screen.getByRole('status')
    await settle(() => contributionsRequest.resolve(jsonResponse(contributionsBody)))
    expect(await screen.findByRole('img', { name: '3 contributions in the last year' })).toBeInTheDocument()
    expect(statusText()).toBe('GitHub contribution activity loaded. Loading featured repositories.')

    await settle(() => reposRequest.resolve(jsonResponse(reposBody)))
    expect(await screen.findByText('alpha-app')).toBeInTheDocument()
    expect(statusText()).toBe('GitHub contribution activity loaded. Featured repositories loaded.')
    // One live region throughout, so screen readers hear each change once.
    expect(screen.getAllByRole('status')).toEqual([region])
  })

  it('shows a fallback for malformed contribution data while the repositories still load', async () => {
    respond('contributions', ok({ total: 'many', contributions: null }))
    respond('repos', repos)
    render(<GitHubActivity />)

    expect(await screen.findByText('Contribution activity is unavailable right now.')).toBeInTheDocument()
    expect(await screen.findByText('alpha-app')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /see activity on github/i })).toHaveAttribute('href', github.profileUrl)
    expect(statusText()).toBe('GitHub contribution activity is unavailable. Featured repositories loaded.')
  })

  it('retries only the repositories after they fail', async () => {
    respond('contributions', contributions)
    respond('repos', status(500), repos)
    const user = userEvent.setup()
    render(<GitHubActivity />)

    expect(await screen.findByText('Featured repositories couldn’t be loaded right now.')).toBeInTheDocument()
    expect(await screen.findByRole('img', { name: '3 contributions in the last year' })).toBeInTheDocument()
    expect(statusText()).toBe('GitHub contribution activity loaded. Featured repositories couldn’t be loaded.')

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('alpha-app')).toBeInTheDocument()
    expect(requests('repos')).toBe(2)
    expect(requests('contributions')).toBe(1)
    expect(statusText()).toBe('GitHub contribution activity loaded. Featured repositories loaded.')
  })

  it('retries only the contributions after they fail', async () => {
    respond('contributions', () => Promise.reject(new TypeError('Failed to fetch')), contributions)
    respond('repos', repos)
    const user = userEvent.setup()
    render(<GitHubActivity />)

    expect(await screen.findByText('Contribution activity is unavailable right now.')).toBeInTheDocument()
    expect(await screen.findByText('alpha-app')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('img', { name: '3 contributions in the last year' })).toBeInTheDocument()
    expect(requests('contributions')).toBe(2)
    expect(requests('repos')).toBe(1)
  })

  it('omits the repository list quietly when there are no suitable repositories', async () => {
    respond('contributions', contributions)
    respond('repos', ok([repo({ fork: true })]))
    render(<GitHubActivity />)

    expect(await screen.findByRole('img', { name: '3 contributions in the last year' })).toBeInTheDocument()
    expect(screen.queryByText(/featured repositor/i)).not.toBeInTheDocument()
    expect(statusText()).toBe('GitHub contribution activity loaded.')
  })

  it('shows the yearly total as unavailable when the data has no day in the current UTC year', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      vi.setSystemTime(at('2026-01-03T12:00:00Z'))
      respond('contributions', ok(contributionsPayload(run('2025-12-29', [1, 2, 0]), 3)))
      respond('repos', repos)
      render(<GitHubActivity />)

      const tile = (await screen.findByText('Contributions in 2026')).closest('div')!
      expect(tile).toHaveTextContent('Unavailable')
      expect(tile).toHaveTextContent('Not available for this data.')
      // No made-up figure: the value is the unavailable state, not a number.
      expect(within(tile).getAllByRole('definition')[0]).toHaveTextContent(/^Unavailable$/)
    } finally {
      vi.useRealTimers()
    }
  })

  it('with the stats and repository cards switched off, shows only the calendar', async () => {
    shown.stats = false
    shown.repos = false
    respond('contributions', contributions)
    render(<GitHubActivity />)

    expect(await screen.findByRole('img', { name: '3 contributions in the last year' })).toBeInTheDocument()
    expect(screen.queryByText(/streak/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/featured repositor/i)).not.toBeInTheDocument()
    expect(requests('repos')).toBe(0)
    expect(statusText()).toBe('GitHub contribution activity loaded.')
  })

  it('shows the total and both streaks above the calendar, from the same data', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      vi.setSystemTime(at('2026-10-05T12:00:00Z'))
      // A quiet year until Oct 1-2 (active), Oct 3 (empty) and Oct 4-5 (active, today).
      const counts = [...Array<number>(273).fill(0), 2, 1, 0, 1, 3]
      respond('contributions', ok(contributionsPayload(run('2026-01-01', counts), 7)))
      respond('repos', repos)
      render(<GitHubActivity />)

      const total = (await screen.findByText('Contributions in 2026')).closest('div')!
      expect(total).toHaveTextContent('7 contributions')
      expect(screen.getByText('Current streak').closest('div')).toHaveTextContent('2 days')
      expect(screen.getByText('Longest streak').closest('div')).toHaveTextContent('2 days')
      expect(screen.queryByText(/not all time/i)).not.toBeInTheDocument()

      const calendar = screen.getByRole('img', { name: '7 contributions in the last year' })
      expect(total.compareDocumentPosition(calendar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    } finally {
      vi.useRealTimers()
    }
  })

  it('shows no statistics, and no zeros, while the data is loading or has failed', async () => {
    const request = deferred<Response>()
    respond('contributions', () => request.promise, () => Promise.reject(new TypeError('Failed to fetch')))
    respond('repos', repos)
    const user = userEvent.setup()
    render(<GitHubActivity />)
    expect(screen.queryByText('Current streak')).not.toBeInTheDocument()

    request.reject(new TypeError('Failed to fetch'))
    expect(await screen.findByText('Contribution activity is unavailable right now.')).toBeInTheDocument()
    expect(screen.queryByText('Current streak')).not.toBeInTheDocument()
    expect(screen.queryByText(/\b0 days\b/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
  })

  it('recovers from a rendering error without requesting the data again', async () => {
    calendar.broken = true
    respond('contributions', contributions)
    respond('repos', repos)
    const user = userEvent.setup()
    render(<GitHubActivity />)

    expect(await screen.findByText('Contribution activity couldn’t be displayed.')).toBeInTheDocument()
    // The rest of the section is unaffected.
    expect(await screen.findByText('alpha-app')).toBeInTheDocument()

    calendar.broken = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('img', { name: '3 contributions in the last year' })).toBeInTheDocument()
    expect(requests('contributions')).toBe(1)
    expect(requests('repos')).toBe(1)
  })
})


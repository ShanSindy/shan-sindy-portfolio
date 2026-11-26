import { ArrowUpRight, RotateCw } from 'lucide-react'
import { useInView } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { github } from '../../data/github'
import { useRemoteData, type RemoteData } from '../../hooks/useRemoteData'
import { loadContributions, loadFeaturedRepos, type ContributionData, type Repo } from '../../lib/github'
import { computeStreaks, type StreakSummary } from '../../lib/streaks'
import { computeYearTotal } from '../../lib/yearTotal'
import { ContributionCalendar } from '../github/ContributionCalendar'
import { RepoCard } from '../github/RepoCard'
import { ContributionStats } from '../github/ContributionStats'
import { ErrorBoundary } from '../ui/ErrorBoundary'
import { GitHubIcon } from '../ui/GitHubIcon'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

function ProfileCard() {
  return (
    <a
      href={github.profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group glass glow-hover relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-2xl p-6 sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-accent/15 blur-3xl"
      />
      <div className="relative">
        <span
          aria-hidden="true"
          className="inline-flex size-14 items-center justify-center rounded-2xl border border-accent/40 bg-accent/10 text-accent shadow-[0_0_24px_-6px_var(--glow)]"
        >
          <GitHubIcon className="size-7" />
        </span>
        <p className="mt-5 font-display text-2xl font-semibold tracking-tight text-ink">
          @{github.username}
        </p>
        <p className="mt-1 font-mono text-xs text-muted">github.com/{github.username}</p>
      </div>
      <span className="relative inline-flex items-center gap-2 text-sm font-medium text-accent">
        View GitHub Profile
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
    </a>
  )
}

function CalendarSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
        <div className="h-[7.75rem] rounded-xl bg-sunken/80" />
        <div className="h-[7.75rem] rounded-xl bg-sunken/80" />
        <div className="h-[7.75rem] rounded-xl bg-sunken/80" />
      </div>
      <div className="mt-8 flex h-7 items-center">
        <div className="h-5 w-64 max-w-full rounded-md bg-sunken" />
      </div>
      <div className="mt-4 overflow-hidden pb-2">
        <div className="aspect-[716/106] w-full min-w-[640px] rounded-lg bg-sunken/80" />
      </div>
      <div className="mt-3 ml-auto h-4 w-32 rounded bg-sunken" />
    </div>
  )
}

const retryButtonClass =
  'inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink transition-colors duration-200 hover:border-accent/50 hover:text-accent'

function ProfileLink({ children }: { children: string }) {
  return (
    <a
      href={github.profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline"
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="size-4" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

function RetryButton({ onRetry }: { onRetry: () => void }) {
  return (
    <button type="button" onClick={onRetry} className={retryButtonClass}>
      <RotateCw aria-hidden="true" className="size-3.5" />
      Try again
    </button>
  )
}

function CalendarFallback({ title, onRetry }: { title: string; onRetry?: () => void }) {
  return (
    <div className="flex h-full flex-col items-start justify-center gap-3 py-6">
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      <p className="max-w-md text-sm text-muted">
        The live calendar, yearly total and streaks couldn’t be shown. My full, up-to-date
        activity is on my GitHub profile.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        {onRetry && <RetryButton onRetry={onRetry} />}
        <ProfileLink>See activity on GitHub</ProfileLink>
      </div>
    </div>
  )
}

function ContributionsBody({ data, updatedAt }: { data: ContributionData; updatedAt: number }) {
  // Stats are evaluated at the moment the data arrived, and again on every
  // refresh, so "today" and the current year stay correct as the date changes.
  const stats = useMemo(() => {
    let streaks: StreakSummary | null
    try {
      streaks = computeStreaks(data.days, updatedAt)
    } catch {
      streaks = null
    }
    return {
      streaks,
      yearTotal: computeYearTotal(data.days, updatedAt),
      year: new Date(updatedAt).getUTCFullYear(),
    }
  }, [data, updatedAt])

  return (
    <>
      <ContributionStats streaks={stats.streaks} yearTotal={stats.yearTotal} year={stats.year} />
      <div className="mt-8">
        <ContributionCalendar data={data} />
      </div>
    </>
  )
}

function ContributionsCard({ contributions }: { contributions: RemoteData<ContributionData> }) {
  return (
    <div className="glass h-full rounded-2xl p-5 sm:p-7">
      <h3 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">Contributions</h3>
      <div className="mt-4">
        {contributions.status === 'loading' && <CalendarSkeleton />}
        {contributions.status === 'error' && (
          <CalendarFallback title="Contribution activity is unavailable right now." onRetry={contributions.retry} />
        )}
        {contributions.status === 'success' && (
          // A rendering error stays inside this card. "Try again" renders it
          // again from the data already loaded, without a new request.
          <ErrorBoundary
            fallback={(reset) => (
              <CalendarFallback title="Contribution activity couldn’t be displayed." onRetry={reset} />
            )}
          >
            <ContributionsBody data={contributions.data} updatedAt={contributions.updatedAt} />
          </ErrorBoundary>
        )}
      </div>
    </div>
  )
}

function ReposUnavailable({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div className="glass mt-5 flex flex-col items-start gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <p className="text-sm text-muted">{title}</p>
      <div className="flex flex-wrap items-center gap-4">
        <RetryButton onRetry={onRetry} />
        <ProfileLink>See repositories on GitHub</ProfileLink>
      </div>
    </div>
  )
}

function FeaturedRepos({ repos }: { repos: RemoteData<Repo[]> }) {
  // No suitable public repositories: omit the list quietly.
  if (repos.status === 'success' && repos.data.length === 0) return null

  const count = repos.status === 'success' ? repos.data.length : 1
  const columns = count === 3 ? 'md:grid-cols-3' : count === 2 ? 'md:grid-cols-2' : ''

  return (
    <div className="mt-10">
      <Reveal>
        <h3 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
          Featured {count === 1 ? 'repository' : 'repositories'}
        </h3>
      </Reveal>
      {repos.status === 'loading' && (
        <div aria-hidden="true" className="glass mt-5 h-[13.5rem] animate-pulse rounded-2xl md:h-[7.5rem]" />
      )}
      {repos.status === 'error' && (
        // Retrying reloads only the repositories, never the contributions.
        <ReposUnavailable title="Featured repositories couldn’t be loaded right now." onRetry={repos.retry} />
      )}
      {repos.status === 'success' && (
        <ErrorBoundary
          fallback={(reset) => (
            <ReposUnavailable title="Featured repositories couldn’t be displayed." onRetry={reset} />
          )}
        >
          <ul className={`mt-5 grid gap-4 ${columns}`}>
            {repos.data.map((repo, i) => (
              // min-w-0 lets a card shrink to its column, so a long name
              // truncates instead of widening the page.
              <li key={repo.name} className="min-w-0">
                <Reveal delay={i * 80} className="h-full">
                  <RepoCard repo={repo} wide={count === 1} />
                </Reveal>
              </li>
            ))}
          </ul>
        </ErrorBoundary>
      )}
    </div>
  )
}

/**
 * One polite status message for the whole section. It changes only when a
 * request changes state, so a background refresh that succeeds again leaves
 * the text the same and is not announced again.
 */
function activityStatus(contributions: RemoteData<ContributionData>, repos: RemoteData<Repo[]>) {
  const contributionsText = {
    loading: 'Loading GitHub contribution activity.',
    success: 'GitHub contribution activity loaded.',
    error: 'GitHub contribution activity is unavailable.',
  }[contributions.status]
  const reposText =
    repos.status === 'success' && repos.data.length === 0
      ? ''
      : {
          loading: 'Loading featured repositories.',
          success: 'Featured repositories loaded.',
          error: 'Featured repositories couldn’t be loaded.',
        }[repos.status]
  return [contributionsText, reposText].filter(Boolean).join(' ')
}

/** True once the page has loaded and the browser has a quiet moment. */
function useIdle() {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    const markIdle = () => setIdle(true)
    // Safari has no requestIdleCallback; fall back to a short timer.
    const hasIdleCallback = typeof window.requestIdleCallback === 'function'
    let handle: number | undefined
    const schedule = () => {
      handle = hasIdleCallback
        ? window.requestIdleCallback(markIdle, { timeout: 3000 })
        : window.setTimeout(markIdle, 1500)
    }
    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })
    return () => {
      window.removeEventListener('load', schedule)
      if (handle === undefined) return
      if (hasIdleCallback) window.cancelIdleCallback(handle)
      else window.clearTimeout(handle)
    }
  }, [])
  return idle
}

export function GitHubActivity() {
  const ref = useRef<HTMLDivElement>(null)
  // Load when the browser is idle after page load, or as soon as a visitor
  // scrolls near the section, whichever comes first. Loading early keeps the
  // layout stable when someone jumps past this section from the navigation.
  const nearView = useInView(ref, { once: true, margin: '600px 0px 600px 0px' })
  const idle = useIdle()
  const enabled = nearView || idle

  // The data lives here, outside the error boundaries, so recovering from a
  // rendering error never reloads it, and retrying the repositories never
  // reloads the contributions.
  const contributions = useRemoteData(loadContributions, enabled, github.refreshMinutes * 60_000)
  const repos = useRemoteData(loadFeaturedRepos, enabled)

  return (
    <Section
      id="github"
      label="Development activity"
      heading="GitHub Activity"
      intro="A look at my projects, contributions, and ongoing development."
    >
      <div ref={ref}>
        <p role="status" className="sr-only">
          {activityStatus(contributions, repos)}
        </p>
        <div className="grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <ProfileCard />
          </Reveal>
          <Reveal delay={100} className="min-w-0 lg:col-span-8">
            <ContributionsCard contributions={contributions} />
          </Reveal>
        </div>
        <FeaturedRepos repos={repos} />
      </div>
    </Section>
  )
}

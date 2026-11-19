import { ArrowUpRight } from 'lucide-react'
import { useInView } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { github } from '../../data/github'
import { useRemoteData } from '../../hooks/useRemoteData'
import { loadContributions, loadFeaturedRepos } from '../../lib/github'
import { computeStreaks, type StreakSummary } from '../../lib/streaks'
import { computeYearTotal } from '../../lib/yearTotal'
import { ContributionCalendar } from '../github/ContributionCalendar'
import { RepoCard } from '../github/RepoCard'
import { ContributionStats } from '../github/ContributionStats'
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
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading GitHub contribution activity and streaks…</span>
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
    </div>
  )
}

function CalendarFallback() {
  return (
    <div className="flex h-full flex-col items-start justify-center gap-3 py-6">
      <p className="font-display text-lg font-semibold text-ink">
        Contribution activity is unavailable right now.
      </p>
      <p className="max-w-md text-sm text-muted">
        The live calendar, yearly total and streaks couldn’t be loaded. My full, up-to-date
        activity is on my GitHub profile.
      </p>
      <a
        href={github.profileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline"
      >
        See activity on GitHub
        <ArrowUpRight aria-hidden="true" className="size-4" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  )
}

function ContributionsCard({ enabled }: { enabled: boolean }) {
  const contributions = useRemoteData(loadContributions, enabled, github.refreshMinutes * 60_000)

  // Stats are evaluated at the moment the data arrived, and again on every
  // refresh, so "today" and the current year stay correct as the date changes.
  const stats = useMemo(() => {
    if (contributions.status !== 'success') return null
    const { days } = contributions.data
    const at = contributions.updatedAt
    let streaks: StreakSummary | null
    try {
      streaks = computeStreaks(days, at)
    } catch {
      streaks = null
    }
    return {
      streaks,
      yearTotal: computeYearTotal(days, at),
      year: new Date(at).getUTCFullYear(),
    }
  }, [contributions])

  return (
    <div className="glass h-full rounded-2xl p-5 sm:p-7">
      <h3 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">Contributions</h3>
      <div className="mt-4">
        {contributions.status === 'loading' && <CalendarSkeleton />}
        {contributions.status === 'error' && <CalendarFallback />}
        {contributions.status === 'success' && (
          <>
            {stats && (
              <ContributionStats
                streaks={stats.streaks}
                yearTotal={stats.yearTotal}
                year={stats.year}
              />
            )}
            <div className="mt-8">
              <ContributionCalendar data={contributions.data} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function FeaturedRepos({ enabled }: { enabled: boolean }) {
  const repos = useRemoteData(loadFeaturedRepos, enabled)

  // No suitable public repositories, or GitHub unreachable: omit quietly.
  if (repos.status === 'error' || (repos.status === 'success' && repos.data.length === 0)) return null

  const count = repos.status === 'success' ? repos.data.length : 1
  const columns = count === 3 ? 'md:grid-cols-3' : count === 2 ? 'md:grid-cols-2' : ''

  return (
    <div className="mt-10">
      <Reveal>
        <h3 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
          Featured {count === 1 ? 'repository' : 'repositories'}
        </h3>
      </Reveal>
      {repos.status === 'loading' ? (
        <div role="status" className="mt-5">
          <span className="sr-only">Loading repositories…</span>
          <div aria-hidden="true" className="glass h-[13.5rem] animate-pulse rounded-2xl md:h-[7.5rem]" />
        </div>
      ) : (
        <ul className={`mt-5 grid gap-4 ${columns}`}>
          {repos.data.map((repo, i) => (
            <li key={repo.name}>
              <Reveal delay={i * 80} className="h-full">
                <RepoCard repo={repo} wide={count === 1} />
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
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

  return (
    <Section
      id="github"
      label="Development activity"
      heading="GitHub Activity"
      intro="A look at my projects, contributions, and ongoing development."
    >
      <div ref={ref}>
        <div className="grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <ProfileCard />
          </Reveal>
          <Reveal delay={100} className="min-w-0 lg:col-span-8">
            <ContributionsCard enabled={enabled} />
          </Reveal>
        </div>
        <FeaturedRepos enabled={enabled} />
      </div>
    </Section>
  )
}

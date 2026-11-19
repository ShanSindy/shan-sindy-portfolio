import { ArrowUpRight, BookMarked } from 'lucide-react'
import type { Repo } from '../../lib/github'

const monthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' })

interface RepoCardProps {
  repo: Repo
  /** Lay the card out horizontally when it is the only one. */
  wide?: boolean
}

/** A public repository, showing only what GitHub reports. */
export function RepoCard({ repo, wide = false }: RepoCardProps) {
  const pushed = repo.pushedAt ? new Date(repo.pushedAt) : null
  const updated = pushed && !Number.isNaN(pushed.getTime()) ? monthYear.format(pushed) : null

  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group glass glow-hover flex h-full gap-5 rounded-2xl p-5 sm:p-6 ${
        wide ? 'flex-col md:flex-row md:items-center md:justify-between' : 'flex-col justify-between'
      }`}
    >
      <div className="min-w-0">
        <p className="flex items-center gap-2 font-mono text-sm text-accent">
          <BookMarked aria-hidden="true" className="size-4 shrink-0" />
          <span className="truncate font-medium">{repo.name}</span>
        </p>
        <p className="mt-2 max-w-2xl text-sm text-pretty text-muted">{repo.description}</p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted">
        {repo.language && (
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-accent shadow-[0_0_8px_var(--glow)]" />
            <span className="sr-only">Primary language: </span>
            {repo.language}
          </span>
        )}
        {updated && <span>Updated {updated}</span>}
        <span className="flex items-center gap-1 text-ink">
          View repository
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
          />
        </span>
        <span className="sr-only"> (opens in a new tab)</span>
      </div>
    </a>
  )
}

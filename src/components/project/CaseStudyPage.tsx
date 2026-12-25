import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { casePath, projects, type Project, type Screenshot } from '../../data/projects'
import { PageShell } from '../layout/PageShell'
import { accentText } from '../ui/accent'
import { ButtonLink } from '../ui/ButtonLink'
import { GitHubIcon } from '../ui/GitHubIcon'
import { ArchitectureDiagram } from './ArchitectureDiagram'

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} className="grid gap-4 border-t border-line py-8 md:grid-cols-12 md:gap-8">
      <h2 id={`${id}-heading`} className="font-display text-xl font-semibold tracking-tight md:col-span-3">
        {title}
      </h2>
      <div className="min-w-0 md:col-span-9">{children}</div>
    </section>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="max-w-[70ch] list-disc space-y-2 pl-5 text-pretty marker:text-muted">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Figure({ shot, eager = false }: { shot: Screenshot; eager?: boolean }) {
  return (
    <figure>
      {/* The full-size image opens on its own, for reading detail on phones. */}
      <a href={shot.src} className="panel block overflow-hidden rounded-xl">
        <img
          src={shot.src}
          srcSet={shot.srcSet}
          sizes="(min-width: 1024px) 760px, 100vw"
          width={shot.width}
          height={shot.height}
          alt={shot.alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-auto w-full"
        />
        <span className="block px-3 py-2 text-sm text-accent sm:hidden">Open full size</span>
      </a>
      <figcaption className="mt-2 text-sm text-muted">{shot.caption}</figcaption>
    </figure>
  )
}

export function CaseStudyPage({ slug }: { slug: Project['slug'] }) {
  const project = projects.find((p) => p.slug === slug)!
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  const { study } = project
  const [first, ...rest] = study.screenshots

  return (
    <PageShell base="/">
      <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <a href="/#projects" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-accent">
          <ArrowLeft aria-hidden="true" className="size-4" />
          All projects
        </a>

        <header className="mt-4 pb-8">
          <p className={`font-mono text-xs tracking-[0.14em] uppercase ${accentText[project.accent]}`}>{project.area}</p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight [overflow-wrap:anywhere] sm:text-5xl">
            {project.name}
          </h1>
          <p className="mt-4 max-w-[65ch] text-lg text-pretty text-muted">{study.overview}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {project.repoUrl ? (
              <ButtonLink href={project.repoUrl} external leadingIcon={GitHubIcon} trailingIcon={ArrowUpRight}>
                View the code
              </ButtonLink>
            ) : (
              <p className="text-sm text-muted">Private repository</p>
            )}
          </div>
        </header>

        <div className="pb-10">
          {first ? <Figure shot={first} eager /> : <ArchitectureDiagram name={project.name} steps={study.architecture} row />}
        </div>

        <Block id="problem" title="The problem">
          <p className="max-w-[70ch] text-pretty">{study.problem}</p>
        </Block>

        <Block id="capabilities" title="What it does">
          <Bullets items={study.capabilities} />
        </Block>

        <Block id="architecture" title="How it fits together">
          <ol className="max-w-[70ch] divide-y divide-line">
            {study.architecture.map((step, i) => (
              <li key={step.title} className="flex gap-4 py-3 first:pt-0">
                <span aria-hidden="true" className={`font-mono text-sm ${accentText[project.accent]}`}>
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="text-sm text-pretty text-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Block>

        <Block id="technology" title="Technology">
          <dl className="max-w-[70ch] divide-y divide-line">
            {study.technology.map(({ group, items }) => (
              <div key={group} className="grid gap-1 py-2 sm:grid-cols-3 sm:gap-4">
                <dt className="text-muted">{group}</dt>
                <dd className="sm:col-span-2">{items}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block id="decisions" title="Engineering decisions">
          <div className="max-w-[70ch] space-y-5">
            {study.decisions.map(({ title, body }) => (
              <div key={title}>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-pretty text-muted">{body}</p>
              </div>
            ))}
          </div>
        </Block>

        {rest.length > 0 && (
          <Block id="screens" title="More screens">
            <div className="space-y-8">
              {rest.map((shot) => (
                <Figure key={shot.src} shot={shot} />
              ))}
            </div>
          </Block>
        )}

        <Block id="verification" title="How it was checked">
          <Bullets items={study.verification} />
        </Block>

        <Block id="limitations" title="Known limitations">
          <Bullets items={study.limitations} />
        </Block>

        <nav aria-label="More projects" className="flex flex-wrap justify-between gap-4 border-t border-line pt-8">
          <ButtonLink href="/#contact" variant="secondary">
            Get in touch
          </ButtonLink>
          <ButtonLink href={casePath(next.slug)} variant="secondary" trailingIcon={ArrowRight}>
            Next: {next.name}
          </ButtonLink>
        </nav>
      </article>
    </PageShell>
  )
}

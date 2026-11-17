import { medibridge } from '../../data/projects'
import { ArchitectureDiagram } from '../project/ArchitectureDiagram'
import { ButtonLink } from '../ui/ButtonLink'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'
import { Tag } from '../ui/Tag'

export function Projects() {
  return (
    <Section
      id="work"
      index="02"
      label="Featured project"
      heading={medibridge.name}
      intro={medibridge.tagline}
    >
      <article>
        {/* Overview + architecture */}
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="font-mono text-xs tracking-[0.18em] text-accent uppercase">
              Case study · {medibridge.kind}
            </p>
            <h3 className="mt-4 font-display text-3xl leading-tight">The problem it models</h3>
            <p className="mt-4 text-pretty text-muted">{medibridge.overview}</p>

            <h3 className="mt-8 font-mono text-xs tracking-[0.18em] text-muted uppercase">
              Built with
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {medibridge.stack.map((item) => (
                <li key={item}>
                  <Tag>{item}</Tag>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <ButtonLink href={medibridge.repoUrl} external icon="arrow-up-right">
                View the code on GitHub
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={100} className="min-w-0 lg:col-span-7">
            <ArchitectureDiagram />
          </Reveal>
        </div>

        {/* What was built, area by area */}
        <div className="mt-20">
          <Reveal>
            <h3 className="font-display text-3xl leading-tight">What I built</h3>
          </Reveal>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
            {medibridge.sections.map((section, i) => (
              <li key={section.id} className="bg-surface p-6 sm:p-8">
                <Reveal delay={(i % 2) * 80}>
                  <p className="font-mono text-xs text-accent" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h4 className="mt-3 text-lg font-medium text-ink">{section.title}</h4>
                  <p className="mt-2 text-sm text-pretty text-muted">{section.summary}</p>
                  <ul className="mt-5 space-y-3 text-sm text-ink">
                    {section.points.map((point) => (
                      <li key={point} className="flex gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-[0.6em] h-px w-3 shrink-0 bg-accent"
                        />
                        <span className="text-pretty">{point}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        {/* Engineering decisions */}
        <div className="mt-20 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal>
              <h3 className="font-display text-3xl leading-tight">Decisions worth explaining</h3>
            </Reveal>
            <dl className="mt-8 space-y-8">
              {medibridge.decisions.map((decision, i) => (
                <Reveal key={decision.title} delay={i * 80}>
                  <dt className="font-medium text-ink">{decision.title}</dt>
                  <dd className="mt-2 text-sm text-pretty text-muted">{decision.body}</dd>
                </Reveal>
              ))}
            </dl>
          </div>

          <Reveal delay={100} className="min-w-0 lg:col-span-6">
            <figure className="overflow-hidden rounded-2xl border border-line bg-sunken">
              <figcaption className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 font-mono text-[11px] text-muted">
                <span className="truncate">{medibridge.codeSample.caption}</span>
                <span className="tracking-[0.14em] text-accent uppercase">SQL</span>
              </figcaption>
              <pre
                tabIndex={0}
                aria-label="SQL migration that prevents overlapping provider appointments"
                className="overflow-x-auto p-5 font-mono text-xs leading-6 text-code"
              >
                <code>{medibridge.codeSample.code}</code>
              </pre>
            </figure>
            <p className="mt-3 text-sm text-muted">
              The scheduling rule from the first decision, taken from the repository.
            </p>
          </Reveal>
        </div>
      </article>
    </Section>
  )
}

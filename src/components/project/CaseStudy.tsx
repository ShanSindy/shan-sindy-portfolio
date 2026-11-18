import { medibridge } from '../../data/projects'
import { Eyebrow } from '../ui/Section'
import { Reveal } from '../ui/Reveal'
import { Tag } from '../ui/Tag'
import { ArchitectureDiagram } from './ArchitectureDiagram'

/** The detailed MediBridge write-up that follows the showcase. */
export function CaseStudy() {
  return (
    <article id="case-study" aria-labelledby="case-study-heading" className="mt-24 scroll-mt-24">
      <Reveal>
        <Eyebrow>Case study</Eyebrow>
        <h3
          id="case-study-heading"
          className="mt-4 font-display text-2xl leading-tight font-semibold tracking-tight sm:text-3xl"
        >
          How MediBridge is built
        </h3>
      </Reveal>

      {/* Problem + architecture */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <h4 className="font-display text-xl font-semibold">The problem it models</h4>
          <p className="mt-3 text-pretty text-muted">{medibridge.overview}</p>

          <h4 className="mt-8 font-mono text-xs tracking-[0.2em] text-muted uppercase">
            Full stack
          </h4>
          <ul className="mt-3 flex flex-wrap gap-2">
            {medibridge.stack.map((item) => (
              <li key={item}>
                <Tag>{item}</Tag>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={100} className="min-w-0 lg:col-span-7">
          <ArchitectureDiagram />
        </Reveal>
      </div>

      {/* What was built, area by area */}
      <div className="mt-20">
        <Reveal>
          <h4 className="font-display text-xl font-semibold sm:text-2xl">What I built</h4>
        </Reveal>
        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {medibridge.sections.map((section, i) => (
            <li key={section.id}>
              <Reveal delay={(i % 2) * 80} className="glass glow-hover h-full rounded-2xl p-6 sm:p-7">
                <p className="font-mono text-xs text-accent" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <h5 className="mt-2 text-lg font-medium text-ink">{section.title}</h5>
                <p className="mt-2 text-sm text-pretty text-muted">{section.summary}</p>
                <ul className="mt-5 space-y-3 text-sm text-ink">
                  {section.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_8px_var(--glow)]"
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
            <h4 className="font-display text-xl font-semibold sm:text-2xl">Decisions worth explaining</h4>
          </Reveal>
          <dl className="mt-8 space-y-7">
            {medibridge.decisions.map((decision, i) => (
              <Reveal key={decision.title} delay={i * 80} className="border-l-2 border-accent/50 pl-5">
                <dt className="font-medium text-ink">{decision.title}</dt>
                <dd className="mt-2 text-sm text-pretty text-muted">{decision.body}</dd>
              </Reveal>
            ))}
          </dl>
        </div>

        <Reveal delay={100} className="min-w-0 lg:col-span-6">
          <figure className="glass overflow-hidden rounded-2xl">
            <figcaption className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 font-mono text-[11px] text-muted">
              <span className="truncate">{medibridge.codeSample.caption}</span>
              <span className="tracking-[0.14em] text-accent uppercase">SQL</span>
            </figcaption>
            <pre
              tabIndex={0}
              aria-label="SQL migration that prevents overlapping provider appointments"
              className="overflow-x-auto bg-sunken/60 p-5 font-mono text-xs leading-6 text-code"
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
  )
}

import { Award, BriefcaseBusiness } from 'lucide-react'
import { experience } from '../../data/experience'
import { IconTile } from '../ui/IconTile'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'
import { Tag } from '../ui/Tag'

export function Experience() {
  return (
    <Section
      id="experience"
      label="Professional experience"
      heading="Hospital pharmacy and team leadership."
    >
      <ol className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[21px] before:w-px before:bg-gradient-to-b before:from-accent/60 before:via-line before:to-transparent sm:before:left-[22px]">
        {experience.map((entry, i) => (
          <li key={`${entry.organization}-${entry.start}`} className="relative flex gap-4 sm:gap-6">
            <IconTile icon={BriefcaseBusiness} className="relative z-10 bg-canvas" />
            <Reveal delay={i * 80} className="glass glow-hover min-w-0 flex-1 rounded-2xl p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink">{entry.role}</h3>
                  <p className="text-muted">{entry.organization}</p>
                </div>
                <p className="flex items-center gap-2 rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">
                  {entry.current && (
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--glow)]"
                    />
                  )}
                  <time dateTime={entry.start}>{entry.period}</time>
                </p>
              </div>

              {entry.summary && (
                <p className="mt-4 text-sm text-pretty text-muted">{entry.summary}</p>
              )}

              {entry.points.length > 0 && (
                <ul className="mt-4 space-y-2 text-sm text-ink">
                  {entry.points.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-accent"
                      />
                      <span className="text-pretty">{point}</span>
                    </li>
                  ))}
                </ul>
              )}

              {entry.tags && entry.tags.length > 0 && (
                <ul aria-label={`Skills used at ${entry.organization}`} className="mt-5 flex flex-wrap gap-2">
                  {entry.tags.map((tag) => (
                    <li key={tag}>
                      <Tag>{tag}</Tag>
                    </li>
                  ))}
                </ul>
              )}

              {entry.award && (
                <div className="mt-5 flex gap-3 rounded-xl border border-accent/40 bg-accent/10 p-4 shadow-[0_0_30px_-14px_var(--glow)]">
                  <Award aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
                      Award · {entry.award.date}
                    </p>
                    <p className="mt-1 text-sm font-medium text-pretty text-ink">{entry.award.title}</p>
                  </div>
                </div>
              )}
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  )
}

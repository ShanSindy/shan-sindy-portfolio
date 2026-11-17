import { education, experience } from '../../data/experience'
import { Icon } from '../ui/Icon'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

function ColumnHeading({ id, children }: { id: string; children: string }) {
  return (
    <h3 id={id} className="font-mono text-xs tracking-[0.18em] text-muted uppercase">
      {children}
    </h3>
  )
}

export function Experience() {
  return (
    <Section
      id="experience"
      index="04"
      label="Experience and education"
      heading="Hospital pharmacy, team leadership and a computer science degree."
    >
      <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Experience */}
        <div className="lg:col-span-7">
          <ColumnHeading id="experience-list">Experience</ColumnHeading>
          <ol aria-labelledby="experience-list" className="mt-6">
            {experience.map((entry, i) => (
              <li key={`${entry.organization}-${entry.start}`}>
                <Reveal
                  delay={i * 80}
                  className="grid gap-2 border-t border-line py-7 sm:grid-cols-[14rem_1fr] sm:gap-6"
                >
                  <p className="font-mono text-xs leading-6 text-muted">
                    {entry.period}
                    {entry.current && (
                      <span className="mt-1 flex items-center gap-2 text-accent">
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                        Current
                      </span>
                    )}
                  </p>
                  <div>
                    <h4 className="text-lg font-medium text-ink">{entry.role}</h4>
                    <p className="text-muted">{entry.organization}</p>

                    {entry.points.length > 0 && (
                      <ul className="mt-4 space-y-2 text-sm text-ink">
                        {entry.points.map((point) => (
                          <li key={point} className="flex gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-[0.6em] h-px w-3 shrink-0 bg-accent"
                            />
                            <span className="text-pretty">{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {entry.award && (
                      <div className="mt-5 flex gap-3 rounded-xl border border-accent/40 bg-accent/5 p-4">
                        <Icon name="award" className="mt-0.5 size-5 text-accent" />
                        <div>
                          <p className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
                            Award · {entry.award.date}
                          </p>
                          <p className="mt-1 text-sm font-medium text-pretty text-ink">
                            {entry.award.title}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        {/* Education */}
        <div className="lg:col-span-4 lg:col-start-9">
          <ColumnHeading id="education-list">Education</ColumnHeading>
          <ul aria-labelledby="education-list" className="mt-6">
            {education.map((entry, i) => (
              <li key={entry.credential}>
                <Reveal delay={i * 80} className="border-t border-line py-7">
                  <p className="font-mono text-xs text-muted">{entry.date}</p>
                  <h4 className="mt-2 font-display text-2xl leading-tight">{entry.credential}</h4>
                  {entry.institution && <p className="mt-1 text-muted">{entry.institution}</p>}
                  <p
                    className={`mt-3 inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[11px] tracking-[0.14em] uppercase ${
                      entry.status === 'Completed'
                        ? 'border-accent/40 text-accent'
                        : 'border-line text-muted'
                    }`}
                  >
                    {entry.status}
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}

import { Award } from 'lucide-react'
import { education, experience } from '../../data/experience'
import { profile } from '../../data/profile'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

const rowClass = 'grid gap-2 py-6 md:grid-cols-12 md:gap-6'
const dateClass = 'font-mono text-xs text-muted md:col-span-3 md:pt-1.5'

export function Experience() {
  return (
    <Section id="experience" label="Background" heading="Experience and education" intro={profile.background}>
      <ol className="divide-y divide-line border-y border-line">
        {experience.map((entry) => (
          <li key={`${entry.organization}-${entry.start}`}>
            <Reveal className={rowClass}>
              <p className={dateClass}>
                <time dateTime={entry.start}>{entry.period}</time>
              </p>
              <div className="max-w-[70ch] md:col-span-9">
                <h3 className="font-display text-xl font-semibold">{entry.role}</h3>
                <p className="text-muted">{entry.organization}</p>
                {entry.summary && <p className="mt-3 text-sm text-pretty text-muted">{entry.summary}</p>}
                {entry.points.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-pretty marker:text-muted">
                    {entry.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
                {entry.award && (
                  <p className="mt-4 flex items-start gap-2.5 text-sm">
                    <Award aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
                    <span>
                      {entry.award.title}, {entry.award.date}
                    </span>
                  </p>
                )}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <div id="education" className="mt-12">
        <Reveal>
          <h3 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">Education</h3>
        </Reveal>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {education.map((entry) => (
            <li key={entry.credential}>
              <Reveal className={rowClass}>
                <p className={dateClass}>{entry.date}</p>
                <div className="md:col-span-9">
                  <h4 className="font-display text-lg font-semibold">{entry.credential}</h4>
                  {entry.institution && <p className="text-muted">{entry.institution}</p>}
                  <p className="mt-1 text-sm text-muted">{entry.status}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

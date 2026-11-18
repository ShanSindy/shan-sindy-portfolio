import { GraduationCap } from 'lucide-react'
import { education } from '../../data/experience'
import { IconTile } from '../ui/IconTile'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

export function Education() {
  return (
    <Section id="education" label="Education" heading="A computer science foundation, with graduate study ahead.">
      <ul className="grid gap-4 md:grid-cols-2">
        {education.map((entry, i) => {
          const completed = entry.status === 'Completed'
          return (
            <li key={entry.credential}>
              <Reveal delay={i * 80} className="glass glow-hover flex h-full gap-4 rounded-2xl p-6 sm:p-7">
                <IconTile icon={GraduationCap} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <h3 className="font-display text-xl font-semibold text-ink">{entry.credential}</h3>
                    <p
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] tracking-[0.12em] uppercase ${
                        completed
                          ? 'border-accent/40 bg-accent/10 text-accent'
                          : 'border-line text-muted'
                      }`}
                    >
                      {entry.status}
                    </p>
                  </div>
                  {entry.institution && <p className="mt-1 text-muted">{entry.institution}</p>}
                  {entry.date && <p className="mt-3 font-mono text-xs text-muted">{entry.date}</p>}
                </div>
              </Reveal>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

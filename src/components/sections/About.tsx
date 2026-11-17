import { profile } from '../../data/profile'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

export function About() {
  const { about } = profile

  return (
    <Section id="about" index="01" label="About" heading={about.heading}>
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="space-y-5 text-lg text-pretty text-muted lg:col-span-7">
          {about.paragraphs.map((paragraph, i) => (
            <p key={i} className={i === 0 ? 'text-ink' : undefined}>
              {paragraph}
            </p>
          ))}
        </Reveal>

        <Reveal delay={100} className="lg:col-span-4 lg:col-start-9">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h3 className="font-mono text-xs tracking-[0.18em] text-accent uppercase">
              {about.interestsHeading}
            </h3>
            <p className="mt-3 text-sm text-muted">{about.interestsNote}</p>
            <ul className="mt-4 divide-y divide-line border-t border-line">
              {about.interests.map((interest) => (
                <li key={interest} className="py-3 font-display text-2xl leading-tight">
                  {interest}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

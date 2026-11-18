import { focusAreas } from '../../data/focus'
import { profile } from '../../data/profile'
import { IconTile } from '../ui/IconTile'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

export function About() {
  const { about } = profile

  return (
    <Section id="about" label="About me" heading={about.heading}>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
        <Reveal className="max-w-2xl space-y-5 text-base text-pretty text-muted sm:text-lg lg:col-span-7">
          {about.paragraphs.map((paragraph, i) => (
            <p key={i} className={i === 0 ? 'text-ink' : undefined}>
              {paragraph}
            </p>
          ))}
        </Reveal>

        <div className="lg:col-span-5">
          <Reveal delay={80}>
            <h3 className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
              Where I want to contribute
            </h3>
          </Reveal>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {focusAreas.map(({ label, icon }, i) => (
              <li key={label}>
                <Reveal
                  delay={120 + i * 60}
                  className="glass glow-hover flex h-full items-center gap-3 rounded-2xl p-3.5 sm:p-4"
                >
                  <IconTile icon={icon} />
                  <span className="min-w-0 font-display text-[15px] leading-snug font-medium">
                    {label}
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}

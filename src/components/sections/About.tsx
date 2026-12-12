import { profile } from '../../data/profile'
import { Section } from '../ui/Section'

/** A short professional introduction, directly under the hero. */
export function About() {
  const { label, heading, paragraphs } = profile.about
  const [lead, ...rest] = paragraphs

  return (
    <Section id="about" label={label} heading={heading}>
      <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
        <p className="font-display text-xl leading-snug font-medium text-pretty sm:text-2xl max-w-[34ch] lg:col-span-5">{lead}</p>
        <div className="space-y-5 text-base text-pretty text-muted sm:text-lg lg:col-span-6 lg:col-start-7">
          {rest.map((paragraph) => (
            <p key={paragraph} className="max-w-[65ch]">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </Section>
  )
}

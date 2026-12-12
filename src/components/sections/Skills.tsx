import { skillGroups } from '../../data/skills'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

export function Skills() {
  return (
    <Section
      id="skills"
      label="Toolkit"
      heading="Technical skills"
      intro="Tools and techniques I have used in coursework, at work and in the two featured projects."
    >
      <Reveal>
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {skillGroups.map((group) => (
            <li key={group.category} className="glass rounded-2xl p-6 sm:p-7">
              <h3 className="font-display text-lg font-semibold sm:text-xl">{group.category}</h3>
              <p className="mt-1 text-sm text-pretty text-muted sm:text-[15px]">{group.context}</p>
              <ul className="mt-5 space-y-2 text-base">
                {group.skills.map((skill) => (
                  <li key={skill} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  )
}

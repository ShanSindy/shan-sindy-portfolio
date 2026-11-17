import { skillGroups } from '../../data/skills'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'
import { Tag } from '../ui/Tag'

export function Skills() {
  return (
    <Section
      id="skills"
      index="03"
      label="Technical skills"
      heading="Skills, and where I’ve used them."
      intro="Grouped by discipline. Each group notes the work behind it."
    >
      <ul className="grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group, i) => (
          <li key={group.discipline}>
            <Reveal delay={(i % 3) * 80} className="border-t border-ink pt-5">
              <h3 className="font-display text-2xl leading-tight">{group.discipline}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <li key={skill}>
                    <Tag>{skill}</Tag>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-pretty text-muted">{group.context}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}

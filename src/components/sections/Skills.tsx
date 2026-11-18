import { skillGroups } from '../../data/skills'
import { IconTile } from '../ui/IconTile'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'
import { Tag } from '../ui/Tag'

export function Skills() {
  return (
    <Section
      id="skills"
      label="Technical skills"
      heading="Skills, and where I’ve used them."
      intro="Grouped by discipline. Each group notes the work behind it."
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group, i) => (
          <li key={group.discipline}>
            <Reveal delay={(i % 3) * 80} className="glass glow-hover h-full rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <IconTile icon={group.icon} />
                <h3 className="font-display text-lg leading-tight font-semibold">{group.discipline}</h3>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2">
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

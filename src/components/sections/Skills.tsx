import { skillGroups } from '../../data/skills'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'
import { Tag } from '../ui/Tag'

export function Skills() {
  return (
    <Section id="skills" label="Toolkit" heading="Technical skills">
      <Reveal>
        <dl className="divide-y divide-line border-y border-line">
          {skillGroups.map((group) => (
            <div key={group.category} className="grid gap-3 py-5 md:grid-cols-12 md:gap-6">
              <dt className="md:col-span-3">
                <h3 className="font-display text-lg font-semibold">{group.category}</h3>
              </dt>
              <dd className="md:col-span-9">
                <ul className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <li key={skill}>
                      <Tag>{skill}</Tag>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-sm text-muted">{group.context}</p>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Section>
  )
}

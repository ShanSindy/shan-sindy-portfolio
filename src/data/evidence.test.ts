import { describe, expect, it } from 'vitest'
import evidence from './evidence.json'
import { projects } from './projects'

/**
 * Every published figure needs a record in evidence.json: what was checked, at
 * which commit and when. `npm run check:evidence` adds the online checks.
 */

const records: Record<string, (typeof evidence)[keyof typeof evidence] & { repository?: string }> = evidence

/** Numbers that describe the software, not a measurement of it. */
const DESCRIPTIVE = /HL7( v2)?| v2|FHIR R4|80%|type 2|Superset 6\.1\.0/g

const claims = (slug: string) => {
  const project = projects.find((p) => p.slug === slug)!
  return [...project.study.verification, ...project.study.limitations, ...project.study.decisions.map((d) => d.body)].join(' ')
}

describe('project evidence', () => {
  it('has one record per project and none left over', () => {
    expect(Object.keys(records).sort()).toEqual(projects.map((p) => p.slug).sort())
  })

  it.each(projects)('$name: every figure on the page is recorded', (project) => {
    let rest = claims(project.slug).replace(DESCRIPTIVE, '')
    for (const figure of [...records[project.slug].figures].sort((a, b) => b.length - a.length)) {
      rest = rest.replaceAll(figure, '')
    }
    expect(rest.match(/[^.;:]{0,30}\d[^ ]*/g) ?? []).toEqual([])
  })

  it.each(projects)('$name: every recorded figure is still on the page', (project) => {
    const text = claims(project.slug)
    expect(records[project.slug].figures.filter((f) => !text.includes(f))).toEqual([])
  })

  it.each(projects)('$name: links, screenshots and technology match its record', (project) => {
    const record = records[project.slug]
    if (record.visibility === 'public') {
      expect(project.repoUrl).toBe(`https://github.com/${record.repository}`)
      expect(project.cover, 'a public project shows a screenshot').toBeDefined()
    } else {
      expect(project.repoUrl).toBeUndefined()
      expect(record.repository).toBeUndefined()
      expect(project.study.screenshots).toEqual([])
    }
    const described = project.study.technology.map((t) => t.items).join(', ')
    expect(project.stack.filter((name) => !described.includes(name) && name !== 'Apache Airflow' && name !== 'Apache Superset' && name !== 'dbt')).toEqual([])
  })

  it('records each check date in ISO form', () => {
    for (const record of Object.values(records)) expect(record.checkedOn).toMatch(/^\d{4}-\d\d-\d\d$/)
  })
})

/**
 * Skills in a few plain categories. No proficiency scores. List only skills
 * used in coursework, work or the featured projects.
 */
export interface SkillGroup {
  category: string
  skills: string[]
  /** Where the skills have been used. */
  context: string
}

export const skillGroups: SkillGroup[] = [
  {
    category: 'Programming',
    skills: ['Python', 'SQL', 'JavaScript', 'TypeScript'],
    context: 'The featured projects and this site.',
  },
  {
    category: 'Software development',
    skills: ['React', 'FastAPI', 'REST APIs', 'Application testing'],
    context: 'The PharmaCortex, Music City Jersey and MediBridge applications.',
  },
  {
    category: 'Data engineering',
    skills: ['PostgreSQL', 'ETL', 'Data modeling', 'dbt', 'Apache Airflow', 'Business intelligence (Apache Superset)'],
    context: 'DataFlowFoundry’s pipeline, warehouse and dashboards.',
  },
  {
    category: 'AI and machine learning',
    skills: ['Demand forecasting', 'Model evaluation', 'Local language models', 'Tool-based answer verification'],
    context: 'PharmaCortex, on synthetic data.',
  },
  {
    category: 'Healthcare technology',
    skills: ['HL7 v2', 'FHIR', 'Healthcare information systems', 'Epic Willow (daily user)'],
    context: 'MediBridge, and daily pharmacy work.',
  },
  {
    category: 'Supporting development tools',
    skills: ['Git', 'GitHub', 'GitHub Actions', 'Docker', 'Automated testing'],
    context: 'How the projects are built, tested and run.',
  },
]

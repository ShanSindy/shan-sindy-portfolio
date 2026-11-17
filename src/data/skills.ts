import { Database, FlaskConical, MonitorSmartphone, Server, ShieldCheck, Workflow } from 'lucide-react'
import type { ComponentType } from 'react'

/**
 * Skills grouped by engineering discipline.
 * `context` says where each group has been applied. No proficiency scores.
 */
export interface SkillGroup {
  discipline: string
  icon: ComponentType<{ className?: string }>
  skills: string[]
  context: string
}

export const skillGroups: SkillGroup[] = [
  {
    discipline: 'Backend and APIs',
    icon: Server,
    skills: ['Python', 'FastAPI', 'REST APIs'],
    context:
      'MediBridge’s service layer: resource endpoints, request validation and consistent error responses.',
  },
  {
    discipline: 'Data and databases',
    icon: Database,
    skills: ['SQL', 'PostgreSQL'],
    context:
      'Schema design through SQL migrations, with foreign keys, unique constraints and an exclusion constraint for scheduling.',
  },
  {
    discipline: 'Healthcare interoperability',
    icon: Workflow,
    skills: ['HL7 v2', 'FHIR', 'Epic Willow (daily user)'],
    context:
      'HL7 v2 ADT parsing and acknowledgments and FHIR R4 resources in MediBridge. Epic Willow experience comes from daily pharmacy work.',
  },
  {
    discipline: 'Security',
    icon: ShieldCheck,
    skills: ['JWT authentication', 'Role-based access control'],
    context:
      'Token-based sign-in, hashed passwords, permission checks on each route and audit logging in MediBridge.',
  },
  {
    discipline: 'Frontend',
    icon: MonitorSmartphone,
    skills: ['React', 'TypeScript', 'JavaScript'],
    context:
      'The MediBridge dashboard and this site: typed components, service layers and responsive layouts.',
  },
  {
    discipline: 'Testing and delivery',
    icon: FlaskConical,
    skills: ['Automated testing', 'Git', 'GitHub Actions'],
    context:
      'Backend and front-end test suites, with a CI workflow that runs tests against a PostgreSQL service container.',
  },
]

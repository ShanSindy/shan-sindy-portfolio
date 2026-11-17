/**
 * Experience and education.
 * Add `points` only for things that are true and that you are happy to
 * discuss in an interview. An entry with no points renders as a compact row.
 */

export interface ExperienceEntry {
  role: string
  organization: string
  period: string
  /** Machine-readable start for <time>, e.g. 2026-01 */
  start: string
  current?: boolean
  points: string[]
  award?: { title: string; date: string }
}

export interface EducationEntry {
  credential: string
  institution?: string
  date: string
  status: 'Completed' | 'Planned'
}

export const experience: ExperienceEntry[] = [
  {
    role: 'Pharmacy Technician',
    organization: 'Vanderbilt University Medical Center',
    period: 'January 2026 – Present',
    start: '2026-01',
    current: true,
    points: ['Use Epic Willow, Epic’s pharmacy application, every day as part of pharmacy operations.'],
    award: {
      title: 'Monroe Carell Jr. Children’s Hospital at Vanderbilt Pharmacy Credo Award',
      date: 'October 2026',
    },
  },
  {
    role: 'Team Lead',
    organization: 'Metropolis Technologies',
    period: 'November 2023 – August 2025',
    start: '2023-11',
    // TODO(Shan): add one or two factual points about this role
    // (team size, responsibilities) if you would like more detail here.
    points: [],
  },
]

export const education: EducationEntry[] = [
  {
    credential: 'M.S. Information Systems',
    date: 'Planned start: January 2027',
    status: 'Planned',
  },
  {
    credential: 'B.S. Computer Science',
    institution: 'Middle Tennessee State University',
    date: 'May 2026',
    status: 'Completed',
  },
]

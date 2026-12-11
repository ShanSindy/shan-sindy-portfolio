/**
 * Experience and education.
 * Add `summary`, `points` and `tags` only for things that are true and that
 * you are happy to discuss in an interview. Optional fields that are left out
 * render nothing.
 */

export interface ExperienceEntry {
  role: string
  organization: string
  period: string
  /** Machine-readable start for <time>, e.g. 2026-01 */
  start: string
  current?: boolean
  /** Optional one-sentence summary shown under the role. */
  summary?: string
  points: string[]
  /** Optional short, non-interactive skill tags. */
  tags?: string[]
  award?: { title: string; date: string }
}

export interface EducationEntry {
  credential: string
  institution?: string
  date?: string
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
    summary:
      'Led technology-enabled parking operations, combining transaction data auditing, financial reconciliation, technical troubleshooting, and team leadership to support accurate records and reliable daily operations.',
    points: [
      'Conducted overnight audits, verifying financial and transaction totals, reconciling them against payment reports, reviewing transaction dashboards, and using spreadsheets to verify data accuracy.',
      'Investigated and corrected transaction discrepancies across software systems and portals, escalated unresolved issues, prepared overnight audit reports, and contributed to operational reports.',
      'Troubleshot parking systems and digital payment issues, resolving customer-facing technology problems and handling escalated customer issues.',
      'Supervised daily operations, trained new employees, delegated responsibilities, and coordinated team workflows.',
    ],
    tags: [
      'Data Auditing',
      'Transaction Reconciliation',
      'Data Integrity',
      'Operational Reporting',
      'Technical Troubleshooting',
      'Team Leadership',
    ],
  },
]

export const education: EducationEntry[] = [
  {
    credential: 'B.S. Computer Science',
    institution: 'Middle Tennessee State University',
    date: 'May 2026',
    status: 'Completed',
  },
  {
    credential: 'Graduate studies',
    date: 'Spring 2027',
    status: 'Planned',
  },
]

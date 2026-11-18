/**
 * MediBridge case study content.
 * Every claim below is taken from the public repository. If the project
 * changes, update this file so the site stays accurate.
 */

export interface CaseStudySection {
  id: string
  title: string
  summary: string
  points: string[]
}

export interface DesignDecision {
  title: string
  body: string
}

export const medibridge = {
  name: 'MediBridge Healthcare Platform',
  kind: 'Personal project',
  repoUrl: 'https://github.com/ShanSindy/medibridge-healthcare-platform',
  tagline:
    'A healthcare integration platform that simulates secure patient data exchange between healthcare systems.',
  overview:
    'Healthcare systems rarely speak the same language. One sends pipe-delimited HL7 v2 messages, another expects FHIR resources over REST, and both need to know exactly who touched which record. MediBridge is my working model of that problem: one PostgreSQL database behind a FastAPI service that accepts HL7 v2 admissions data, serves the same records as FHIR R4, and puts every route behind authentication and role checks.',

  /** Headline points for the showcase card. Details follow in the case study. */
  highlights: [
    'REST API built with FastAPI and Python',
    'PostgreSQL data model managed with SQL migrations',
    'HL7 v2 message intake and FHIR R4 resources',
    'JWT authentication with role-based permissions',
    'React and TypeScript dashboard',
  ],

  /** Core technologies, shown first and emphasised. */
  coreStack: ['FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'HL7 v2', 'FHIR R4', 'JWT'],

  stack: [
    'Python',
    'FastAPI',
    'PostgreSQL',
    'SQL migrations',
    'HL7 v2',
    'FHIR R4',
    'JWT',
    'RBAC',
    'pytest',
    'React',
    'TypeScript',
    'Tailwind CSS',
    'Vitest',
    'GitHub Actions',
  ],

  sections: [
    {
      id: 'data',
      title: 'Healthcare data and PostgreSQL',
      summary:
        'A relational model for patients, providers, appointments, users and message history, built up through numbered SQL migrations.',
      points: [
        'Plain SQL migration files, applied in order by a migration script, define the schema.',
        'Patient identifiers live in their own table and are unique per identifier system, so one patient can carry several identifiers such as an MRN.',
        'A PostgreSQL exclusion constraint stops a provider from being double-booked for overlapping scheduled appointments.',
      ],
    },
    {
      id: 'api',
      title: 'REST API',
      summary:
        'A FastAPI service exposing patients, providers, appointments, authentication and audit logs.',
      points: [
        'Create, read, update and delete endpoints for patients and providers, plus scheduling, updating and cancelling appointments.',
        'Request bodies are validated with Pydantic models before they reach the database.',
        'A health endpoint and a paginated, admin-only audit log endpoint support operations.',
      ],
    },
    {
      id: 'interop',
      title: 'HL7 v2 and FHIR integration',
      summary:
        'Inbound HL7 v2 messages and outbound FHIR R4 resources, both backed by the same patient data.',
      points: [
        'Parses HL7 v2 ADT^A04 and ADT^A08 messages, validating the MSH and PID segments and extracting patient demographics.',
        'Replies with HL7 acknowledgments (AA, AE or AR) and tracks each message by sender and control ID so a resent message is not processed twice.',
        'Serves FHIR R4 Patient, Practitioner and PractitionerRole resources with search parameters and paging, returns OperationOutcome on errors, and publishes a CapabilityStatement.',
      ],
    },
    {
      id: 'security',
      title: 'Security and access control',
      summary: 'Authentication, authorization and auditing are part of the core design.',
      points: [
        'Passwords are hashed with Argon2id. Logins issue signed JWT access tokens that expire.',
        'Four roles (admin, clinician, scheduler and viewer) map to named permissions such as patients:read and appointments:write in one central table.',
        'Each protected route declares the permission it requires, and changes to patient records are written to an audit log.',
      ],
    },
    {
      id: 'dashboard',
      title: 'React dashboard',
      summary:
        'A React and TypeScript front end for working with the platform, built with Vite and Tailwind CSS.',
      points: [
        'Pages for an overview, patients, providers, appointments, HL7 integration, a FHIR explorer, audit logs and settings.',
        'A typed service layer handles API calls and sign-in, with mappers that convert API responses into UI models.',
        'Reusable UI components for tables, cards, forms, charts and loading or error states.',
      ],
    },
    {
      id: 'quality',
      title: 'Testing and CI',
      summary: 'Automated tests cover the backend and the front end, and run on every push.',
      points: [
        'pytest suites cover authentication, role authorization, HL7 parsing and acknowledgments, FHIR endpoints, appointments and auditing.',
        'Vitest unit tests cover front-end services, mappers and filters.',
        'A GitHub Actions workflow starts a PostgreSQL service container, applies the migrations and runs the backend test suite on pushes and pull requests to main.',
      ],
    },
  ] satisfies CaseStudySection[],

  decisions: [
    {
      title: 'Let the database enforce scheduling rules',
      body: 'Application checks alone can race when two requests arrive together. The no-overlap rule for provider appointments is an exclusion constraint in PostgreSQL, so it holds no matter which code path writes the row.',
    },
    {
      title: 'Make HL7 intake safe to retry',
      body: 'Interfaces resend messages. MediBridge records the sending application, facility and message control ID, and recognises a message it has already processed.',
    },
    {
      title: 'Keep permissions in one place',
      body: 'Roles are never checked ad hoc inside handlers. A single permissions table maps each named permission to the roles that hold it, which makes access rules easy to read, test and change.',
    },
  ] satisfies DesignDecision[],

  /** Real excerpt from migrations/005_prevent_appointment_overlaps.sql. */
  codeSample: {
    caption: 'migrations/005_prevent_appointment_overlaps.sql',
    code: `-- Prevent overlapping scheduled appointments
-- for the same provider.
ALTER TABLE appointments
ADD CONSTRAINT appointments_no_provider_overlap
EXCLUDE USING gist (
    provider_id WITH =,
    tstzrange(starts_at, ends_at, '[)') WITH &&
)
WHERE (status = 'scheduled');`,
  },
} as const

/**
 * Content for the illustrative dashboard preview. Page names, the message
 * pipeline, roles and permissions mirror the repository (frontend/src/routes.ts,
 * hl7_service.py, permissions.py). The HL7 message itself is synthetic and was
 * written for this site. The preview is a drawing, not a screenshot.
 */
export const dashboardPreview = {
  caption:
    'Illustrative preview drawn for this site from the project’s real pages, message flow and role permissions. Synthetic data. Not a screenshot.',
  nav: [
    { section: 'Workspace', items: ['Dashboard'] },
    { section: 'Clinical', items: ['Patients', 'Providers', 'Appointments'] },
    { section: 'Integrations', items: ['FHIR Explorer', 'HL7 Integration'] },
    { section: 'Administration', items: ['Audit Logs', 'Settings'] },
  ],
  activeItem: 'HL7 Integration',
  page: {
    title: 'HL7 v2 integration',
    description: 'Inbound HL7 v2 ADT message processing and acknowledgements.',
  },
  pipeline: ['Receive', 'Validate MSH + PID', 'Check control ID', 'Store patient', 'Send ACK'],
  message: [
    'MSH|^~\\&|REGISTRATION|DEMO_CLINIC|MEDIBRIDGE|DEMO|20260114093000||ADT^A04|MSG00001|P|2.5',
    'PID|1||MRN-10042||DOE^JANE||19900412|F',
  ],
  ack: 'MSA|AA|MSG00001',
  roles: ['admin', 'clinician', 'scheduler', 'viewer'],
  /** For each resource: which roles can read, and which can write. */
  permissions: [
    { resource: 'patients', read: ['admin', 'clinician', 'scheduler'], write: ['admin', 'clinician'] },
    { resource: 'providers', read: ['admin', 'clinician', 'scheduler', 'viewer'], write: ['admin'] },
    { resource: 'appointments', read: ['admin', 'clinician', 'scheduler'], write: ['admin', 'scheduler'] },
    { resource: 'audit logs', read: ['admin'], write: [] },
  ],
} as const

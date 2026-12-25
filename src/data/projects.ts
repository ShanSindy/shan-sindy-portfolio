/**
 * Featured projects. The homepage cards and each case study page are built
 * from this list, so a new finished project is one more entry (plus an HTML
 * page under projects/<slug>/ and its line in vite.config.ts).
 *
 * Every claim is taken from the project's public repository and its own
 * documentation. Screenshots were captured from the running local demos,
 * which use synthetic data. If a project changes, update this file.
 */
import dffAirflow1440 from '../assets/images/projects/dataflowfoundry-airflow-1440.webp'
import dffAirflow800 from '../assets/images/projects/dataflowfoundry-airflow-800.webp'
import dffOperations1440 from '../assets/images/projects/dataflowfoundry-operations-1440.webp'
import dffOperations800 from '../assets/images/projects/dataflowfoundry-operations-800.webp'
import dffOverview1440 from '../assets/images/projects/dataflowfoundry-overview-1440.webp'
import dffOverview800 from '../assets/images/projects/dataflowfoundry-overview-800.webp'
import mbAppointments1440 from '../assets/images/projects/medibridge-appointments-1440.webp'
import mbAppointments800 from '../assets/images/projects/medibridge-appointments-800.webp'
import mbDashboard1440 from '../assets/images/projects/medibridge-dashboard-1440.webp'
import mbDashboard800 from '../assets/images/projects/medibridge-dashboard-800.webp'
import mbFhir1440 from '../assets/images/projects/medibridge-fhir-1440.webp'
import mbFhir800 from '../assets/images/projects/medibridge-fhir-800.webp'

export interface Screenshot {
  src: string
  srcSet: string
  /** Intrinsic size of `src`, so the layout never shifts. */
  width: number
  height: number
  alt: string
  caption: string
}

export interface Titled {
  title: string
  body: string
}

export interface Project {
  slug: 'medibridge' | 'dataflowfoundry'
  name: string
  area: string
  /** Picks the project's accent colour (see index.css). */
  accent: 'medibridge' | 'dataflowfoundry'
  summary: string
  /** Short points for the homepage. */
  highlights: string[]
  /** Short technology list for the homepage. */
  stack: string[]
  repoUrl: string
  cover: Screenshot
  study: {
    overview: string
    problem: string
    capabilities: string[]
    technology: { group: string; items: string }[]
    /** The path data takes, in order. */
    architecture: Titled[]
    decisions: Titled[]
    screenshots: Screenshot[]
    verification: string[]
    limitations: string[]
  }
}

const shot = (
  large: string,
  small: string,
  alt: string,
  caption: string,
  [width, height]: [number, number] = [1440, 900],
): Screenshot => ({
  src: large,
  srcSet: `${small} 800w, ${large} ${width}w`,
  width,
  height,
  alt,
  caption,
})

export const casePath = (slug: Project['slug']) => `/projects/${slug}/`

const mbDashboard = shot(
  mbDashboard1440,
  mbDashboard800,
  'MediBridge dashboard showing counts of synthetic patients, providers, appointments and HL7 messages',
  'Dashboard, signed in as an administrator. All records are synthetic.',
)

const dffOverview = shot(
  dffOverview1440,
  dffOverview800,
  'Apache Superset executive overview with net sales, revenue, orders and a daily sales chart',
  'Executive overview dashboard in Apache Superset, built on synthetic retail data.',
  [1425, 832],
)

export const projects: Project[] = [
  {
    slug: 'medibridge',
    name: 'MediBridge',
    area: 'Healthcare software engineering',
    accent: 'medibridge',
    summary:
      'A personal project that models how healthcare systems exchange patient information, using synthetic data only. It accepts HL7 v2 registration messages, manages patients, providers and appointments, and serves records as FHIR R4.',
    highlights: [
      'Patient, provider and appointment management',
      'HL7 v2 intake and FHIR R4 resources',
      'Role-based access control',
      'Runs locally with Docker Compose',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript'],
    repoUrl: 'https://github.com/ShanSindy/medibridge-healthcare-platform',
    cover: mbDashboard,
    study: {
      overview:
        'MediBridge is a healthcare interoperability and clinical-operations simulation: a FastAPI and PostgreSQL backend with a React dashboard. It is a learning and portfolio project, not a clinical system.',
      problem:
        'Hospital systems share patient information in more than one way. Registration systems typically send HL7 v2 event messages, while newer applications read data through FHIR APIs. MediBridge models a small service between the two, with one set of records and one set of access rules.',
      capabilities: [
        'Create, update, search and remove patient and provider records through a REST API.',
        'Book, reschedule and cancel appointments; overlapping appointments for a provider are rejected.',
        'Accept HL7 v2 ADT^A04 and ADT^A08 messages, detect duplicates and return acknowledgments.',
        'Serve FHIR R4 Patient, Practitioner and PractitionerRole resources with search and paging.',
        'Sign in with four roles, each limited to its own permissions.',
        'Work with the records in a responsive React dashboard, where each role sees what it is allowed to.',
      ],
      technology: [
        { group: 'Backend', items: 'Python, FastAPI, Pydantic' },
        { group: 'Data', items: 'PostgreSQL, SQL migrations, SQLAlchemy Core' },
        { group: 'Frontend', items: 'React, TypeScript, Vite, Tailwind CSS' },
        { group: 'Quality and delivery', items: 'pytest, Vitest, GitHub Actions, Docker Compose' },
      ],
      architecture: [
        {
          title: 'Clients',
          body: 'The React dashboard, API clients and a simulated HL7 v2 sender call the API over HTTP.',
        },
        {
          title: 'FastAPI service',
          body: 'Authentication and permission checks run before each protected operation; the routes then use service modules or their own SQL.',
        },
        {
          title: 'PostgreSQL',
          body: 'Stores patients, providers, appointments, users, message history and audit events, with its schema defined by SQL migrations.',
        },
      ],
      decisions: [
        {
          title: 'Let the database enforce scheduling rules',
          body: 'Two requests arriving together can both pass an application check. The no-overlap rule for provider appointments is a PostgreSQL exclusion constraint, so it holds for every code path.',
        },
        {
          title: 'Make message intake safe to retry',
          body: 'Interfaces resend messages. MediBridge records the sending application, facility and control ID, and recognises a message it has already processed.',
        },
        {
          title: 'Keep permissions in one place',
          body: 'A single mapping in code links each named permission to the roles that hold it, which makes access rules easy to read, test and change.',
        },
      ],
      screenshots: [
        mbDashboard,
        shot(
          mbAppointments1440,
          mbAppointments800,
          'MediBridge appointment schedule listing synthetic patients, providers, reasons and statuses',
          'Appointment schedule with filtering, booking and rescheduling.',
        ),
        shot(
          mbFhir1440,
          mbFhir800,
          'MediBridge FHIR Explorer showing synthetic Patient resources',
          'Read-only FHIR Explorer over the project’s FHIR API.',
        ),
      ],
      verification: [
        'Automated pytest and Vitest suites run in GitHub Actions on pull requests and on main, with linting and dependency audits.',
        'At commit 37f1da6 (10 December 2026) CI ran 3,622 automated tests: 2,570 backend (3 skipped) and 1,052 frontend. Backend line and branch coverage was 96.9%, measured across the application and safety code.',
        'Backend tests run against a real PostgreSQL service.',
        'The Docker Compose setup was verified from a fresh start on Windows with a synthetic database.',
      ],
      limitations: [
        'Synthetic data only. It has not been certified for clinical use or assessed for HIPAA compliance.',
        'Not tested with live hospital or EHR systems, and it claims no HL7 v2 or FHIR conformance.',
        'HL7 messages arrive over HTTP, not MLLP. FHIR support is read and search only.',
        'Reads and sign-ins are not audited.',
        'Local demonstration only: no TLS and no independent security review.',
      ],
    },
  },
  {
    slug: 'dataflowfoundry',
    name: 'DataFlowFoundry',
    area: 'Data engineering and analytics',
    accent: 'dataflowfoundry',
    summary:
      'A personal retail and logistics data project that turns synthetic operational files into checked analytical tables and business dashboards. Bad rows are quarantined, and totals are reconciled against the source files.',
    highlights: [
      'Batch and incremental loading without duplicates',
      'Data validation and quarantine',
      'dbt dimensional model with data tests',
      'Airflow pipeline and five Superset dashboards',
    ],
    stack: ['Python', 'PostgreSQL', 'dbt', 'Apache Airflow', 'Apache Superset'],
    repoUrl: 'https://github.com/ShanSindy/dataflowfoundry',
    cover: dffOverview,
    study: {
      overview:
        'DataFlowFoundry is a single-machine batch data platform for a fictional multi-region retailer: generated source files, ingestion with quality rules, a dimensional warehouse, orchestration and dashboards. All data is synthetic.',
      problem:
        'A retailer’s sales, inventory and shipping files arrive in batches, sometimes late, repeated or wrong. Business reports are only useful if each delivery is loaded once, bad rows are set aside with a reason, and the totals can be traced back to the files.',
      capabilities: [
        'Generate repeatable synthetic data, including injected defects.',
        'Load each delivery completely or not at all, and only once.',
        'Validate every row and quarantine failures with the rule that rejected them.',
        'Model six fact tables and a type 2 product dimension with dbt, tested on every build.',
        'Orchestrate ingest, transform and reconcile steps with Airflow, retrying temporary failures.',
        'Answer sales, product, inventory, fulfillment and data-quality questions in five dashboards with 32 charts.',
      ],
      technology: [
        { group: 'Pipeline', items: 'Python' },
        { group: 'Warehouse', items: 'PostgreSQL, dbt Core' },
        { group: 'Orchestration and BI', items: 'Apache Airflow, Apache Superset' },
        { group: 'Quality and delivery', items: 'Automated tests, GitHub Actions, Docker Compose' },
      ],
      architecture: [
        {
          title: 'Verify and keep raw files',
          body: 'Each delivery is checked against its manifest and checksums before anything is loaded.',
        },
        {
          title: 'Validate and stage',
          body: 'Rows that pass go to staging tables; the rest are quarantined with a reason.',
        },
        {
          title: 'Transform with dbt',
          body: 'Staging data becomes dimensions, facts and summary tables, with data tests.',
        },
        {
          title: 'Reconcile and report',
          body: 'Totals are recomputed from the files and compared before Superset reads the results through a read-only login.',
        },
      ],
      decisions: [
        {
          title: 'Idempotent, all-or-nothing loads',
          body: 'Running the same load again changes nothing, so recovery from an interrupted run is simply running it again.',
        },
        {
          title: 'Check totals with a second implementation',
          body: 'Reconciliation recomputes key figures straight from the source files, so a mistake in the warehouse logic does not check itself.',
        },
        {
          title: 'Measure before tuning',
          body: 'Query plans showed that PostgreSQL’s just-in-time compiler and an unfiltered view made incremental builds slow; both were changed and re-measured. On 3.86 million rows, an incremental build went from 17.2 to 11.8 seconds.',
        },
      ],
      screenshots: [
        dffOverview,
        shot(
          dffOperations1440,
          dffOperations800,
          'Superset data operations dashboard showing accepted and rejected rows and rejection rules',
          'Data operations: accepted and rejected rows, and which rules rejected them.',
          [1425, 832],
        ),
        shot(
          dffAirflow1440,
          dffAirflow800,
          'Apache Airflow view of the pipeline with check, ingest, transform and reconcile tasks all successful',
          'Airflow pipeline run. Its long duration is the computer sleeping mid-run; the retry confirmed the load and the pipeline continued.',
          [1440, 718],
        ),
      ],
      verification: [
        'An end-to-end run from a fresh clone passed all 25 checks (11 December 2026).',
        'It loaded about 1.08 million rows, rejected all 1,199 injected defects, and a repeat run duplicated nothing.',
        'A backup was restored into a separate environment and verified.',
        'After the computer slept during a run, Airflow retried and recovered with no manual step.',
        'The test suite has 203 tests at 97% coverage, and the pipeline reconciles 10 totals between source and warehouse.',
        'Incremental build time fell from 17.2 s to 11.8 s on the 3.86-million-row profile (median of three runs).',
        'These checks were run by the author; they are not an independent review.',
      ],
      limitations: [
        'One machine, local access only, batch processing and synthetic data. It is not a production system.',
        'No TLS and secrets are local files. The Superset 6.1.0 image still has unresolved critical and high advisories, mostly in libraries it pins, so it is kept to local access.',
        'An incremental build still costs most of a full rebuild.',
        'CI runs the pipeline once on a tiny dataset; it does not render dashboards, run the Airflow scheduler or test recovery.',
        'No independent code or security review.',
      ],
    },
  },
]

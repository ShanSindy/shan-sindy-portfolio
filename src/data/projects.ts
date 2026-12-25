/**
 * Featured projects. The homepage cards and each case study page are built
 * from this list, so a new finished project is one more entry (plus an HTML
 * page under projects/<slug>/ and its line in vite.config.ts).
 *
 * Every claim is taken from the project's repository and its own
 * documentation. Screenshots show synthetic data only. A private project has
 * no repository link and no screenshots. If a project changes, update this file.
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
import pcForecast1440 from '../assets/images/projects/pharmacortex-forecast-1440.webp'
import pcForecast800 from '../assets/images/projects/pharmacortex-forecast-800.webp'
import pcOverview1440 from '../assets/images/projects/pharmacortex-overview-1440.webp'
import pcOverview800 from '../assets/images/projects/pharmacortex-overview-800.webp'
import pcRisks1440 from '../assets/images/projects/pharmacortex-risks-1440.webp'
import pcRisks800 from '../assets/images/projects/pharmacortex-risks-800.webp'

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
  slug: 'pharmacortex' | 'music-city-jersey' | 'medibridge' | 'dataflowfoundry'
  name: string
  area: string
  /** Picks the project's accent colour (see index.css). */
  accent: Project['slug']
  summary: string
  /** Short points for the homepage. */
  highlights: string[]
  /** Short technology list for the homepage. */
  stack: string[]
  /** Absent for a private repository; the page then says so. */
  repoUrl?: string
  /** Absent when there is no publishable screenshot; a diagram is shown. */
  cover?: Screenshot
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

const pcOverview = shot(
  pcOverview1440,
  pcOverview800,
  'PharmaCortex overview listing stockout, expiry and anomaly alerts for synthetic medications',
  'Overview of current alerts. Medications and locations are synthetic.',
)

const pcForecast = shot(
  pcForecast1440,
  pcForecast800,
  'PharmaCortex demand chart with a seven-day forecast, its 80% interval and stated limitations',
  'Demand history, forecast, interval and the stated limits of the evidence.',
  [1440, 1114],
)

export const projects: Project[] = [
  {
    slug: 'pharmacortex',
    name: 'PharmaCortex',
    area: 'Demand forecasting and decision support',
    accent: 'pharmacortex',
    summary:
      'A prototype for pharmacy inventory decisions on synthetic data. It forecasts demand, estimates stockout and expiry risk, and proposes replenishment that a person must accept or reject.',
    highlights: [
      'Demand forecasts with 80% intervals',
      'Stockout, expiry and anomaly detection',
      'Advisory recommendations with an audit log',
      'Optional local-model assistant, experimental and off by default',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript'],
    repoUrl: 'https://github.com/ShanSindy/pharmacortex',
    cover: pcForecast,
    study: {
      overview:
        'PharmaCortex is a local, single-machine prototype for pharmacy inventory operations. It uses synthetic data only, gives advice only, and is not a medical device.',
      problem:
        'A pharmacy has to hold enough of each medication without letting stock expire, often with demand that is small and irregular. The goal is to show the risk, how uncertain it is, and leave the decision to a person.',
      capabilities: [
        'Forecast demand per medication and location, with a prediction interval.',
        'Estimate the probability of a stockout within seven days by simulation, and flag lots likely to expire.',
        'Detect unusual demand.',
        'Propose replenishment quantities with a structured explanation; an analyst accepts or rejects each one with a note.',
        'Sign in with viewer, analyst and admin roles, with an append-only audit log.',
        'Compare forecasting models in a registry with a promotion gate.',
        'Optionally ask a local language model questions, using read-only tools.',
      ],
      technology: [
        { group: 'Backend', items: 'Python, FastAPI, SQLAlchemy, Alembic' },
        { group: 'Data', items: 'PostgreSQL' },
        { group: 'Frontend', items: 'React, TypeScript' },
        { group: 'AI (optional)', items: 'Local models through Ollama, loopback only' },
        { group: 'Quality and delivery', items: 'pytest, Ruff, Playwright, axe, GitHub Actions' },
      ],
      architecture: [
        { title: 'Synthetic data', body: 'A seeded generator, with ground truth kept apart from what the application observes.' },
        { title: 'Forecast and risk', body: 'Per-category forecasting, then stockout, expiry and anomaly calculations on one read-only snapshot.' },
        { title: 'API and database', body: 'FastAPI and PostgreSQL handle sign-in, roles, the review workflow and the audit log.' },
        { title: 'Person decides', body: 'The React app shows each figure with its evidence. Nothing is ordered automatically.' },
      ],
      decisions: [
        {
          title: 'Keep the numbers deterministic',
          body: 'Figures come from the forecasting and risk code. The language model can only read them through validated tools, and a number it states is checked against the tool results; otherwise a labelled fallback is shown.',
        },
        {
          title: 'Do not let two reviewers overwrite each other',
          body: 'A second decision on the same recommendation is reported as a conflict, and every action is audited.',
        },
        {
          title: 'Keep the evidence with the recommendation',
          body: 'The explanation and data-readiness inputs are stored when a recommendation is created, and are not recomputed with newer data.',
        },
      ],
      screenshots: [
        pcForecast,
        pcOverview,
        shot(
          pcRisks1440,
          pcRisks800,
          'PharmaCortex table of seven-day stockout probabilities with alerts above the threshold',
          'Stockout risk, with the alert threshold marked on each bar.',
          [1440, 1314],
        ),
      ],
      verification: [
        'At commit ab296eb8 (24 December 2026) all five CI jobs passed, on Linux, Windows and macOS.',
        'The Linux backend job ran 1,158 tests (3 skipped) against real PostgreSQL, with 94% line coverage. There were also 79 frontend unit tests and 20 Playwright and axe browser tests.',
        'On held-out synthetic data the seven-day forecast error (WAPE) was 0.138, meaning total absolute error was about 14% of demand.',
        'These are the author’s own checks, not an independent or clinical review.',
      ],
      limitations: [
        'Synthetic data only. Real-world performance is unverified, and no clinical validation or regulatory compliance is claimed.',
        'On the test window, about 1 in 4–5 stockout alerts preceded a real stockout, and intervals under-cover some categories.',
        'The assistant is experimental. With the measured local model, 69.1% to 77.5% of synthetic development cases were answered correctly, which is too low to be a default feature.',
        'Single machine, loopback only: no TLS and no production deployment.',
      ],
    },
  },
  {
    slug: 'music-city-jersey',
    name: 'Music City Jersey',
    area: 'Business systems and financial integrity',
    accent: 'music-city-jersey',
    summary:
      'A private business-management application for a jersey resale business, covering inventory, orders, sales and finances. The code is private; the case study describes the engineering.',
    highlights: [
      'Inventory, sales, preorders and supplier orders',
      'Money held as whole cents; repeated submissions applied only once',
      'Permissions enforced in the API and the database',
      'Encrypted backups with a tested restore',
    ],
    stack: ['TypeScript', 'React', 'Node.js', 'Fastify', 'PostgreSQL'],
    study: {
      overview:
        'Music City Jersey is a private, multi-user web application for running a small jersey business. The repository is private and no screenshots or business data are shown.',
      problem:
        'A small business that tracks stock and money in spreadsheets can sell the same item twice, record a payment twice or lose track of what an item cost. The records need to stay correct when two people work at once or a request is retried.',
      capabilities: [
        'Track a jersey catalog and stock that is on hand, reserved, incoming or damaged.',
        'Record sales, partial payments, refunds and returns.',
        'Manage preorders and supplier orders, including partial receipts.',
        'Generate supplier spreadsheets with embedded pictures and without customer data.',
        'Report revenue, cost of goods, expenses and cash flow.',
        'Import spreadsheets with preview and validation, and take scheduled encrypted backups.',
      ],
      technology: [
        { group: 'Frontend', items: 'React, TypeScript, Vite, Tailwind CSS' },
        { group: 'Backend', items: 'Node.js, Fastify, Zod' },
        { group: 'Data', items: 'PostgreSQL with row-level security' },
        { group: 'Quality and delivery', items: 'Vitest, Playwright, axe, GitHub Actions' },
      ],
      architecture: [
        { title: 'Web application', body: 'A responsive React client for desktop and phone.' },
        { title: 'API', body: 'Validates every request, checks the signed-in partner’s permissions and serves uploads only to authorized users.' },
        { title: 'PostgreSQL', body: 'Holds the authoritative records, with constraints and row-level security under a limited database role.' },
        { title: 'Encrypted backups', body: 'Scheduled backups are encrypted, and a restore is verified by a drill.' },
      ],
      decisions: [
        {
          title: 'Make overselling impossible in the database',
          body: 'Stock changes are conditional updates backed by check constraints, so two sales arriving together cannot both take the last item.',
        },
        {
          title: 'Make retries safe',
          body: 'Sales, payments, receipts and imports carry an idempotency key, so a request repeated after a lost response is not applied twice.',
        },
        {
          title: 'Never use floating point for money',
          body: 'Amounts are whole cents, and finalized records are corrected with refunds, returns and adjustments instead of edits.',
        },
      ],
      screenshots: [],
      verification: [
        'At commit f0328f9 (23 December 2026), CI on main passed 1,118 unit and database tests (4 skipped), 41 browser tests (6 skipped) and all 43 backup-drill checks.',
        'The browser tests include user journeys with axe accessibility checks.',
        'These are the author’s own checks on synthetic data, not an independent audit.',
      ],
      limitations: [
        'Not deployed. It has not been through real-data use, physical-phone testing or formal acceptance.',
        'It is not certified accounting, tax or compliance software.',
        'Scheduled backups are implemented and tested on synthetic data, but not yet set up for real use.',
        'This page is a summary: some merged features, including an experimental assistant that is off by default, and all unmerged work are left out.',
      ],
    },
  },
  {
    slug: 'medibridge',
    name: 'MediBridge',
    area: 'Healthcare interoperability',
    accent: 'medibridge',
    summary:
      'A personal project that models how healthcare systems exchange patient information, using synthetic data only. It accepts HL7 v2 registration messages, manages patients, providers and appointments, and serves records as FHIR R4.',
    highlights: [
      'HL7 v2 ADT intake with duplicate detection',
      'FHIR R4 read and search API',
      'Overlapping appointments blocked by a database constraint',
      'Four roles, each with its own permissions',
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
          body: 'Interfaces resend messages. MediBridge records the sending application, facility and control ID, and recognizes a message it has already processed.',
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
      'About 1.08 million rows loaded; all 1,199 injected defects rejected',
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

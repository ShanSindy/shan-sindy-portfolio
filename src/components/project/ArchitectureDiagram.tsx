interface NodeProps {
  kicker: string
  title: string
  detail: string
}

function Node({ kicker, title, detail }: NodeProps) {
  return (
    <div className="rounded-xl border border-line bg-sunken/50 p-4">
      <p className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">{kicker}</p>
      <p className="mt-1.5 text-sm font-medium text-ink">{title}</p>
      <p className="mt-1 font-mono text-xs leading-5 text-muted">{detail}</p>
    </div>
  )
}

function Connector({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-1" aria-hidden="true">
      <span className="h-4 w-px bg-gradient-to-b from-transparent to-accent/60" />
      <span className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">{label}</span>
      <span className="h-4 w-px bg-gradient-to-b from-accent/60 to-transparent" />
    </div>
  )
}

/**
 * MediBridge architecture as three tiers. Built from HTML so it stays crisp,
 * themes with the site and reads sensibly to assistive technology.
 */
export function ArchitectureDiagram() {
  return (
    <figure className="glass rounded-2xl p-5 sm:p-6">
      <figcaption className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
        Architecture
      </figcaption>

      <div className="mt-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <Node kicker="Inbound" title="HL7 v2 sender" detail="ADT^A04 · ADT^A08" />
          <Node kicker="Client" title="FHIR consumer" detail="Patient · Practitioner · PractitionerRole" />
          <Node kicker="Client" title="React dashboard" detail="TypeScript · Vite · Tailwind" />
        </div>

        <Connector label="HTTPS · JSON · HL7" />

        <div className="rounded-xl border border-accent/40 bg-accent/10 p-4 shadow-[0_0_30px_-12px_var(--glow)]">
          <p className="font-mono text-[11px] tracking-[0.14em] text-accent uppercase">Service</p>
          <p className="mt-1.5 text-sm font-medium text-ink">FastAPI application</p>
          <ul className="mt-3 flex flex-wrap gap-2 font-mono text-xs text-ink">
            {[
              'JWT authentication',
              'Permission checks',
              'Request validation',
              'HL7 parser + ACK',
              'FHIR mapping',
              'Audit logging',
            ].map((item) => (
              <li key={item} className="rounded-md border border-line bg-canvas/50 px-2 py-1">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <Connector label="SQL" />

        <Node
          kicker="Storage"
          title="PostgreSQL"
          detail="patients · patient_identifiers · providers · appointments · users · hl7_messages · audit_logs"
        />
      </div>
    </figure>
  )
}

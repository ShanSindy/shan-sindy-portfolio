import { Check, Minus } from 'lucide-react'
import { dashboardPreview as preview } from '../../data/projects'

function hasRole(list: readonly string[], role: string) {
  return list.includes(role)
}

/**
 * Illustrative MediBridge dashboard, drawn in HTML from real project details:
 * the sidebar pages, the HL7 intake pipeline and the role-permission table.
 * It deliberately shows no counts or charts, because no real figures exist.
 *
 * The drawing is decorative for assistive technology (the figcaption explains
 * it, and the case study below states the same facts in text).
 */
export function DashboardPreview() {
  return (
    <figure className="relative">
      {/* Glow behind the window */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -inset-y-6 rounded-[2rem] bg-accent/10 blur-3xl sm:-inset-6"
      />

      <div
        aria-hidden="true"
        className="glass relative overflow-hidden rounded-2xl border-accent/30 shadow-[0_0_0_1px_var(--glow-soft),0_30px_80px_-30px_var(--glow)]"
      >
        {/* Window chrome */}
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="size-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="size-2.5 rounded-full bg-[#28c840]/80" />
          </span>
          <span className="ml-1 font-mono text-[11px] text-muted">MediBridge · {preview.activeItem}</span>
          <span className="ml-auto rounded-md border border-line px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-accent uppercase">
            Illustrative
          </span>
        </div>

        <div className="flex">
          {/* Sidebar */}
          <div className="hidden w-44 shrink-0 border-r border-line bg-sunken/40 p-3 sm:block">
            <p className="flex items-center gap-2 px-2 pb-3 font-display text-sm font-semibold text-ink">
              <span className="size-2 rounded-full bg-accent shadow-[0_0_8px_var(--glow)]" />
              MediBridge
            </p>
            {preview.nav.map((group) => (
              <div key={group.section} className="mt-2">
                <p className="px-2 pt-1 pb-1 font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                  {group.section}
                </p>
                {group.items.map((item) => (
                  <p
                    key={item}
                    className={`rounded-md px-2 py-1 text-[11px] ${
                      item === preview.activeItem
                        ? 'bg-accent/15 font-medium text-accent'
                        : 'text-muted'
                    }`}
                  >
                    {item}
                  </p>
                ))}
              </div>
            ))}
          </div>

          {/* Main panel */}
          <div className="min-w-0 flex-1 p-4 sm:p-5">
            <p className="font-display text-base font-semibold text-ink">{preview.page.title}</p>
            <p className="mt-0.5 text-[11px] text-muted">{preview.page.description}</p>

            {/* Pipeline */}
            <ol className="mt-4 grid grid-cols-5 gap-1.5">
              {preview.pipeline.map((step, i) => (
                <li key={step} className="min-w-0">
                  <span
                    className="block h-1 animate-step rounded-full border border-accent/40"
                    style={{ animationDelay: `${i * 1.2}s` }}
                  />
                  <span className="mt-1.5 block text-[9px] leading-tight text-muted sm:text-[10px]">
                    {step}
                  </span>
                </li>
              ))}
            </ol>

            {/* Message in / ACK out */}
            <div className="mt-4 grid gap-2.5">
              <div className="min-w-0 rounded-lg border border-line bg-sunken/60 p-3">
                <p className="font-mono text-[9px] tracking-[0.16em] text-accent uppercase">
                  Inbound · ADT^A04
                </p>
                <pre className="mt-1.5 font-mono text-[10px] leading-relaxed break-all whitespace-pre-wrap text-code">
                  {preview.message.join('\n')}
                </pre>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2">
                <p className="font-mono text-[9px] tracking-[0.16em] text-accent uppercase">ACK out</p>
                <p className="font-mono text-[10px] text-code">{preview.ack}</p>
                <p className="ml-auto font-mono text-[9px] text-muted">AA · application accept</p>
              </div>
            </div>

            {/* Role permissions */}
            <div className="mt-4 rounded-lg border border-line">
              <p className="border-b border-line px-3 py-2 font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                Role permissions · read / write
              </p>
              <table className="w-full table-fixed text-[10px]">
                <thead>
                  <tr className="text-muted">
                    <th className="w-[28%] px-3 py-1.5 text-left font-normal" />
                    {preview.roles.map((role) => (
                      <th key={role} className="truncate px-1 py-1.5 text-center font-mono font-normal">
                        {role}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.permissions.map((row) => (
                    <tr key={row.resource} className="border-t border-line">
                      <td className="truncate px-3 py-1.5 text-ink">{row.resource}</td>
                      {preview.roles.map((role) => (
                        <td key={role} className="px-1 py-1.5">
                          <span className="flex items-center justify-center gap-0.5">
                            {hasRole(row.read, role) ? (
                              <Check className="size-3 text-accent" />
                            ) : (
                              <Minus className="size-3 text-muted/50" />
                            )}
                            {hasRole(row.write, role) ? (
                              <Check className="size-3 text-accent" />
                            ) : (
                              <Minus className="size-3 text-muted/50" />
                            )}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <figcaption className="relative mt-3 text-xs text-pretty text-muted">{preview.caption}</figcaption>
    </figure>
  )
}

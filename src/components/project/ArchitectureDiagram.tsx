import type { Titled } from '../../data/projects'

/** The order data takes through a system, as boxes. Stands in for a screenshot. */
export function ArchitectureDiagram({ name, steps, row = false }: { name: string; steps: Titled[]; row?: boolean }) {
  return (
    <figure className="panel rounded-xl p-5 sm:p-6">
      <ol aria-label={`${name} architecture`} className={row ? 'space-y-2 md:flex md:items-center md:space-y-0 md:gap-2' : 'space-y-2'}>
        {steps.map((step, i) => (
          <li key={step.title} className={row ? 'md:flex md:flex-1 md:items-center md:gap-2' : undefined}>
            {i > 0 && (
              <span aria-hidden="true" className={`block pb-2 text-center text-muted ${row ? 'md:-rotate-90 md:pb-0' : ''}`}>
                ↓
              </span>
            )}
            <span className={`block rounded-lg border border-line px-4 py-3 text-center font-medium ${row ? 'md:flex-1' : ''}`}>{step.title}</span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-sm text-muted">{name} architecture. Screens of this private application are not shown.</figcaption>
    </figure>
  )
}

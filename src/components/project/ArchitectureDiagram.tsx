import type { Titled } from '../../data/projects'

/** The order data takes through a system, as boxes. Stands in for a screenshot. */
export function ArchitectureDiagram({ name, steps }: { name: string; steps: Titled[] }) {
  return (
    <figure className="panel rounded-xl p-5 sm:p-6">
      <ol aria-label={`${name} architecture`} className="space-y-2">
        {steps.map((step, i) => (
          <li key={step.title}>
            {i > 0 && (
              <span aria-hidden="true" className="block pb-2 text-center text-muted">
                ↓
              </span>
            )}
            <span className="block rounded-lg border border-line px-4 py-3 text-center font-medium">{step.title}</span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-sm text-muted">Architecture diagram. Screens of this private application are not shown.</figcaption>
    </figure>
  )
}

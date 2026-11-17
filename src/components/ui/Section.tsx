import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

/** Small accent label with a leading rule, used above headings. */
export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`flex items-center gap-3 font-mono text-xs font-medium tracking-[0.2em] text-accent uppercase ${className}`}
    >
      <span aria-hidden="true" className="h-px w-6 bg-accent" />
      {children}
    </p>
  )
}

interface SectionProps {
  id: string
  label: string
  heading: ReactNode
  intro?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Standard page section: an eyebrow label, a display heading and the content.
 * The heading is wired to the <section> with aria-labelledby.
 */
export function Section({ id, label, heading, intro, children, className = '' }: SectionProps) {
  const headingId = `${id}-heading`

  return (
    <section id={id} aria-labelledby={headingId} className={`py-16 sm:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <Eyebrow>{label}</Eyebrow>
          <h2
            id={headingId}
            className="mt-4 max-w-3xl font-display text-3xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-4xl lg:text-[2.75rem]"
          >
            {heading}
          </h2>
          {intro && <p className="mt-4 max-w-2xl text-lg text-pretty text-muted">{intro}</p>}
        </Reveal>
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  )
}

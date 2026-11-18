import { ArrowDown, ArrowUpRight, CircleCheck } from 'lucide-react'
import { medibridge } from '../../data/projects'
import { CaseStudy } from '../project/CaseStudy'
import { DashboardPreview } from '../project/DashboardPreview'
import { ButtonLink } from '../ui/ButtonLink'
import { GitHubIcon } from '../ui/GitHubIcon'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

export function Projects() {
  return (
    <Section
      id="projects"
      label="Featured project"
      heading={medibridge.name}
      intro={medibridge.tagline}
    >
      {/* Showcase: a glowing panel so the project reads as the centrepiece */}
      <div className="relative overflow-hidden rounded-3xl border border-accent/25 bg-accent/[0.03] p-5 shadow-[0_0_90px_-40px_var(--glow)] sm:p-8 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-0 size-[30rem] rounded-full bg-accent/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent"
        />
        <div className="relative grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5 xl:col-span-4">
            <Reveal>
              <p className="inline-flex rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[11px] tracking-[0.14em] text-accent uppercase">
                {medibridge.kind} · HL7 / FHIR
              </p>
            </Reveal>

            <ul className="mt-6 space-y-3">
              {medibridge.highlights.map((item, i) => (
                <li key={item}>
                  <Reveal delay={60 + i * 60} rise={12} className="flex items-start gap-3 text-ink">
                    <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                    <span className="text-pretty">{item}</span>
                  </Reveal>
                </li>
              ))}
            </ul>

            <Reveal delay={360}>
              <h3 className="sr-only">Core technologies</h3>
              <ul className="mt-7 flex flex-wrap gap-2">
                {medibridge.coreStack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-lg border border-accent/30 bg-accent/5 px-2.5 py-1 font-mono text-xs text-accent"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink
                  href={medibridge.repoUrl}
                  external
                  leadingIcon={GitHubIcon}
                  trailingIcon={ArrowUpRight}
                >
                  View on GitHub
                </ButtonLink>
                <ButtonLink href="#case-study" variant="secondary" trailingIcon={ArrowDown}>
                  Read the case study
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          <Reveal delay={120} rise={36} className="min-w-0 lg:col-span-7 xl:col-span-8">
            <DashboardPreview />
          </Reveal>
        </div>
      </div>

      <CaseStudy />
    </Section>
  )
}

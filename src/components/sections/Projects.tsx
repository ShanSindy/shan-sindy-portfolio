import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { casePath, projects, type Project } from '../../data/projects'
import { accentText } from '../ui/accent'
import { ArchitectureDiagram } from '../project/ArchitectureDiagram'
import { ButtonLink } from '../ui/ButtonLink'
import { GitHubIcon } from '../ui/GitHubIcon'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

function ProjectRow({ project, imageFirst }: { project: Project; imageFirst: boolean }) {
  const { cover } = project
  const headingId = `${project.slug}-title`

  return (
    <article aria-labelledby={headingId} className="grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
      <div className={`min-w-0 lg:col-span-7 ${imageFirst ? '' : 'lg:order-2'}`}>
        {cover ? (
          <a href={casePath(project.slug)} className="panel block overflow-hidden rounded-xl">
            <img
              src={cover.src}
              srcSet={cover.srcSet}
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 55vw, 100vw"
              width={cover.width}
              height={cover.height}
              alt={cover.alt}
              loading="lazy"
              decoding="async"
              className="h-auto w-full"
            />
          </a>
        ) : (
          <ArchitectureDiagram name={project.name} steps={project.study.architecture} />
        )}
      </div>

      <div className="lg:col-span-5">
        <p className={`font-mono text-xs tracking-[0.14em] uppercase ${accentText[project.accent]}`}>
          {project.area}
        </p>
        <h3 id={headingId} className="mt-2 font-display text-2xl font-semibold tracking-tight">
          {project.name}
        </h3>
        <p className="mt-3 max-w-[60ch] text-pretty text-muted">{project.summary}</p>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-ink marker:text-muted">
          {project.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          <span className="sr-only">Built with </span>
          {project.stack.join(' · ')}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={casePath(project.slug)} trailingIcon={ArrowRight}>
            Case study<span className="sr-only">: {project.name}</span>
          </ButtonLink>
          {project.repoUrl ? (
            <ButtonLink href={project.repoUrl} variant="secondary" external leadingIcon={GitHubIcon} trailingIcon={ArrowUpRight}>
              Code<span className="sr-only">: {project.name} on GitHub</span>
            </ButtonLink>
          ) : (
            <p className="self-center text-sm text-muted">Private repository</p>
          )}
        </div>
      </div>
    </article>
  )
}

export function Projects() {
  return (
    <Section id="projects" label="Selected work" heading="Projects" intro="Four personal projects, built and tested with synthetic data.">
      <div className="space-y-14 sm:space-y-20">
        {projects.map((project, i) => (
          <Reveal key={project.slug}>
            <ProjectRow project={project} imageFirst={i % 2 === 0} />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

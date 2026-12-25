import { render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import homeHtml from '../../../index.html?raw'
import dffHtml from '../../../projects/dataflowfoundry/index.html?raw'
import mbHtml from '../../../projects/medibridge/index.html?raw'
import mcjHtml from '../../../projects/music-city-jersey/index.html?raw'
import pcHtml from '../../../projects/pharmacortex/index.html?raw'
import { casePath, projects } from '../../data/projects'
import { installIntersectionObserver, installMatchMedia } from '../../test/dom'
import { Projects } from '../sections/Projects'
import { CaseStudyPage } from './CaseStudyPage'

beforeEach(() => {
  installIntersectionObserver()
  installMatchMedia(false)
})

describe('featured projects', () => {
  it('lists each project with its case study and repository links', () => {
    render(<Projects />)
    expect(projects.map((p) => p.name)).toEqual(['PharmaCortex', 'Music City Jersey', 'MediBridge', 'DataFlowFoundry'])
    for (const project of projects) {
      const card = screen.getByRole('article', { name: project.name })
      expect(within(card).getByRole('link', { name: `Case study: ${project.name}` })).toHaveAttribute(
        'href',
        casePath(project.slug),
      )
      if (project.repoUrl) {
        expect(within(card).getByRole('link', { name: new RegExp(`${project.name} on GitHub`) })).toHaveAttribute(
          'href',
          project.repoUrl,
        )
      } else {
        // A private repository is labelled, never linked.
        expect(within(card).getByText('Private repository')).toBeInTheDocument()
        expect(within(card).queryByRole('link', { name: /GitHub/ })).not.toBeInTheDocument()
      }
      if (project.cover) {
        const image = within(card).getByRole('img', { name: project.cover.alt })
        // Declared sizes stop layout shift; the browser tests check them against the files.
        expect(image).toHaveAttribute('width', String(project.cover.width))
        expect(image).toHaveAttribute('height', String(project.cover.height))
      } else {
        expect(within(card).getByRole('list', { name: `${project.name} architecture` })).toBeInTheDocument()
      }
    }
  })

  it.each(projects)('renders the $name case study with every required part', (project) => {
    render(<CaseStudyPage slug={project.slug} />)
    expect(screen.getByRole('heading', { level: 1, name: project.name })).toBeInTheDocument()
    for (const name of [
      'The problem',
      'What it does',
      'How it fits together',
      'Technology',
      'Engineering decisions',
      ...(project.study.screenshots.length > 1 ? ['More screens'] : []),
      'How it was checked',
      'Known limitations',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument()
    }
    for (const shot of project.study.screenshots) {
      expect(screen.getByRole('img', { name: shot.alt })).toBeInTheDocument()
    }
    const code = screen.queryByRole('link', { name: /view the code/i })
    if (project.repoUrl) expect(code).toHaveAttribute('href', project.repoUrl)
    else expect(code).not.toBeInTheDocument()
    // Header links lead back to the homepage sections.
    const nav = screen.getByRole('navigation', { name: 'Primary' })
    expect(within(nav).getByRole('link', { name: 'Skills' })).toHaveAttribute('href', '/#skills')
  })
})

describe('page documents', () => {
  const themeScript = (html: string) =>
    [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1].replace(/\r/g, '')).join()

  it('starts every page with the same theme script, its own title and its own project', () => {
    expect(themeScript(mbHtml)).toBe(themeScript(homeHtml))
    expect(themeScript(dffHtml)).toBe(themeScript(homeHtml))
    expect(mbHtml).toContain('data-project="medibridge"')
    expect(pcHtml).toContain('data-project="pharmacortex"')
    expect(mcjHtml).toContain('data-project="music-city-jersey"')
    for (const html of [pcHtml, mcjHtml]) expect(themeScript(html)).toBe(themeScript(homeHtml))
    expect(dffHtml).toContain('data-project="dataflowfoundry"')
    const title = (html: string) => /<title>([^<]*)<\/title>/.exec(html)?.[1]
    expect(new Set([homeHtml, pcHtml, mcjHtml, mbHtml, dffHtml].map(title)).size).toBe(5)
  })
})

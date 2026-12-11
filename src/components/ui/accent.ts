import type { Project } from '../../data/projects'

/** Class names are written out so Tailwind can find them. */
export const accentText: Record<Project['accent'], string> = {
  medibridge: 'text-medibridge',
  dataflowfoundry: 'text-dataflowfoundry',
}

import { ChartColumn, CodeXml, HeartPulse, ListChecks, Network, Workflow } from 'lucide-react'
import type { ComponentType } from 'react'

export interface FocusArea {
  label: string
  icon: ComponentType<{ className?: string }>
}

/**
 * Fields Shan wants to contribute to in a first professional role. Phrased as
 * areas of work rather than job titles. Shown in the About section.
 */
export const focusAreas: FocusArea[] = [
  { label: 'Healthcare IT & clinical applications', icon: HeartPulse },
  { label: 'Data engineering & integration', icon: Workflow },
  { label: 'Information systems', icon: Network },
  { label: 'Systems analysis', icon: ListChecks },
  { label: 'Software development', icon: CodeXml },
  { label: 'Data analytics', icon: ChartColumn },
]

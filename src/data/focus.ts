import { ChartColumn, Cloud, CodeXml, Database, HeartPulse } from 'lucide-react'
import type { ComponentType } from 'react'

export interface FocusArea {
  label: string
  icon: ComponentType<{ className?: string }>
}

/** The entry-level role types Shan is pursuing. Shown in the hero and About. */
export const focusAreas: FocusArea[] = [
  { label: 'Software Engineering', icon: CodeXml },
  { label: 'Data Engineering', icon: Database },
  { label: 'Healthcare IT', icon: HeartPulse },
  { label: 'Infrastructure', icon: ChartColumn },
  { label: 'DevOps', icon: Cloud },
]

import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { skillGroups } from '../../data/skills'
import { Skills } from './Skills'

describe('Skills', () => {
  it('shows the five categories in order, each with its skills as a plain list', () => {
    render(<Skills />)
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(headings).toEqual(['Programming', 'Software development', 'Data engineering', 'AI and machine learning', 'Healthcare technology', 'Supporting development tools'])
    for (const group of skillGroups) {
      const card = screen.getByRole('heading', { name: group.category }).closest('li')!
      for (const skill of group.skills) expect(within(card).getByText(skill)).toBeInTheDocument()
    }
  })

  it('makes no proficiency claims and does not present an infrastructure or senior role', () => {
    render(<Skills />)
    const text = screen.getByRole('region').textContent ?? ''
    expect(text).not.toMatch(/\d+\s*%|expert|advanced|proficien|senior|devops|infrastructure|kubernetes|terraform/i)
  })
})

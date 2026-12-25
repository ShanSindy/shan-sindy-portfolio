import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { About } from './About'

describe('About', () => {
  it('introduces Shan in the first person, from facts the rest of the site supports', () => {
    render(<About />)
    const section = screen.getByRole('region', { name: 'A little about me' })
    expect(section).toHaveTextContent('I’m Shan Sindy, a computer science graduate from Middle Tennessee State University based in Nashville, Tennessee.')
    expect(section).toHaveTextContent('software engineering, data engineering, applied AI and healthcare technology')
    expect(section).toHaveTextContent('continuing to grow as an engineer')
  })

  it('has no hobby, club or achievement claims', () => {
    render(<About />)
    const text = screen.getByRole('region').textContent ?? ''
    for (const banned of [/soccer|football|nashville sc|real madrid|chelsea/i, /fitness|workout/i, /award|senior|years of experience/i]) {
      expect(text).not.toMatch(banned)
    }
  })
})

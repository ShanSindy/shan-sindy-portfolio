import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { installIntersectionObserver } from '../../test/dom'
import { Experience } from './Experience'

describe('education', () => {
  it('lists only the completed degree, with no unconfirmed graduate study', () => {
    installIntersectionObserver()
    render(<Experience />)
    const list = screen.getByRole('heading', { name: 'Education' }).closest('#education') as HTMLElement
    const entries = within(list).getAllByRole('listitem')

    expect(entries).toHaveLength(1)
    expect(entries[0]).toHaveTextContent('May 2026')
    expect(entries[0]).toHaveTextContent('B.S. Computer Science')
    expect(list).not.toHaveTextContent(/graduate|planned/i)
  })
})

import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { installIntersectionObserver } from '../../test/dom'
import { Experience } from './Experience'

describe('education', () => {
  it('lists the completed degree before planned study, each with its date', () => {
    installIntersectionObserver()
    render(<Experience />)
    const list = screen.getByRole('heading', { name: 'Education' }).closest('#education') as HTMLElement
    const [first, second] = within(list).getAllByRole('listitem')

    expect(first).toHaveTextContent('May 2026')
    expect(first).toHaveTextContent('B.S. Computer Science')
    expect(second).toHaveTextContent('Spring 2027')
    expect(within(second).getByRole('heading')).toHaveTextContent(/^Graduate studies$/)
    expect(second).toHaveTextContent('Planned')
  })
})

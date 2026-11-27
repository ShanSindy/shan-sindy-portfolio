import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

let broken = false
function Widget() {
  if (broken) throw new Error('render failed')
  return <p>Widget content</p>
}

function Page() {
  return (
    <>
      <p>Unaffected content</p>
      <ErrorBoundary
        fallback={(reset) => (
          <button type="button" onClick={reset}>
            Try again
          </button>
        )}
      >
        <Widget />
      </ErrorBoundary>
    </>
  )
}

beforeEach(() => {
  broken = false
  // React reports caught rendering errors to the console; keep test output clean.
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('ErrorBoundary', () => {
  it('renders its children when nothing fails', () => {
    render(<Page />)
    expect(screen.getByText('Widget content')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('shows the fallback in place of a failed child and leaves the rest of the page alone', () => {
    broken = true
    render(<Page />)
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.queryByText('Widget content')).not.toBeInTheDocument()
    expect(screen.getByText('Unaffected content')).toBeInTheDocument()
  })

  it('renders the children again on reset, and falls back again if they still fail', async () => {
    broken = true
    render(<Page />)

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()

    broken = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(screen.getByText('Widget content')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })
})

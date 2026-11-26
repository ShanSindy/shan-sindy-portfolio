import { Component, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  /** Shown instead of the children after a rendering error. `reset` renders them again. */
  fallback: (reset: () => void) => ReactNode
}

interface ErrorBoundaryState {
  failed: boolean
}

/**
 * Keeps a rendering error inside one part of the page, so the rest of the
 * page stays usable. (React only supports error boundaries as classes.)
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true }
  }

  // React reports the caught error to the console itself, so nothing is logged here.

  reset = () => this.setState({ failed: false })

  render() {
    return this.state.failed ? this.props.fallback(this.reset) : this.props.children
  }
}

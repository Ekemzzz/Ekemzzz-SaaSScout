import { Component } from 'react';
import { Link } from 'react-router-dom';

/**
 * Route-level crash guard. A render error inside a lazy page would otherwise
 * unmount the whole React tree (blank white page); this keeps the shell alive
 * and offers a way back. Query/network failures are handled by ErrorState —
 * this boundary only catches unexpected render/runtime exceptions.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled page error:', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-lg px-gutter py-section">
        <div className="rounded-card border border-line bg-surface p-8 text-center shadow-card">
          <p className="text-3xl" aria-hidden="true">⚠️</p>
          <h1 className="mt-3 text-lg font-bold">This page hit an unexpected error</h1>
          <p className="mt-2 text-sm text-ink-muted">
            The rest of the app is fine — head back home or reload to try again.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/"
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Back to home
            </Link>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink-muted hover:bg-surface-muted"
            >
              Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Footer() {
  const { isAuthenticated } = useAuth();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-gutter py-12 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 font-display text-xs font-bold text-white">
              SS
            </span>
            <span className="font-display font-bold">SaaS Scout</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-6 text-ink-muted">
            Discover, compare and review the best SaaS tools for businesses, startups and
            individuals.
          </p>
        </div>

        <nav aria-label="Explore">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/tools" className="text-ink-muted hover:text-brand-700">All tools</Link></li>
            <li><Link to="/categories" className="text-ink-muted hover:text-brand-700">Categories</Link></li>
            <li><Link to="/compare" className="text-ink-muted hover:text-brand-700">Compare tools</Link></li>
            <li><Link to="/submit" className="text-ink-muted hover:text-brand-700">Submit a tool</Link></li>
          </ul>
        </nav>

        <nav aria-label="Account">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">Account</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {isAuthenticated ? (
              <li><Link to="/dashboard" className="text-ink-muted hover:text-brand-700">Dashboard</Link></li>
            ) : (
              <>
                <li><Link to="/login" className="text-ink-muted hover:text-brand-700">Log in</Link></li>
                <li><Link to="/register" className="text-ink-muted hover:text-brand-700">Create account</Link></li>
              </>
            )}
          </ul>
        </nav>
      </div>

      <div className="border-t border-line">
        <p className="mx-auto w-full max-w-6xl px-gutter py-4 text-xs text-ink-faint">
          © {year} SaaS Scout. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
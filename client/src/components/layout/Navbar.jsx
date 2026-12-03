import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { collapse } from '../../lib/motion';
import ThemeToggle from '../ui/ThemeToggle';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/tools', label: 'Tools' },
  { to: '/categories', label: 'Categories' },
  { to: '/compare', label: 'Compare' },
  { to: '/submit', label: 'Submit a tool' },
];

function navLinkClass({ isActive }) {
  return `rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'bg-inverse text-on-inverse' : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
  }`;
}

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const closeMenu = () => setMenuOpen(false);

  // Clicking the brand/Home while already on home should do nothing —
  // no same-route navigation, no history entry, no page re-render.
  const homeClick = (e) => {
    closeMenu();
    if (pathname === '/') e.preventDefault();
  };

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate('/');
  };

  const authActions = isAuthenticated ? (
    <>
      <NavLink to="/dashboard" className={navLinkClass} onClick={closeMenu}>
        Dashboard
      </NavLink>
      {isAdmin && (
        <NavLink to="/admin" className={navLinkClass} onClick={closeMenu}>
          Admin
        </NavLink>
      )}
      <span className="hidden px-2 text-sm text-ink-faint sm:inline" title={user?.email}>
        {user?.name}
      </span>
      <button
        type="button"
        onClick={handleLogout}
        className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
      >
        Log out
      </button>
    </>
  ) : (
    <>
      <NavLink to="/login" className={navLinkClass} onClick={closeMenu}>
        Log in
      </NavLink>
      <Link
        to="/register"
        onClick={closeMenu}
        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
      >
        Get started
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/90 backdrop-blur-xl">
      <div className="page-wrap flex h-[4.5rem] items-center justify-between">
        <Link to="/" className="flex items-center gap-2" onClick={homeClick}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-inverse font-display text-sm font-bold text-on-inverse">
            <span className="text-brand-300">s</span>d
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">SaaS<span className="text-brand-600">Scout</span></span>
        </Link>

        {/* Desktop */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navLinkClass} onClick={link.to === '/' ? homeClick : closeMenu}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {authActions}
        </div>

        {/* Mobile: the theme switch stays reachable without opening the menu. */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {menuOpen ? (
                <path d="M5 5l10 10M15 5L5 15" />
              ) : (
                <path d="M3 6h14M3 10h14M3 14h14" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            variants={collapse}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="overflow-hidden border-t border-line bg-surface md:hidden"
            aria-label="Mobile"
          >
            <div className="flex flex-col gap-1 px-gutter py-4">
              {NAV_LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={navLinkClass} onClick={link.to === '/' ? homeClick : closeMenu}>
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">{authActions}</div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

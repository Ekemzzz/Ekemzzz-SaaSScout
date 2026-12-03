import { useSyncExternalStore } from 'react';
import { getTheme, subscribe, toggleTheme } from '../../lib/theme';

// Sun/moon switch for the light/dark palettes defined in index.css. The theme
// lives in a module store, so the desktop and mobile copies of this button
// always show the same state, and useSyncExternalStore skips re-rendering the
// rest of the tree when it changes.
export default function ThemeToggle({ className = '' }) {
  const theme = useSyncExternalStore(subscribe, getTheme, getTheme);
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className={`flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink ${className}`}
    >
      {/* Only one icon is rendered, so screen readers and the tab order see a
          single control rather than a hidden duplicate. */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {isDark ? (
          <>
            <circle cx="10" cy="10" r="3.6" />
            <path d="M10 2.4v1.8M10 15.8v1.8M2.4 10h1.8M15.8 10h1.8M4.6 4.6l1.3 1.3M14.1 14.1l1.3 1.3M15.4 4.6l-1.3 1.3M5.9 14.1l-1.3 1.3" />
          </>
        ) : (
          <path d="M16.5 11.8A6.9 6.9 0 0 1 8.2 3.5a6.9 6.9 0 1 0 8.3 8.3z" />
        )}
      </svg>
    </button>
  );
}

// Light/dark theme store. A module store rather than context state so several
// mounted toggles (desktop bar, mobile row) read and write one source of truth
// without re-rendering the tree on every flip.
//
// Precedence: an explicit choice in localStorage wins; otherwise the operating
// system setting is followed and keeps applying until the user picks a side.
// The matching data-theme attribute is also set by an inline script in
// index.html before the bundle loads — see applyTheme for the runtime path.
const STORAGE_KEY = 'saasdir.theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';
// Kept in sync with the surface tokens in index.css.
const META_COLOR = { light: '#ed5934', dark: '#121512' };

const media = () => (typeof window.matchMedia === 'function' ? window.matchMedia(DARK_QUERY) : null);

const systemTheme = () => (media()?.matches ? 'dark' : 'light');

// localStorage throws in private-mode/sandboxed frames — a missing preference
// must not break rendering, so every access is guarded.
const readStored = () => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

let explicit = readStored();
let current = explicit ?? systemTheme();
const listeners = new Set();

export const getTheme = () => current;

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const emit = () => listeners.forEach((listener) => listener());

export function applyTheme(theme) {
  current = theme;
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', META_COLOR[theme]);
}

export function setTheme(theme) {
  explicit = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* preference stays in memory for this session only */
  }
  applyTheme(theme);
  emit();
}

export const toggleTheme = () => setTheme(current === 'dark' ? 'light' : 'dark');

// Unchecked on purpose: index.html already set the attribute to the same value,
// so this only repairs the meta tag and covers a late-running bundle.
applyTheme(current);

media()?.addEventListener?.('change', (event) => {
  if (explicit) return; // an explicit pick outranks the OS
  applyTheme(event.matches ? 'dark' : 'light');
  emit();
});

import { motion } from 'framer-motion';

// URL-driven tab bar shared by the dashboard and admin panel. The active
// underline slides between tabs via a shared layoutId; the row scrolls
// horizontally on small screens instead of wrapping.
export default function TabBar({ tabs, active, onChange, layoutId = 'panel-underline', ariaLabel = 'Sections' }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`relative shrink-0 px-4 py-2.5 text-sm font-medium transition-colors ${
            active === tab.id ? 'text-brand-700' : 'text-ink-muted hover:text-ink'
          }`}
        >
          {tab.label}
          {active === tab.id && (
            <motion.span layoutId={layoutId} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />
          )}
        </button>
      ))}
    </div>
  );
}
import { inputClass } from '../ui/fields';

const PRICING_OPTIONS = [
  { value: '', label: 'Any pricing' },
  { value: 'FREE', label: 'Free' },
  { value: 'FREEMIUM', label: 'Freemium' },
  { value: 'PAID', label: 'Paid' },
];

const RATING_OPTIONS = [
  { value: '', label: 'Any rating' },
  { value: '3', label: '3+ stars' },
  { value: '4', label: '4+ stars' },
  { value: '4.5', label: '4.5+ stars' },
];

const MAX_TAGS = 5; // API caps tag filters at 5 (AND semantics)

function Section({ title, children }) {
  return (
    <div className="border-b border-line py-4 first:pt-0 last:border-b-0">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{title}</h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

// Controlled entirely by URL search params via onPatch — null values remove
// the param. Every change resets pagination in the parent.
export default function FilterSidebar({
  filters,
  categories = [],
  tags = [],
  lockedCategory = null,
  onPatch,
}) {
  const activeTags = filters.tag ? filters.tag.split(',') : [];
  const hasFilters = Boolean(
    filters.pricing || filters.freeTrial || filters.minRating || activeTags.length ||
    (!lockedCategory && filters.category)
  );

  const toggleTag = (slug) => {
    const next = activeTags.includes(slug)
      ? activeTags.filter((t) => t !== slug)
      : [...activeTags, slug];
    onPatch({ tag: next.length ? next.join(',') : null });
  };

  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-bold">Filters</h2>
        {hasFilters && (
          <button
            type="button"
            className="text-xs font-semibold text-brand-700 hover:underline"
            onClick={() =>
              onPatch({ category: lockedCategory ? undefined : null, pricing: null, freeTrial: null, minRating: null, tag: null })
            }
          >
            Clear all
          </button>
        )}
      </div>

      {!lockedCategory && (
        <Section title="Category">
          <select
            className={inputClass}
            value={filters.category ?? ''}
            onChange={(e) => onPatch({ category: e.target.value || null })}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name} ({c.toolCount})</option>
            ))}
          </select>
        </Section>
      )}

      <Section title="Pricing">
        <div className="space-y-2">
          {PRICING_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm text-ink-muted">
              <input
                type="radio"
                name="pricing"
                className="accent-brand-600"
                checked={(filters.pricing ?? '') === opt.value}
                onChange={() => onPatch({ pricing: opt.value || null })}
              />
              {opt.label}
            </label>
          ))}
        </div>
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            className="accent-brand-600"
            checked={filters.freeTrial === 'true'}
            onChange={(e) => onPatch({ freeTrial: e.target.checked ? 'true' : null })}
          />
          Free trial available
        </label>
      </Section>

      <Section title="Minimum rating">
        <select
          className={inputClass}
          value={filters.minRating ?? ''}
          onChange={(e) => onPatch({ minRating: e.target.value || null })}
          aria-label="Filter by minimum rating"
        >
          {RATING_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </Section>

      <Section title={`Tags ${activeTags.length ? `(${activeTags.length}/${MAX_TAGS})` : ''}`}>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => {
            const active = activeTags.includes(tag.slug);
            const disabled = !active && activeTags.length >= MAX_TAGS;
            return (
              <button
                key={tag.slug}
                type="button"
                disabled={disabled}
                onClick={() => toggleTag(tag.slug)}
                aria-pressed={active}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-muted text-ink-muted hover:bg-brand-50 hover:text-brand-700 disabled:opacity-40'
                }`}
              >
                {tag.name}
              </button>
            );
          })}
        </div>
        {activeTags.length >= MAX_TAGS && (
          <p className="mt-2 text-xs text-ink-faint">Up to {MAX_TAGS} tags — all must match.</p>
        )}
      </Section>
    </div>
  );
}
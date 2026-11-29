// Windowed page numbers: 1 … current-1 current current+1 … last.
function pageItems(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const items = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) items.push('…');
    items.push(p);
    prev = p;
  }
  return items;
}

export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const base =
    'flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors';

  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={`${base} border border-line text-ink-muted hover:bg-surface-muted disabled:opacity-40`}
        aria-label="Previous page"
      >
        ←
      </button>
      {pageItems(page, totalPages).map((item, i) =>
        item === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-ink-faint">…</span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`${base} ${
              item === page
                ? 'bg-brand-600 text-white'
                : 'border border-line text-ink-muted hover:bg-surface-muted'
            }`}
          >
            {item}
          </button>
        )
      )}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={`${base} border border-line text-ink-muted hover:bg-surface-muted disabled:opacity-40`}
        aria-label="Next page"
      >
        →
      </button>
    </nav>
  );
}
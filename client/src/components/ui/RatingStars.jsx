import { useState } from 'react';

const SIZES = { sm: 'h-3.5 w-3.5', md: 'h-4 w-4', lg: 'h-6 w-6' };

function Star({ className }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path d="M10 1.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L10 14.9l-5.3 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
    </svg>
  );
}

// Display mode renders fractional ratings via a clipped gold overlay.
// Interactive mode (review form) renders five buttons with hover preview.
export default function RatingStars({ value = 0, size = 'md', interactive = false, onChange }) {
  const [hover, setHover] = useState(0);
  const starClass = SIZES[size] ?? SIZES.md;

  if (interactive) {
    const shown = hover || value;
    return (
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            className="transition-transform hover:scale-110"
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange?.(star)}
          >
            <Star className={`${starClass} ${star <= shown ? 'text-amber-400' : 'text-line'}`} />
          </button>
        ))}
      </div>
    );
  }

  const pct = Math.max(0, Math.min(5, value)) / 5 * 100;
  return (
    <span className="relative inline-flex" aria-label={`Rated ${value} out of 5`}>
      <span className="flex gap-0.5 text-line">
        {[1, 2, 3, 4, 5].map((star) => <Star key={star} className={starClass} />)}
      </span>
      <span
        className="absolute inset-y-0 left-0 flex gap-0.5 overflow-hidden text-amber-400"
        style={{ width: `${pct}%` }}
      >
        {[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`${starClass} shrink-0`} />)}
      </span>
    </span>
  );
}
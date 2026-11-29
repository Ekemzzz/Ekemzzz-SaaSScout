import { Link } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { staggerItem } from '../../lib/motion';
import { priceLabel, PRICING_LABELS } from '../../lib/format';
import { optimizedImageUrl } from '../../lib/image';
import RatingStars from '../ui/RatingStars';
import { SkeletonBlock } from '../ui/States';

const PRICING_STYLES = {
  FREE: 'bg-accent-100 text-accent-600',
  FREEMIUM: 'bg-brand-50 text-brand-700',
  PAID: 'bg-amber-50 text-amber-700',
};

export function PricingBadge({ model }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${PRICING_STYLES[model] ?? 'bg-surface-muted text-ink-muted'}`}>
      {PRICING_LABELS[model] ?? model}
    </span>
  );
}

// Logo image with an initials fallback for tools submitted without one —
// or whose logo URL fails to load. Cloudinary URLs are resized on the fly.
export function ToolLogo({ tool, size = 'md' }) {
  const [broken, setBroken] = useState(false);
  const box = size === 'lg' ? 'h-16 w-16 rounded-2xl text-xl' : 'h-11 w-11 rounded-xl text-sm';
  if (tool.logoUrl && !broken) {
    return (
      <img
        src={optimizedImageUrl(tool.logoUrl, size === 'lg' ? 128 : 88)}
        alt={`${tool.name} logo`}
        loading="lazy"
        decoding="async"
        onError={() => setBroken(true)}
        className={`${box} shrink-0 border border-line bg-surface object-contain p-1`}
      />
    );
  }
  return (
    <span className={`${box} flex shrink-0 items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 font-display font-bold text-white`}>
      {tool.name.slice(0, 2).toUpperCase()}
    </span>
  );
}

export default function ToolCard({ tool }) {
  return (
    <motion.article variants={staggerItem} className="h-full">
      <Link
        to={`/tools/${tool.slug}`}
        className="flex h-full flex-col rounded-card border border-line/80 bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-pop"
      >
        <div className="flex items-start gap-3">
          <ToolLogo tool={tool} />
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-bold">{tool.name}</h3>
            <p className="truncate text-xs text-ink-faint">{tool.category?.name}</p>
          </div>
        </div>
        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-ink-muted">{tool.tagline}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <RatingStars value={tool.avgRating} size="sm" />
            <span className="text-xs text-ink-faint">
              {tool.avgRating > 0 ? `${tool.avgRating} (${tool.reviewCount})` : 'No reviews'}
            </span>
          </span>
          <PricingBadge model={tool.pricingModel} />
        </div>
      </Link>
    </motion.article>
  );
}

export function ToolCardSkeleton() {
  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-card">
      <div className="flex items-start gap-3">
        <SkeletonBlock className="h-11 w-11 rounded-xl" />
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-2/3" />
          <SkeletonBlock className="h-3 w-1/3" />
        </div>
      </div>
      <SkeletonBlock className="mt-4 h-4 w-full" />
      <SkeletonBlock className="mt-2 h-4 w-4/5" />
      <div className="mt-5 flex justify-between">
        <SkeletonBlock className="h-4 w-24" />
        <SkeletonBlock className="h-5 w-16 rounded-full" />
      </div>
    </div>
  );
}

export function ToolGridSkeleton({ count = 12 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, i) => <ToolCardSkeleton key={i} />)}
    </div>
  );
}

// Price hint used on detail/pricing surfaces.
export function PriceHint({ tool }) {
  return <span className="text-sm font-semibold text-ink">{priceLabel(tool)}</span>;
}

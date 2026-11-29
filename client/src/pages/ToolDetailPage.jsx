import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { addFavorite, fetchAlternatives, fetchFavorites, fetchTool, queryKeys, recordClick, removeFavorite } from '../lib/queries';
import { useAuth } from '../context/AuthContext';
import { fadeIn, fadeInUp } from '../lib/motion';
import { formatCount, formatDate, priceLabel, PRICING_LABELS } from '../lib/format';
import useSeo from '../lib/useSeo';
import ToolCard, { PricingBadge, ToolGridSkeleton, ToolLogo } from '../components/tools/ToolCard';
import ReviewsTab from '../components/tools/ReviewsTab';
import RatingStars from '../components/ui/RatingStars';
import { EmptyState, ErrorState, SkeletonBlock } from '../components/ui/States';
import { buttonPrimary, cardClass } from '../components/ui/fields';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'features', label: 'Features' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'alternatives', label: 'Alternatives' },
];

function Fact({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export default function ToolDetailPage() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: tool, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.tool(slug),
    queryFn: () => fetchTool(slug),
  });

  // Lazy-load alternatives only when their tab is opened.
  const {
    data: altData,
    isPending: altPending,
    isError: altError,
    error: altErr,
    refetch: altRefetch,
  } = useQuery({
    queryKey: queryKeys.alternatives(slug, 6),
    queryFn: () => fetchAlternatives(slug, 6),
    enabled: activeTab === 'alternatives' && Boolean(tool),
  });

  // Favorite membership: the API has no per-tool bookmark flag, so we check
  // the caller's favorites list (capped at 50 — plenty for a shortlist).
  const canFavorite = isAuthenticated && tool?.status === 'APPROVED';
  const { data: favData, isPending: favPending } = useQuery({
    queryKey: ['me', 'favorites', 'lookup'],
    queryFn: () => fetchFavorites(1, 50),
    enabled: canFavorite,
  });
  const isFavorited = Boolean(favData?.favorites.some((f) => f.tool.slug === slug));

  const toggleFavorite = useMutation({
    mutationFn: () => (isFavorited ? removeFavorite(slug) : addFavorite(slug)),
    // 409 (already favorited) / 404 (already removed) just mean our membership
    // snapshot was stale — resync instead of surfacing an error.
    onError: (err) => {
      const status = err?.response?.status;
      if (status === 409 || status === 404) queryClient.invalidateQueries({ queryKey: ['me', 'favorites'] });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me', 'favorites'] }),
  });

  // Structured data for social scrapers / JS-running crawlers.
  const jsonLd = useMemo(() => {
    if (!tool) return null;
    const data = {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      description: tool.tagline,
      url: `${window.location.origin}/tools/${tool.slug}`,
      applicationCategory: tool.category.name,
    };
    if (tool.startingPrice != null) {
      data.offers = { '@type': 'Offer', price: Number(tool.startingPrice), priceCurrency: 'USD' };
    }
    if (tool.reviewCount > 0) {
      data.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: Number(tool.avgRating),
        reviewCount: tool.reviewCount,
        bestRating: 5,
      };
    }
    return data;
  }, [tool]);

  useSeo({
    title: tool ? `${tool.name} · SaaS Scout` : 'Tool · SaaS Scout',
    description: tool?.tagline,
    jsonLd,
  });

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl px-gutter py-10">
        <div className="flex gap-5">
          <SkeletonBlock className="h-16 w-16 rounded-2xl" />
          <div className="flex-1 space-y-3">
            <SkeletonBlock className="h-8 w-1/2" />
            <SkeletonBlock className="h-4 w-3/4" />
            <SkeletonBlock className="h-4 w-1/3" />
          </div>
        </div>
        <SkeletonBlock className="mt-8 h-10 w-full" />
        <SkeletonBlock className="mt-6 h-48 w-full rounded-card" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto w-full max-w-6xl px-gutter py-10">
        <ErrorState error={error} onRetry={refetch} />
      </div>
    );
  }

  // Open synchronously in the click gesture (popup blockers), then track.
  const visitWebsite = () => {
    window.open(tool.websiteUrl, '_blank', 'noopener,noreferrer');
    recordClick(slug).catch(() => {});
  };

  const tabLabel = (tab) =>
    tab.id === 'reviews' && tool.reviewCount > 0 ? `Reviews (${tool.reviewCount})` : tab.label;

  return (
    <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mx-auto w-full max-w-6xl px-gutter py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-ink-faint" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-700">Home</Link>
        <span className="mx-1.5">/</span>
        <Link to={`/categories/${tool.category.slug}`} className="hover:text-brand-700">
          {tool.category.name}
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-muted">{tool.name}</span>
      </nav>

      {/* Owner/admin preview banner for non-approved tools */}
      {tool.status !== 'APPROVED' && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {tool.status === 'PENDING'
            ? 'This listing is pending review — only you and admins can see it.'
            : 'This listing was rejected — only you and admins can see it.'}
        </p>
      )}

      {/* Header */}
      <header className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <ToolLogo tool={tool} size="lg" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{tool.name}</h1>
            <p className="mt-1 max-w-xl text-ink-muted">{tool.tagline}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="flex items-center gap-1.5"
                aria-label="Read reviews"
              >
                <RatingStars value={tool.avgRating} />
                <span className="text-xs text-ink-faint">
                  {tool.avgRating > 0 ? `${tool.avgRating} · ${tool.reviewCount} review${tool.reviewCount === 1 ? '' : 's'}` : 'No reviews yet'}
                </span>
              </button>
              <PricingBadge model={tool.pricingModel} />
              <Link
                to={`/categories/${tool.category.slug}`}
                className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink-muted hover:text-brand-700"
              >
                {tool.category.name}
              </Link>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {canFavorite && (
            <button
              type="button"
              onClick={() => toggleFavorite.mutate()}
              disabled={favPending || toggleFavorite.isPending}
              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                isFavorited
                  ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                  : 'border-line text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
              aria-pressed={isFavorited}
              title={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
            >
              {isFavorited ? '♥ Saved' : '♡ Save'}
            </button>
          )}
          {tool.status === 'APPROVED' && (
            <Link
              to={`/compare?slugs=${tool.slug}`}
              className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              Compare
            </Link>
          )}
          <button type="button" onClick={visitWebsite} className={buttonPrimary}>
            Visit website ↗
          </button>
        </div>
      </header>

      {/* Tag chips */}
      {tool.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tool.tags.map((tag) => (
            <Link
              key={tag.id}
              to={`/tools?tag=${tag.slug}`}
              className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-brand-300 hover:text-brand-700"
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      )}

      {/* Tab bar */}
      <div className="mt-8 flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label="Tool sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative shrink-0 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.id ? 'text-brand-700' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {tabLabel(tab)}
            {activeTab === tab.id && (
              <motion.span layoutId="tab-underline" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-600" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={activeTab} variants={fadeIn} initial="hidden" animate="visible" exit="hidden" className="mt-6">
          {activeTab === 'overview' && (
            <div className="gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_300px]">
              <section className={`${cardClass} p-6`}>
                <h2 className="font-display text-lg font-bold">About {tool.name}</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-muted">{tool.description}</p>
              </section>
              <aside className={`${cardClass} mt-6 h-fit p-6 lg:mt-0`}>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Quick facts</h3>
                <dl className="mt-2 divide-y divide-line">
                  <Fact label="Category">
                    <Link to={`/categories/${tool.category.slug}`} className="text-brand-700 hover:underline">
                      {tool.category.name}
                    </Link>
                  </Fact>
                  <Fact label="Listed">{formatDate(tool.approvedAt ?? tool.createdAt)}</Fact>
                  <Fact label="Views">{formatCount(tool.viewCount)}</Fact>
                  <Fact label="Pricing">{priceLabel(tool)}</Fact>
                  {tool.submittedBy && <Fact label="Submitted by">{tool.submittedBy.name}</Fact>}
                </dl>
              </aside>
            </div>
          )}

          {activeTab === 'pricing' && (
            <section className={`${cardClass} max-w-xl p-6`}>
              <h2 className="font-display text-lg font-bold">Pricing</h2>
              <div className="mt-4 flex items-center gap-3">
                <PricingBadge model={tool.pricingModel} />
                <span className="font-display text-2xl font-extrabold">{priceLabel(tool)}</span>
              </div>
              <dl className="mt-4 divide-y divide-line">
                <Fact label="Model">{PRICING_LABELS[tool.pricingModel]}</Fact>
                <Fact label="Free trial">{tool.freeTrial ? 'Yes' : 'No'}</Fact>
                {tool.startingPrice != null && <Fact label="Starting price">${Number(tool.startingPrice)}</Fact>}
              </dl>
              <p className="mt-4 text-xs text-ink-faint">
                Pricing is reported by the submitter — check the website for current plans.
              </p>
              <button type="button" onClick={visitWebsite} className={`${buttonPrimary} mt-5`}>
                See plans on the website ↗
              </button>
            </section>
          )}

          {activeTab === 'features' && (
            <section>
              {/* The API has no dedicated features field — highlights are derived
                  from the listing's tags, pricing model and trial flag. */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className={`${cardClass} p-5`}>
                  <h3 className="font-display text-sm font-bold">Free trial</h3>
                  <p className="mt-1 text-sm text-ink-muted">
                    {tool.freeTrial ? 'A free trial is available.' : 'No free trial reported.'}
                  </p>
                </div>
                <div className={`${cardClass} p-5`}>
                  <h3 className="font-display text-sm font-bold">Pricing model</h3>
                  <p className="mt-1 text-sm text-ink-muted">{priceLabel(tool)}</p>
                </div>
                <div className={`${cardClass} p-5`}>
                  <h3 className="font-display text-sm font-bold">Category</h3>
                  <p className="mt-1 text-sm text-ink-muted">{tool.category.name}</p>
                </div>
              </div>
              {tool.tags.length > 0 && (
                <div className={`${cardClass} mt-5 p-6`}>
                  <h3 className="font-display text-sm font-bold">Capabilities & tags</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tool.tags.map((tag) => (
                      <Link
                        key={tag.id}
                        to={`/tools?tag=${tag.slug}`}
                        className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                      >
                        {tag.name}
                      </Link>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-ink-faint">
                    Highlights are derived from the listing’s tags and pricing details.
                  </p>
                </div>
              )}
            </section>
          )}

          {activeTab === 'reviews' && <ReviewsTab slug={slug} tool={tool} />}

          {activeTab === 'alternatives' && (
            <section>
              {altPending ? (
                <ToolGridSkeleton count={6} />
              ) : altError ? (
                <ErrorState error={altErr} onRetry={altRefetch} />
              ) : altData.alternatives.length === 0 ? (
                <EmptyState title="No alternatives found" message="Nothing else shares this tool's category or tags yet." />
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {altData.alternatives.map((alt) => (
                    <div key={alt.id}>
                      <ToolCard tool={alt} />
                      <p className="mt-2 text-center text-xs text-ink-faint">
                        {alt.sameCategory ? 'Same category' : 'Shared tags'}
                        {alt.sharedTagCount > 0 && ` · ${alt.sharedTagCount} shared tag${alt.sharedTagCount === 1 ? '' : 's'}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
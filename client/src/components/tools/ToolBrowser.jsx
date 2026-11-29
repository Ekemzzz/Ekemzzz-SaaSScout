import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { fetchCategories, fetchTags, fetchTools, queryKeys } from '../../lib/queries';
import { collapse, staggerContainer } from '../../lib/motion';
import ToolCard, { ToolGridSkeleton } from './ToolCard';
import FilterSidebar from './FilterSidebar';
import Pagination from '../ui/Pagination';
import { EmptyState, ErrorState } from '../ui/States';
import { buttonSecondary, inputClass } from '../ui/fields';

const PAGE_SIZE = 12;
const TAXONOMY_STALE = 5 * 60_000; // categories/tags change rarely

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'oldest', label: 'Oldest' },
];

// Shared browse/search experience for /tools and /categories/:slug.
// URL search params are the single source of truth, so results are linkable
// and the back button restores the exact previous view.
export default function ToolBrowser({ lockedCategory = null }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchDraft, setSearchDraft] = useState(searchParams.get('q') ?? '');
  const [showFilters, setShowFilters] = useState(false);

  const filters = {
    q: searchParams.get('q') || undefined,
    category: searchParams.get('category') || undefined,
    tag: searchParams.get('tag') || undefined,
    pricing: searchParams.get('pricing') || undefined,
    freeTrial: searchParams.get('freeTrial') || undefined,
    minRating: searchParams.get('minRating') || undefined,
    sort: searchParams.get('sort') || undefined,
  };
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  // Keep the draft in sync when q changes via navigation (back/forward, links).
  useEffect(() => {
    setSearchDraft(searchParams.get('q') ?? '');
  }, [searchParams]);

  // null/'' removes a param; undefined leaves it untouched. Filter changes
  // reset pagination; relevance sort is only legal while q is present.
  const patch = (partial, { keepPage = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(partial)) {
      if (value === undefined) continue;
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    if (!next.get('q') && next.get('sort') === 'relevance') next.delete('sort');
    if (!keepPage) next.delete('page');
    setSearchParams(next);
  };

  const apiParams = useMemo(() => ({
    page,
    limit: PAGE_SIZE,
    q: filters.q,
    category: lockedCategory ?? filters.category,
    tag: filters.tag,
    pricing: filters.pricing,
    freeTrial: filters.freeTrial,
    minRating: filters.minRating,
    sort: filters.sort,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [searchParams, lockedCategory]);

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useQuery({
    queryKey: queryKeys.tools(apiParams),
    queryFn: () => fetchTools(apiParams),
    placeholderData: keepPreviousData,
  });

  const { data: categories = [] } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: fetchCategories,
    staleTime: TAXONOMY_STALE,
    enabled: !lockedCategory,
  });
  const { data: tags = [] } = useQuery({
    queryKey: queryKeys.tags,
    queryFn: fetchTags,
    staleTime: TAXONOMY_STALE,
  });

  const sortOptions = filters.q
    ? [{ value: 'relevance', label: 'Relevance' }, ...SORTS]
    : SORTS;
  const effectiveSort = filters.sort ?? (filters.q ? 'relevance' : 'newest');

  const sidebar = (
    <FilterSidebar
      filters={filters}
      categories={categories}
      tags={tags}
      lockedCategory={lockedCategory}
      onPatch={patch}
    />
  );

  const clearEverything = () =>
    patch({ q: null, category: null, pricing: null, freeTrial: null, minRating: null, tag: null, sort: null });

  return (
    <div>
      {/* Search bar */}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          patch({ q: searchDraft.trim() || null });
        }}
      >
        <input
          type="search"
          value={searchDraft}
          onChange={(e) => setSearchDraft(e.target.value)}
          placeholder="Search tools by name, tagline or description…"
          className={inputClass}
          aria-label="Search tools"
        />
        <button type="submit" className="shrink-0 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700">
          Search
        </button>
      </form>

      <div className="mt-6 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">{sidebar}</aside>

        {/* Mobile collapsible sidebar */}
        <AnimatePresence>
          {showFilters && (
            <motion.div variants={collapse} initial="hidden" animate="visible" exit="exit" className="mb-6 overflow-hidden lg:hidden">
              {sidebar}
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted" aria-live="polite">
              {data ? (
                <>
                  <span className="font-semibold text-ink">{data.pagination.total}</span>{' '}
                  tool{data.pagination.total === 1 ? '' : 's'}
                  {filters.q && <> for “<span className="font-medium text-ink">{filters.q}</span>”</>}
                </>
              ) : (
                'Loading tools…'
              )}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className={`${buttonSecondary} lg:hidden`}
                onClick={() => setShowFilters((v) => !v)}
                aria-expanded={showFilters}
              >
                Filters{filters.tag || filters.pricing || filters.minRating || filters.freeTrial ? ' •' : ''}
              </button>
              <select
                className={`${inputClass} w-auto`}
                value={effectiveSort}
                onChange={(e) => patch({ sort: e.target.value })}
                aria-label="Sort tools"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Results */}
          <div className="mt-5">
            {isPending ? (
              <ToolGridSkeleton count={PAGE_SIZE} />
            ) : isError ? (
              <ErrorState error={error} onRetry={refetch} />
            ) : data.tools.length === 0 ? (
              <EmptyState
                title="No tools match"
                message="Try a different search term or loosen the filters."
                action={
                  <button type="button" className={buttonSecondary} onClick={clearEverything}>
                    Clear search & filters
                  </button>
                }
              />
            ) : (
              <motion.div
                key={searchParams.toString()}
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${isPlaceholderData ? 'opacity-60' : ''}`}
              >
                {data.tools.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
              </motion.div>
            )}
          </div>

          {/* Pagination */}
          {data && data.pagination.totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                page={data.pagination.page}
                totalPages={data.pagination.totalPages}
                onChange={(p) => {
                  patch({ page: String(p) }, { keepPage: true });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
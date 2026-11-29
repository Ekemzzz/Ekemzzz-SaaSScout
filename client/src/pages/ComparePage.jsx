import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { fetchCompare, fetchTools, queryKeys } from '../lib/queries';
import { fadeInUp, staggerContainer, staggerItem } from '../lib/motion';
import { priceLabel } from '../lib/format';
import useSeo from '../lib/useSeo';
import { ToolLogo } from '../components/tools/ToolCard';
import RatingStars from '../components/ui/RatingStars';
import { EmptyState, ErrorState, SkeletonBlock } from '../components/ui/States';
import { buttonPrimary, cardClass, inputClass } from '../components/ui/fields';

const MAX_TOOLS = 4;
const MIN_TOOLS = 2;

function parseSlugs(raw) {
  return [...new Set((raw ?? '').split(',').map((s) => s.trim()).filter(Boolean))].slice(0, MAX_TOOLS);
}

// Search-as-you-type picker over the public catalog; already-selected tools
// are filtered out of the results.
function ToolPicker({ selected, onAdd }) {
  const [q, setQ] = useState('');
  const trimmed = q.trim();

  const { data, isFetching } = useQuery({
    queryKey: queryKeys.tools({ q: trimmed, limit: 6, page: 1, sort: 'relevance' }),
    queryFn: () => fetchTools({ q: trimmed, limit: 6, page: 1, sort: 'relevance' }),
    enabled: trimmed.length >= 2,
    placeholderData: keepPreviousData,
  });

  const results = (data?.tools ?? []).filter((t) => !selected.includes(t.slug));

  return (
    <div className={`${cardClass} p-5`}>
      <label className="block text-sm font-medium">
        Add a tool to compare
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={`${inputClass} mt-1`}
          placeholder="Search by name, tagline or description…"
          disabled={selected.length >= MAX_TOOLS}
        />
      </label>
      {selected.length >= MAX_TOOLS && (
        <p className="mt-2 text-xs text-ink-faint">Maximum of {MAX_TOOLS} tools — remove one to add another.</p>
      )}
      {trimmed.length >= 2 && (
        <div className="mt-3 space-y-1.5">
          {isFetching && !data ? (
            <SkeletonBlock className="h-10 w-full" />
          ) : results.length === 0 ? (
            <p className="text-sm text-ink-faint">No matching tools{selected.length ? ' (or all already selected)' : ''}.</p>
          ) : (
            results.map((tool) => (
              <div key={tool.id} className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <ToolLogo tool={tool} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{tool.name}</p>
                    <p className="truncate text-xs text-ink-faint">{tool.category?.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAdd(tool.slug);
                    setQ('');
                  }}
                  className="shrink-0 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100"
                >
                  + Add
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function CompareRow({ label, children }) {
  return (
    <tr className="border-t border-line align-top">
      <th scope="row" className="sticky left-0 bg-surface px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-faint">
        {label}
      </th>
      {children}
    </tr>
  );
}

// Side-by-side comparison of 2–4 approved tools. Selection lives in ?slugs=
// so a comparison is shareable as a plain link.
export default function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const slugs = parseSlugs(searchParams.get('slugs'));

  const setSlugs = (next) => {
    const params = new URLSearchParams(searchParams);
    if (next.length) params.set('slugs', next.join(','));
    else params.delete('slugs');
    setSearchParams(params);
  };

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.compare(slugs),
    queryFn: () => fetchCompare(slugs),
    enabled: slugs.length >= MIN_TOOLS,
  });

  useSeo({
    title: 'Compare tools · SaaS Scout',
    description: 'Compare SaaS tools side by side: pricing, ratings, features and categories.',
  });

  const tools = data?.tools ?? [];

  return (
    <motion.section variants={fadeInUp} initial="hidden" animate="visible" className="mx-auto w-full max-w-6xl px-gutter py-10">
      <h1 className="text-3xl font-bold tracking-tight">Compare tools</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-muted">
        Pick {MIN_TOOLS}–{MAX_TOOLS} tools to see pricing, ratings and capabilities side by side. The URL is shareable.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-4">
          <ToolPicker selected={slugs} onAdd={(slug) => setSlugs([...slugs, slug])} />
          {slugs.length > 0 && (
            <div className={`${cardClass} p-5`}>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Selected ({slugs.length}/{MAX_TOOLS})</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {slugs.map((slug) => (
                  <span key={slug} className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    {slug}
                    <button
                      type="button"
                      onClick={() => setSlugs(slugs.filter((s) => s !== slug))}
                      className="text-brand-400 hover:text-brand-700"
                      aria-label={`Remove ${slug} from comparison`}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
              {slugs.length > 0 && (
                <button type="button" onClick={() => setSlugs([])} className="mt-3 text-xs font-medium text-ink-faint hover:text-red-600">
                  Clear all
                </button>
              )}
            </div>
          )}
        </div>

        <div>
          {slugs.length < MIN_TOOLS ? (
            <EmptyState
              title={slugs.length === 0 ? 'Nothing to compare yet' : 'Add one more tool'}
              message={`Search on the left and add at least ${MIN_TOOLS} tools to build the comparison table.`}
              action={<Link to="/tools" className={buttonPrimary}>Browse the catalog</Link>}
            />
          ) : isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }, (_, i) => <SkeletonBlock key={i} className="h-14 w-full rounded-card" />)}
            </div>
          ) : isError ? (
            <div className="space-y-4">
              <ErrorState error={error} onRetry={refetch} />
              <p className="text-center text-xs text-ink-faint">
                A selected tool may have been removed or unapproved —{' '}
                <button type="button" onClick={() => setSlugs([])} className="font-semibold text-brand-700 hover:underline">
                  clear the selection
                </button>{' '}
                and pick again.
              </p>
            </div>
          ) : (
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className={`${cardClass} overflow-x-auto`}>
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-surface px-4 py-4 text-left text-xs font-semibold uppercase tracking-wide text-ink-faint">
                      Tool
                    </th>
                    {tools.map((tool) => (
                      <motion.th key={tool.id} variants={staggerItem} className="px-4 py-4 text-left align-top">
                        <div className="flex items-start gap-3">
                          <ToolLogo tool={tool} />
                          <div className="min-w-0">
                            <Link to={`/tools/${tool.slug}`} className="font-display text-base font-bold hover:text-brand-700">
                              {tool.name}
                            </Link>
                            <p className="mt-0.5 line-clamp-2 text-xs font-normal text-ink-muted">{tool.tagline}</p>
                          </div>
                        </div>
                      </motion.th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <CompareRow label="Rating">
                    {tools.map((tool) => (
                      <td key={tool.id} className="px-4 py-3">
                        <span className="flex items-center gap-1.5">
                          <RatingStars value={tool.avgRating} size="sm" />
                          <span className="text-xs text-ink-faint">
                            {tool.avgRating > 0 ? `${tool.avgRating} (${tool.reviewCount})` : 'No reviews'}
                          </span>
                        </span>
                      </td>
                    ))}
                  </CompareRow>
                  <CompareRow label="Pricing">
                    {tools.map((tool) => (
                      <td key={tool.id} className="px-4 py-3 font-semibold">{priceLabel(tool)}</td>
                    ))}
                  </CompareRow>
                  <CompareRow label="Free trial">
                    {tools.map((tool) => (
                      <td key={tool.id} className="px-4 py-3">{tool.freeTrial ? '✓ Yes' : '— No'}</td>
                    ))}
                  </CompareRow>
                  <CompareRow label="Category">
                    {tools.map((tool) => (
                      <td key={tool.id} className="px-4 py-3">
                        <Link to={`/categories/${tool.category.slug}`} className="text-brand-700 hover:underline">
                          {tool.category.name}
                        </Link>
                      </td>
                    ))}
                  </CompareRow>
                  <CompareRow label="Tags">
                    {tools.map((tool) => (
                      <td key={tool.id} className="px-4 py-3">
                        <span className="flex flex-wrap gap-1">
                          {tool.tags.length === 0 && <span className="text-ink-faint">—</span>}
                          {tool.tags.map((tag) => (
                            <span key={tag.id} className="rounded-full bg-surface-muted px-2 py-0.5 text-xs text-ink-muted">
                              {tag.name}
                            </span>
                          ))}
                        </span>
                      </td>
                    ))}
                  </CompareRow>
                  <CompareRow label="About">
                    {tools.map((tool) => (
                      <td key={tool.id} className="px-4 py-3 text-xs leading-5 text-ink-muted">
                        <span className="line-clamp-4">{tool.description}</span>
                      </td>
                    ))}
                  </CompareRow>
                  <CompareRow label="">
                    {tools.map((tool) => (
                      <td key={tool.id} className="px-4 py-3">
                        <span className="flex flex-wrap items-center gap-2">
                          <a
                            href={tool.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-700"
                          >
                            Visit ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => setSlugs(slugs.filter((s) => s !== tool.slug))}
                            className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-red-600"
                          >
                            Remove
                          </button>
                        </span>
                      </td>
                    ))}
                  </CompareRow>
                </tbody>
              </table>
            </motion.div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
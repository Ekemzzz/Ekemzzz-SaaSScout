import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { fetchCategories, fetchTrending, queryKeys } from '../lib/queries';
import { staggerContainer, staggerItem } from '../lib/motion';
import ToolCard, { ToolGridSkeleton, ToolLogo } from '../components/tools/ToolCard';
import CategoryCard, { CategoryCardSkeleton } from '../components/categories/CategoryCard';
import { ErrorState } from '../components/ui/States';
import useSeo from '../lib/useSeo';

// WebSite + SearchAction lets JS-running crawlers expose the catalog search.
const HOME_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'SaaS Scout',
  url: window.location.origin,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${window.location.origin}/tools?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

function SectionHeader({ title, subtitle, to, linkLabel }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
      </div>
      {to && (
        <Link to={to} className="shrink-0 text-sm font-semibold text-brand-700 hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  useSeo({
    title: 'Discover the best SaaS tools · SaaS Scout',
    description: 'Discover, compare and review the best SaaS tools for businesses, startups and individuals.',
    jsonLd: HOME_JSONLD,
  });
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const { data: categories, isPending: catsPending, isError: catsError, error: catsErr, refetch: refetchCats } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: fetchCategories,
    staleTime: 5 * 60_000,
  });
  const { data: trending, isPending: trendPending, isError: trendError, error: trendErr, refetch: refetchTrend } = useQuery({
    queryKey: queryKeys.trending(6),
    queryFn: () => fetchTrending(6),
    staleTime: 60_000,
  });

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/tools?q=${encodeURIComponent(q)}` : '/tools');
  };

  return (
    <div className="page-wrap">
      {/* Hero + search */}
      <motion.section variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-1 gap-12 py-14 sm:py-20 lg:grid-cols-2 lg:items-center lg:py-24">
        <div className="min-w-0">
          <motion.h1 variants={staggerItem} className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-[-.045em] sm:text-6xl lg:text-7xl">
            Find your next <span className="text-brand-600">favorite</span> tool.
          </motion.h1>
          <motion.p variants={staggerItem} className="mt-6 max-w-xl text-base leading-7 text-ink-muted sm:text-lg sm:leading-8">
            Less scrolling through software lists. More finding the one that makes your work click.
          </motion.p>
          <motion.form variants={staggerItem} onSubmit={submitSearch} className="mt-8 flex max-w-xl rounded-2xl border border-line bg-surface p-2 shadow-pop focus-within:border-brand-300">
            <span className="flex items-center pl-3 text-ink-faint" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg></span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="What are you looking for?" aria-label="Search tools" className="min-w-0 flex-1 border-0 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-ink-faint" />
            <button type="submit" className="shrink-0 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-700">Explore tools <span aria-hidden="true">&rarr;</span></button>
          </motion.form>
          <motion.div variants={staggerItem} className="mt-5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="mr-1 font-semibold">Popular:</span>
            {(categories ?? []).slice(0, 4).map((c) => <Link key={c.slug} to={`/categories/${c.slug}`} className="rounded-full border border-line bg-surface px-3 py-1.5 transition-colors hover:border-brand-300 hover:text-brand-700">{c.name}</Link>)}
          </motion.div>
        </div>
        <motion.div variants={staggerItem} className="relative mx-auto w-full min-w-0 max-w-lg lg:ml-auto">
          {/* Halo inset must stay <= the page gutter (24px) so it never spills
              past the viewport edge on phones. */}
          <div className="absolute -inset-4 rounded-[2.5rem] bg-surface-sunken" />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-pop">
            <div className="flex items-center gap-1.5 border-b border-line bg-surface-raised px-5 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#edaa9b]" /><span className="h-2.5 w-2.5 rounded-full bg-[#e7cb8b]" /><span className="h-2.5 w-2.5 rounded-full bg-[#a9c6a5]" />
              <span className="ml-3 text-[11px] font-medium text-ink-faint">saasscout.com / discover</span>
            </div>
            <div className="p-5 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div><p className="eyebrow">Your next great find</p><h2 className="mt-1 font-display text-xl font-bold tracking-tight">Trending now</h2></div>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <p className="text-xs font-semibold text-ink-muted">Most popular</p><p className="text-[11px] text-ink-faint">{trendPending ? '…' : (trending ?? []).length} picks</p>
              </div>
              <div className="mt-2 divide-y divide-line rounded-xl border border-line px-3">
                {trendPending && Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className="flex animate-pulse items-center gap-3 py-3">
                    <span className="h-11 w-11 rounded-xl bg-surface-muted" />
                    <span className="flex-1"><span className="block h-3 w-2/3 rounded bg-surface-muted" /><span className="mt-2 block h-2.5 w-1/2 rounded bg-surface-muted" /></span>
                  </div>
                ))}
                {!trendPending && (trending ?? []).slice(0, 3).map((tool) => (
                  <Link key={tool.id} to={`/tools/${tool.slug}`} className="flex items-center gap-3 py-3 transition-colors hover:bg-surface-raised">
                    <ToolLogo tool={tool} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{tool.name}</span><span className="mt-1 block truncate text-[11px] text-ink-muted">{tool.category?.name || tool.tagline}</span></span>
                    <span className="shrink-0 rounded-md bg-gold-50 px-2 py-1 text-[11px] font-bold text-gold-700">{tool.avgRating > 0 ? `★ ${tool.avgRating}` : 'New'}</span>
                  </Link>
                ))}
                {(!trending || trending.length === 0) && <Link to="/tools?sort=popular" className="block py-5 text-xs text-ink-muted transition-colors hover:text-brand-700">Explore curated picks across every category.</Link>}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-inverse px-4 py-3 text-on-inverse">
                <span><span className="block text-xs font-bold">Found a few you like?</span><span className="mt-0.5 block text-[10px] text-on-inverse/65">Compare features side by side</span></span>
                <Link to="/compare" className="rounded-lg bg-on-inverse px-3 py-2 text-[11px] font-bold text-inverse transition-colors hover:bg-brand-50">Compare <span aria-hidden="true">&rarr;</span></Link>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.section>
      {/* Categories */}
      <section className="pb-section">
        <SectionHeader title="Browse by category" subtitle="Ten curated categories, from AI to finance." to="/categories" linkLabel="All categories" />
        <div className="mt-6">
          {catsPending ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {Array.from({ length: 10 }, (_, i) => <CategoryCardSkeleton key={i} />)}
            </div>
          ) : catsError ? (
            <ErrorState error={catsErr} onRetry={refetchCats} />
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
            >
              {categories.map((category) => <CategoryCard key={category.id} category={category} />)}
            </motion.div>
          )}
        </div>
      </section>

      {/* Trending */}
      <section className="pb-section">
        <SectionHeader title="Trending now" subtitle="Most viewed and clicked by the community." to="/tools?sort=popular" linkLabel="View all" />
        <div className="mt-6">
          {trendPending ? (
            <ToolGridSkeleton count={6} />
          ) : trendError ? (
            <ErrorState error={trendErr} onRetry={refetchTrend} />
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
            >
              {trending.map((tool) => <ToolCard key={tool.id} tool={tool} />)}
            </motion.div>
          )}
        </div>
      </section>

      {/* Submit CTA */}
      <motion.section
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        className="mb-section rounded-card bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-12 text-center text-white shadow-pop"
      >
        <motion.h2 variants={staggerItem} className="text-2xl font-bold tracking-tight sm:text-3xl">
          Built something great?
        </motion.h2>
        <motion.p variants={staggerItem} className="mx-auto mt-3 max-w-xl text-white/85">
          List your tool in the directory for free. Submissions are reviewed by our team
          before going live.
        </motion.p>
        <motion.div variants={staggerItem}>
          <Link
            to="/submit"
            className="mt-6 inline-block rounded-lg bg-on-inverse px-6 py-3 text-sm font-semibold text-[#b6331a] transition-colors hover:bg-brand-50"
          >
            Submit a tool
          </Link>
        </motion.div>
      </motion.section>
    </div>
  );
}

import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { fetchCategory, queryKeys } from '../lib/queries';
import { fadeInUp } from '../lib/motion';
import useSeo from '../lib/useSeo';
import ToolBrowser from '../components/tools/ToolBrowser';
import CategoryIcon from '../components/ui/CategoryIcon';
import { ErrorState, SkeletonBlock } from '../components/ui/States';

export default function CategoryPage() {
  const { slug } = useParams();
  const { data: category, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.category(slug),
    queryFn: () => fetchCategory(slug),
    staleTime: 5 * 60_000,
  });

  const jsonLd = useMemo(() => {
    if (!category) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${category.name} — SaaS tools`,
      description: category.description ?? undefined,
      url: `${window.location.origin}/categories/${category.slug}`,
    };
  }, [category]);

  useSeo({
    title: category ? `${category.name} · SaaS Scout` : 'Category · SaaS Scout',
    description: category?.description ?? `Browse the best ${category?.name ?? ''} SaaS tools.`,
    jsonLd,
  });

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl px-gutter py-10">
        <SkeletonBlock className="h-12 w-12 rounded-xl" />
        <SkeletonBlock className="mt-4 h-8 w-64" />
        <SkeletonBlock className="mt-3 h-4 w-96 max-w-full" />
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

  return (
    <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mx-auto w-full max-w-6xl px-gutter py-10">
      <div className="flex items-start gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-50 text-2xl">
          <CategoryIcon icon={category.icon} imageUrl={category.imageUrl} size={128} />
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{category.name}</h1>
          <p className="mt-1 max-w-2xl text-ink-muted">{category.description}</p>
          <p className="mt-2 text-sm font-semibold text-brand-700">
            {category.toolCount} tool{category.toolCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <div className="mt-8">
        <ToolBrowser lockedCategory={slug} />
      </div>
    </motion.div>
  );
}
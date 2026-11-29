import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { fetchCategories, queryKeys } from '../lib/queries';
import { fadeInUp, staggerContainer } from '../lib/motion';
import useSeo from '../lib/useSeo';
import CategoryCard, { CategoryCardSkeleton } from '../components/categories/CategoryCard';
import { ErrorState } from '../components/ui/States';

export default function CategoriesPage() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.categories,
    queryFn: fetchCategories,
    staleTime: 5 * 60_000,
  });

  const jsonLd = useMemo(() => {
    if (!data) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'SaaS tool categories',
      itemListElement: data.map((category, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: category.name,
        url: `${window.location.origin}/categories/${category.slug}`,
      })),
    };
  }, [data]);

  useSeo({
    title: 'Categories · SaaS Scout',
    description: 'Browse SaaS tools by category — development, design, marketing, finance, support and more.',
    jsonLd,
  });

  return (
    <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mx-auto w-full max-w-6xl px-gutter py-10">
      <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
      <p className="mt-2 text-ink-muted">Every corner of the SaaS world, organized.</p>

      <div className="mt-8">
        {isPending ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 10 }, (_, i) => <CategoryCardSkeleton key={i} />)}
          </div>
        ) : isError ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {data.map((category) => <CategoryCard key={category.id} category={category} />)}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
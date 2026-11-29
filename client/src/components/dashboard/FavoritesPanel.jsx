import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { fetchFavorites, queryKeys, removeFavorite } from '../../lib/queries';
import { getApiError } from '../../lib/api';
import { staggerContainer } from '../../lib/motion';
import ToolCard, { ToolGridSkeleton } from '../tools/ToolCard';
import Pagination from '../ui/Pagination';
import { EmptyState, ErrorState } from '../ui/States';
import { buttonPrimary } from '../ui/fields';

// Bookmarked tools, newest first. Removing a bookmark invalidates the list
// and the detail page's membership check so both surfaces stay in sync.
export default function FavoritesPanel() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.favorites(page),
    queryFn: () => fetchFavorites(page, 12),
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (slug) => removeFavorite(slug),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me', 'favorites'] });
    },
  });

  if (isPending) return <ToolGridSkeleton count={6} />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  if (data.favorites.length === 0) {
    return (
      <EmptyState
        title="No favorites yet"
        message="Bookmark tools from their detail page to build your shortlist."
        action={<Link to="/tools" className={buttonPrimary}>Browse tools</Link>}
      />
    );
  }

  return (
    <div className="space-y-6">
      {remove.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {getApiError(remove.error).message}
        </p>
      )}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className={`grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 ${data.pagination.page !== page ? 'opacity-60' : ''}`}
      >
        {data.favorites.map(({ tool }) => (
          <div key={tool.id} className="relative">
            <ToolCard tool={tool} />
            <button
              type="button"
              onClick={() => remove.mutate(tool.slug)}
              disabled={remove.isPending}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface text-sm shadow-sm transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-50"
              aria-label={`Remove ${tool.name} from favorites`}
              title="Remove from favorites"
            >
              ♥
            </button>
          </div>
        ))}
      </motion.div>
      <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
    </div>
  );
}
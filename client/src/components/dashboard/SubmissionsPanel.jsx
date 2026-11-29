import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { deleteTool, fetchMySubmissions, queryKeys } from '../../lib/queries';
import { getApiError } from '../../lib/api';
import { formatDate as fmtDate } from '../../lib/format';
import { fadeIn, staggerContainer, staggerItem } from '../../lib/motion';
import Pagination from '../ui/Pagination';
import ConfirmDelete from '../ui/ConfirmDelete';
import { EmptyState, ErrorState, SkeletonBlock } from '../ui/States';
import { buttonPrimary, cardClass } from '../ui/fields';

const STATUS_FILTERS = [
  { id: '', label: 'All' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'APPROVED', label: 'Approved' },
  { id: 'REJECTED', label: 'Rejected' },
];

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-700',
  APPROVED: 'bg-accent-100 text-accent-600',
  REJECTED: 'bg-red-50 text-red-600',
};

export function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[status] ?? 'bg-surface-muted text-ink-muted'}`}>
      {status.toLowerCase()}
    </span>
  );
}

// The caller's moderation-queue entries with admin feedback. Deleting a
// submission deletes its linked tool (the API cascades the queue row).
export default function SubmissionsPanel() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.mySubmissions({ page, status }),
    queryFn: () => fetchMySubmissions({ page, status: status || undefined }),
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (toolId) => deleteTool(toolId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me', 'submissions'] });
      queryClient.invalidateQueries({ queryKey: ['tools'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  const pickStatus = (id) => {
    setStatus(id);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => pickStatus(f.id)}
            aria-pressed={status === f.id}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              status === f.id ? 'bg-brand-600 text-white' : 'border border-line text-ink-muted hover:bg-surface-muted'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {remove.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {getApiError(remove.error).message}
        </p>
      )}

      {isPending ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }, (_, i) => <SkeletonBlock key={i} className="h-32 w-full rounded-card" />)}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.submissions.length === 0 ? (
        <EmptyState
          title={status ? `No ${status.toLowerCase()} submissions` : 'No submissions yet'}
          message="Share a tool you love — it goes live once an admin approves it."
          action={<Link to="/submit" className={buttonPrimary}>Submit a tool</Link>}
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className={`space-y-4 ${data.pagination.page !== page ? 'opacity-60' : ''}`}
        >
          {data.submissions.map((sub) => (
            <motion.article key={sub.id} variants={staggerItem} className={`${cardClass} p-5`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold">{sub.toolName}</h3>
                    <StatusBadge status={sub.status} />
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm text-ink-muted">{sub.tagline}</p>
                  <p className="mt-1 text-xs text-ink-faint">
                    {sub.category.name} · submitted {fmtDate(sub.createdAt)}
                    {sub.reviewedAt && ` · reviewed ${fmtDate(sub.reviewedAt)}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {sub.createdTool && (
                    <Link
                      to={`/tools/${sub.createdTool.slug}`}
                      className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                    >
                      Preview listing
                    </Link>
                  )}
                  {sub.createdTool && (
                    <ConfirmDelete
                      label="Delete"
                      disabled={remove.isPending}
                      onConfirm={() => remove.mutate(sub.createdTool.id)}
                    />
                  )}
                </div>
              </div>
              <AnimatePresence>
                {sub.status === 'REJECTED' && sub.adminNote && (
                  <motion.p
                    variants={fadeIn}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="mt-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700"
                  >
                    <span className="font-semibold">Admin feedback:</span> {sub.adminNote}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.article>
          ))}
        </motion.div>
      )}

      {data && <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />}
    </div>
  );
}
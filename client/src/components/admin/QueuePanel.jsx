import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { approveSubmission, fetchAdminQueue, queryKeys, rejectSubmission } from '../../lib/queries';
import { getApiError } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { collapse, staggerContainer, staggerItem } from '../../lib/motion';
import Pagination from '../ui/Pagination';
import { StatusBadge } from '../dashboard/SubmissionsPanel';
import { EmptyState, ErrorState, SkeletonBlock } from '../ui/States';
import { buttonSecondary, cardClass, inputClass } from '../ui/fields';

const STATUS_FILTERS = [
  { id: 'PENDING', label: 'Pending' },
  { id: 'APPROVED', label: 'Approved' },
  { id: 'REJECTED', label: 'Rejected' },
  { id: '', label: 'All' },
];

function QueueRow({ submission }) {
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin'] });
    queryClient.invalidateQueries({ queryKey: ['tools'] });
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  const approve = useMutation({
    mutationFn: () => approveSubmission(submission.id),
    onSuccess: invalidateAll,
  });
  const reject = useMutation({
    mutationFn: () => rejectSubmission(submission.id, note.trim()),
    onSuccess: () => {
      setRejecting(false);
      setNote('');
      invalidateAll();
    },
  });

  const busy = approve.isPending || reject.isPending;
  const mutationError = approve.error ?? reject.error;

  return (
    <motion.article variants={staggerItem} className={`${cardClass} p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <button type="button" onClick={() => setExpanded((v) => !v)} className="min-w-0 text-left" aria-expanded={expanded}>
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-display text-base font-bold">{submission.toolName}</span>
            <StatusBadge status={submission.status} />
          </span>
          <span className="mt-1 block line-clamp-1 text-sm text-ink-muted">{submission.tagline}</span>
          <span className="mt-1 block text-xs text-ink-faint">
            {submission.category.name} · by {submission.user.name} · {formatDate(submission.createdAt)}
          </span>
        </button>
        {submission.status === 'PENDING' && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => approve.mutate()}
              className="rounded-lg bg-accent-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-600 disabled:opacity-50"
            >
              {approve.isPending ? 'Approving…' : 'Approve'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setRejecting((v) => !v)}
              className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-50"
            >
              Reject
            </button>
          </div>
        )}
      </div>

      {mutationError && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {getApiError(mutationError).message}
        </p>
      )}

      <AnimatePresence initial={false}>
        {rejecting && submission.status === 'PENDING' && (
          <motion.div variants={collapse} initial="hidden" animate="visible" exit="exit" className="overflow-hidden">
            <div className="mt-3 space-y-2 border-t border-line pt-3">
              <label className="block text-xs font-medium text-ink-muted">
                Feedback for the submitter (optional, shown on their dashboard)
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className={`${inputClass} mt-1 resize-y`}
                  placeholder="Why is this being rejected?"
                />
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => reject.mutate()}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {reject.isPending ? 'Rejecting…' : 'Confirm rejection'}
                </button>
                <button type="button" onClick={() => setRejecting(false)} className={buttonSecondary}>
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div variants={collapse} initial="hidden" animate="visible" exit="exit" className="overflow-hidden">
            <div className="mt-3 space-y-2 border-t border-line pt-3 text-sm">
              <p className="whitespace-pre-line leading-6 text-ink-muted">{submission.description}</p>
              <p className="text-xs text-ink-faint">
                Submitter: {submission.user.name} ({submission.user.email})
                {submission.reviewedBy && ` · reviewed by ${submission.reviewedBy.name}`}
                {submission.reviewedAt && ` on ${formatDate(submission.reviewedAt)}`}
              </p>
              {submission.adminNote && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  <span className="font-semibold">Admin note:</span> {submission.adminNote}
                </p>
              )}
              <div className="flex flex-wrap gap-3 text-xs font-semibold">
                <a href={submission.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">
                  Website ↗
                </a>
                {submission.createdTool && (
                  <Link to={`/tools/${submission.createdTool.slug}`} className="text-brand-700 hover:underline">
                    Preview listing →
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

// Moderation queue. Approve/reject flips the queue row AND its linked tool
// in one server transaction; we invalidate admin + public catalog caches.
export default function QueuePanel() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('PENDING');

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.adminQueue({ page, status }),
    queryFn: () => fetchAdminQueue({ page, status: status || undefined }),
    placeholderData: keepPreviousData,
  });

  const pickStatus = (id) => {
    setStatus(id);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter queue by status">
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

      {isPending ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }, (_, i) => <SkeletonBlock key={i} className="h-28 w-full rounded-card" />)}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.submissions.length === 0 ? (
        <EmptyState
          title={status === 'PENDING' ? 'Queue is clear' : 'No entries'}
          message={status === 'PENDING' ? 'No submissions waiting for review. Nice work.' : `No ${status.toLowerCase()} submissions found.`}
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className={`space-y-4 ${data.pagination.page !== page ? 'opacity-60' : ''}`}
        >
          {data.submissions.map((sub) => <QueueRow key={sub.id} submission={sub} />)}
        </motion.div>
      )}

      {data && <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />}
    </div>
  );
}
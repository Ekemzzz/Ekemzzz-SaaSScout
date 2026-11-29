import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { deleteReview, fetchMyReviews, queryKeys, updateReview } from '../../lib/queries';
import { getApiError } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { fadeIn, staggerContainer, staggerItem } from '../../lib/motion';
import RatingStars from '../ui/RatingStars';
import Pagination from '../ui/Pagination';
import ConfirmDelete from '../ui/ConfirmDelete';
import { EmptyState, ErrorState, SkeletonBlock } from '../ui/States';
import { buttonPrimary, buttonSecondary, cardClass, errorTextClass, inputClass, labelClass } from '../ui/fields';

// Inline editor mirroring updateReviewSchema: rating 1–5, title 3–120 or
// null to clear, comment 10–2000. All three keys are always sent.
function ReviewEditor({ review, onDone }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ rating: review.rating, title: review.title ?? '', comment: review.comment });
  const [errors, setErrors] = useState({});

  const save = useMutation({
    mutationFn: (payload) => updateReview(review.id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me', 'reviews'] });
      queryClient.invalidateQueries({ queryKey: ['reviews', review.tool.slug] });
      queryClient.invalidateQueries({ queryKey: queryKeys.tool(review.tool.slug) });
      onDone();
    },
  });

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.rating < 1) next.rating = 'Pick a star rating.';
    const title = form.title.trim();
    if (title && (title.length < 3 || title.length > 120)) next.title = 'Title must be 3–120 characters.';
    const comment = form.comment.trim();
    if (comment.length < 10 || comment.length > 2000) next.comment = 'Comment must be 10–2000 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;
    save.mutate({ rating: form.rating, title: title || null, comment });
  };

  return (
    <motion.form
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      exit="hidden"
      onSubmit={submit}
      className="mt-4 space-y-3 border-t border-line pt-4"
    >
      {save.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {getApiError(save.error).message}
        </p>
      )}
      <div>
        <span className={labelClass}>Rating</span>
        <div className="mt-1">
          <RatingStars value={form.rating} interactive onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
        </div>
        {errors.rating && <p className={errorTextClass}>{errors.rating}</p>}
      </div>
      <label className={labelClass}>
        Title <span className="font-normal text-ink-faint">(optional)</span>
        <input
          type="text"
          maxLength={120}
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className={`${inputClass} mt-1`}
        />
        {errors.title && <p className={errorTextClass}>{errors.title}</p>}
      </label>
      <label className={labelClass}>
        Comment
        <textarea
          rows={3}
          maxLength={2000}
          value={form.comment}
          onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
          className={`${inputClass} mt-1 resize-y`}
        />
        {errors.comment && <p className={errorTextClass}>{errors.comment}</p>}
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={save.isPending} className={buttonPrimary}>
          {save.isPending ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" onClick={onDone} className={buttonSecondary}>
          Cancel
        </button>
      </div>
    </motion.form>
  );
}

// The caller's reviews across all tools, with edit/delete. Aggregates on
// the affected tool are recomputed server-side; we invalidate both surfaces.
export default function MyReviewsPanel() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState(null);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.myReviews(page),
    queryFn: () => fetchMyReviews(page, 10),
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: (review) => deleteReview(review.id),
    onSuccess: (_data, review) => {
      queryClient.invalidateQueries({ queryKey: ['me', 'reviews'] });
      queryClient.invalidateQueries({ queryKey: ['reviews', review.tool.slug] });
      queryClient.invalidateQueries({ queryKey: queryKeys.tool(review.tool.slug) });
    },
  });

  if (isPending) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }, (_, i) => <SkeletonBlock key={i} className="h-28 w-full rounded-card" />)}
      </div>
    );
  }
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  if (data.reviews.length === 0) {
    return (
      <EmptyState
        title="No reviews yet"
        message="Reviewed a tool? Your reviews will show up here for easy editing."
        action={<Link to="/tools" className={buttonPrimary}>Find a tool to review</Link>}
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
        className={`space-y-4 ${data.pagination.page !== page ? 'opacity-60' : ''}`}
      >
        {data.reviews.map((review) => (
          <motion.article key={review.id} variants={staggerItem} className={`${cardClass} p-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <Link to={`/tools/${review.tool.slug}`} className="font-display text-base font-bold hover:text-brand-700">
                  {review.tool.name}
                </Link>
                <div className="mt-1 flex items-center gap-2">
                  <RatingStars value={review.rating} size="sm" />
                  <span className="text-xs text-ink-faint">{formatDate(review.createdAt)}</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingId(editingId === review.id ? null : review.id)}
                  className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  {editingId === review.id ? 'Close' : 'Edit'}
                </button>
                <ConfirmDelete
                  disabled={remove.isPending}
                  onConfirm={() => remove.mutate(review)}
                />
              </div>
            </div>
            {review.title && <h4 className="mt-3 font-display text-sm font-bold">{review.title}</h4>}
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink-muted">{review.comment}</p>
            <AnimatePresence>
              {editingId === review.id && (
                <ReviewEditor key={`editor-${review.id}`} review={review} onDone={() => setEditingId(null)} />
              )}
            </AnimatePresence>
          </motion.article>
        ))}
      </motion.div>
      <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
    </div>
  );
}
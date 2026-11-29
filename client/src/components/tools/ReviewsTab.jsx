import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createReview, fetchReviews, queryKeys } from '../../lib/queries';
import { getApiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../lib/format';
import RatingStars from '../ui/RatingStars';
import Pagination from '../ui/Pagination';
import { EmptyState, ErrorState, SkeletonBlock } from '../ui/States';
import { buttonPrimary, cardClass, errorTextClass, inputClass, labelClass } from '../ui/fields';

const PAGE_SIZE = 5;

function ReviewCard({ review, isOwn }) {
  return (
    <article className={`${cardClass} p-5`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
            {review.user.name.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <p className="text-sm font-semibold">
              {review.user.name}
              {isOwn && (
                <span className="ml-2 rounded-full bg-accent-100 px-2 py-0.5 text-[10px] font-semibold text-accent-600">
                  Your review
                </span>
              )}
            </p>
            <p className="text-xs text-ink-faint">{formatDate(review.createdAt)}</p>
          </div>
        </div>
        <RatingStars value={review.rating} size="sm" />
      </div>
      {review.title && <h4 className="mt-3 font-display text-sm font-bold">{review.title}</h4>}
      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink-muted">{review.comment}</p>
    </article>
  );
}

// Reviews tab: summary, paginated list (newest first) and a create form.
// One review per user per tool — the API answers 409 on duplicates; editing
// and deleting own reviews lives on the dashboard's My reviews panel.
export default function ReviewsTab({ slug, tool }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({ rating: 0, title: '', comment: '' });
  const [formErrors, setFormErrors] = useState({});

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.reviews(slug, page),
    queryFn: () => fetchReviews(slug, page, PAGE_SIZE),
    placeholderData: keepPreviousData,
  });

  const summary = data?.summary ?? { avgRating: tool.avgRating, reviewCount: tool.reviewCount };
  const myReview = data?.reviews.find((r) => r.user.id === user?.id);

  const mutation = useMutation({
    mutationFn: (payload) => createReview(slug, payload),
    onSuccess: () => {
      setForm({ rating: 0, title: '', comment: '' });
      setFormErrors({});
      setPage(1);
      queryClient.invalidateQueries({ queryKey: ['reviews', slug] });
      queryClient.invalidateQueries({ queryKey: queryKeys.tool(slug) });
    },
  });

  const submit = (e) => {
    e.preventDefault();
    const errors = {};
    if (form.rating < 1) errors.rating = 'Pick a star rating.';
    const comment = form.comment.trim();
    if (comment.length < 10) errors.comment = 'Comment must be at least 10 characters.';
    if (comment.length > 2000) errors.comment = 'Comment must be at most 2000 characters.';
    const title = form.title.trim();
    if (title && (title.length < 3 || title.length > 120)) errors.title = 'Title must be 3–120 characters.';
    setFormErrors(errors);
    if (Object.keys(errors).length) return;
    mutation.mutate({ rating: form.rating, comment, ...(title ? { title } : {}) });
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className={`${cardClass} flex flex-wrap items-center gap-6 p-6`}>
        <div className="text-center">
          <p className="font-display text-4xl font-extrabold">
            {summary.reviewCount ? Number(summary.avgRating).toFixed(1) : '—'}
          </p>
          <RatingStars value={summary.avgRating} />
        </div>
        <p className="text-sm text-ink-muted">
          Based on <span className="font-semibold text-ink">{summary.reviewCount}</span>{' '}
          review{summary.reviewCount === 1 ? '' : 's'}
        </p>
      </div>

      {/* Create form / auth prompt */}
      {!isAuthenticated ? (
        <div className={`${cardClass} p-5 text-sm text-ink-muted`}>
          <Link
            to="/login"
            state={{ from: location.pathname }}
            className="font-semibold text-brand-700 hover:underline"
          >
            Log in
          </Link>{' '}
          to write a review.
        </div>
      ) : myReview ? (
        <div className={`${cardClass} p-5 text-sm text-ink-muted`}>
          You have already reviewed this tool — one review per person.{' '}
          <Link to="/dashboard?tab=reviews" className="font-semibold text-brand-700 hover:underline">
            Edit or delete it from your dashboard →
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className={`${cardClass} space-y-4 p-6`}>
          <h3 className="font-display text-base font-bold">Write a review</h3>
          {mutation.isError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {getApiError(mutation.error).message}
            </p>
          )}
          <div>
            <span className={labelClass}>Your rating</span>
            <div className="mt-1.5">
              <RatingStars
                value={form.rating}
                size="lg"
                interactive
                onChange={(rating) => setForm((f) => ({ ...f, rating }))}
              />
            </div>
            {formErrors.rating && <p className={errorTextClass}>{formErrors.rating}</p>}
          </div>
          <label className={labelClass}>
            Title <span className="font-normal text-ink-faint">(optional)</span>
            <input
              type="text"
              maxLength={120}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className={`${inputClass} mt-1`}
              placeholder="Sum it up in a sentence"
            />
            {formErrors.title && <p className={errorTextClass}>{formErrors.title}</p>}
          </label>
          <label className={labelClass}>
            Comment
            <textarea
              rows={4}
              maxLength={2000}
              value={form.comment}
              onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
              className={`${inputClass} mt-1 resize-y`}
              placeholder="What worked, what didn't, who is it for? (min 10 characters)"
            />
            {formErrors.comment && <p className={errorTextClass}>{formErrors.comment}</p>}
          </label>
          <button type="submit" disabled={mutation.isPending} className={buttonPrimary}>
            {mutation.isPending ? 'Publishing…' : 'Publish review'}
          </button>
        </form>
      )}

      {/* List */}
      {isPending ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }, (_, i) => <SkeletonBlock key={i} className="h-28 w-full rounded-card" />)}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.reviews.length === 0 ? (
        <EmptyState title="No reviews yet" message="Be the first to share your experience with this tool." />
      ) : (
        <div className="space-y-4">
          {data.reviews.map((review) => (
            <ReviewCard key={review.id} review={review} isOwn={review.user.id === user?.id} />
          ))}
          <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
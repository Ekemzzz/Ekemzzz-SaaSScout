import { getApiError } from '../../lib/api';
import { buttonSecondary } from './fields';

export function EmptyState({ title = 'Nothing here yet', message, action }) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line bg-surface px-6 py-16 text-center">
      <span className="text-4xl" aria-hidden="true">🔍</span>
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      {message && <p className="mt-2 max-w-md text-sm text-ink-muted">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  const { status, message } = getApiError(error);
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line bg-surface px-6 py-16 text-center">
      <span className="text-4xl" aria-hidden="true">⚠️</span>
      <h3 className="mt-4 text-lg font-bold">
        {status === 404 ? 'Not found' : 'Something went wrong'}
      </h3>
      <p className="mt-2 max-w-md text-sm text-ink-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${buttonSecondary} mt-5`}>
          Try again
        </button>
      )}
    </div>
  );
}

export function SkeletonBlock({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-line/70 ${className}`} />;
}
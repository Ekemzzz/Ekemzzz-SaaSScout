import { QueryClient } from '@tanstack/react-query';

// Catalog data changes rarely; 30s staleness keeps navigation snappy without
// hammering the rate-limited API. Auth failures are not retryable (401/403).
// Two backoff retries ride out Neon cold-start blips (500/P1001) so a waking
// database shows skeletons a moment longer instead of an error card.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const status = error?.response?.status;
        if (status === 401 || status === 403 || status === 404 || status === 429) return false;
        return failureCount < 2;
      },
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 4000),
    },
  },
});
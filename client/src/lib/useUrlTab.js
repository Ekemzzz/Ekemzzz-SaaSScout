import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

// Tab state lives in ?tab= so panels are linkable and back-button-safe.
// Unknown values fall back to the first tab without rewriting the URL.
export default function useUrlTab(validIds, fallback = validIds[0]) {
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get('tab');
  const active = validIds.includes(raw) ? raw : fallback;

  const setActive = useCallback(
    (id) => {
      const next = new URLSearchParams(searchParams);
      if (id === fallback) next.delete('tab');
      else next.set('tab', id);
      setSearchParams(next);
    },
    [searchParams, setSearchParams, fallback]
  );

  return [active, setActive];
}
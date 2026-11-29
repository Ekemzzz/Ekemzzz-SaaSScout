import { useEffect } from 'react';

// Per-route document titles for the client-rendered SPA.
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · SaaS Scout` : 'SaaS Scout';
  }, [title]);
}
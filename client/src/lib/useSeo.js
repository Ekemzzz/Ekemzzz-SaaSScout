import { useEffect } from 'react';

// SPA head management: title, meta description and a JSON-LD block per page.
// Tags are created on mount and removed on unmount so routes never leak
// each other's structured data. (Crawlers still need pre-rendering — the
// accepted SPA trade-off; these tags serve social scrapers that run JS.)
export default function useSeo({ title, description, jsonLd }) {
  useEffect(() => {
    if (title) document.title = title;

    let meta;
    if (description) {
      meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }

    let script;
    if (jsonLd) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo', 'page');
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      if (script) script.remove();
    };
  }, [title, description, jsonLd]);
}
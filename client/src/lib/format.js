// Display helpers shared across catalog pages.

export const PRICING_LABELS = { FREE: 'Free', FREEMIUM: 'Freemium', PAID: 'Paid' };

// startingPrice is Decimal(10,2) on the API and arrives as a STRING — Number() it.
export function priceLabel(tool) {
  if (tool.pricingModel === 'FREE') return 'Free';
  if (tool.startingPrice != null && tool.startingPrice !== '') {
    return `From $${Number(tool.startingPrice)}`;
  }
  return PRICING_LABELS[tool.pricingModel] ?? '—';
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

export const formatCount = (n) =>
  new Intl.NumberFormat('en-US', { notation: 'compact' }).format(n ?? 0);

// Mirrors the API's z.url({ protocol: /^https?$/ }) check for client-side hints.
export function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
// Image delivery helpers. Cloudinary URLs accept inline transformations —
// injecting f_auto,q_auto,w_<n> serves WebP/AVIF at the right size without
// touching the stored original. Non-Cloudinary URLs pass through unchanged.

export function optimizedImageUrl(url, width) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  const transform = `f_auto,q_auto${width ? `,w_${width}` : ''}`;
  return url.replace('/upload/', `/upload/${transform}/`);
}
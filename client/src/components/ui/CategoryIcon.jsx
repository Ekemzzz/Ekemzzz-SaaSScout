import { useState } from 'react';
import { optimizedImageUrl } from '../../lib/image';

// Category.icon stores lucide-style names from the seed; map them to emoji
// glyphs so no icon library is needed. Unknown names fall back to a toolbox.
// When a category carries an imageUrl (Cloudinary tile art) it renders as an
// image filling its parent tile, with the glyph as error fallback.
const ICONS = {
  sparkles: '✨',
  code: '💻',
  palette: '🎨',
  megaphone: '📣',
  briefcase: '💼',
  'check-square': '✅',
  'message-circle': '💬',
  'bar-chart': '📊',
  'credit-card': '💳',
  headphones: '🎧',
};

export default function CategoryIcon({ icon, imageUrl, className = '', size = 88 }) {
  const [imageFailed, setImageFailed] = useState(false);
  if (imageUrl && !imageFailed) {
    return (
      <img
        src={optimizedImageUrl(imageUrl, size)}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setImageFailed(true)}
        className={`h-full w-full rounded-[inherit] object-cover ${className}`}
      />
    );
  }
  return (
    <span className={className} aria-hidden="true">
      {ICONS[icon] ?? '🧰'}
    </span>
  );
}
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { staggerItem } from '../../lib/motion';
import CategoryIcon from '../ui/CategoryIcon';
import { SkeletonBlock } from '../ui/States';

export default function CategoryCard({ category }) {
  return (
    <motion.div variants={staggerItem} className="h-full">
      <Link
        to={`/categories/${category.slug}`}
        className="flex h-full flex-col rounded-card border border-line/80 bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-pop"
      >
        <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-brand-50 text-xl">
          <CategoryIcon icon={category.icon} imageUrl={category.imageUrl} size={88} />
        </span>
        <h3 className="mt-3 font-display text-base font-bold">{category.name}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm leading-6 text-ink-muted">
          {category.description}
        </p>
        <p className="mt-3 text-xs font-semibold text-brand-700">
          {category.toolCount} tool{category.toolCount === 1 ? '' : 's'}
        </p>
      </Link>
    </motion.div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-card">
      <SkeletonBlock className="h-11 w-11 rounded-xl" />
      <SkeletonBlock className="mt-3 h-4 w-2/3" />
      <SkeletonBlock className="mt-3 h-3 w-full" />
      <SkeletonBlock className="mt-2 h-3 w-4/5" />
      <SkeletonBlock className="mt-4 h-3 w-16" />
    </div>
  );
}

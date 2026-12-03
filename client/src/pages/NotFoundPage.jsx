import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fadeInUp } from '../lib/motion';
import usePageTitle from '../lib/usePageTitle';

export default function NotFoundPage() {
  usePageTitle('Page not found');

  return (
    <motion.section
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="mx-auto flex w-full max-w-6xl flex-col items-center px-gutter py-section text-center"
    >
      <p className="font-display text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 text-ink-muted">The page you are looking for does not exist or has moved.</p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
      >
        Back to home
      </Link>
    </motion.section>
  );
}
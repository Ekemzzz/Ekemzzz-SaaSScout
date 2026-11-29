import { motion } from 'framer-motion';
import ToolBrowser from '../components/tools/ToolBrowser';
import { fadeInUp } from '../lib/motion';
import usePageTitle from '../lib/usePageTitle';

export default function ToolsPage() {
  usePageTitle('Browse tools');
  return (
    <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="mx-auto w-full max-w-6xl px-gutter py-10">
      <h1 className="text-3xl font-bold tracking-tight">Browse tools</h1>
      <p className="mt-2 text-ink-muted">
        Search the full catalog, filter by category, pricing, rating and tags.
      </p>
      <div className="mt-8">
        <ToolBrowser />
      </div>
    </motion.div>
  );
}
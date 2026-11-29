import { motion } from 'framer-motion';
import { fadeIn } from '../../lib/motion';

// Shown while AuthContext bootstraps the stored session — guards must not
// redirect before the /auth/me round-trip settles.
export default function FullPageSpinner() {
  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className="flex min-h-[50vh] items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
    </motion.div>
  );
}
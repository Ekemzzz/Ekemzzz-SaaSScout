import { AnimatePresence, motion } from 'framer-motion';
import useUrlTab from '../lib/useUrlTab';
import useSeo from '../lib/useSeo';
import { fadeIn, fadeInUp } from '../lib/motion';
import TabBar from '../components/ui/TabBar';
import StatsPanel from '../components/admin/StatsPanel';
import QueuePanel from '../components/admin/QueuePanel';
import CategoriesPanel from '../components/admin/CategoriesPanel';
import UsersPanel from '../components/admin/UsersPanel';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'queue', label: 'Moderation queue' },
  { id: 'categories', label: 'Categories' },
  { id: 'users', label: 'Users' },
];

const PANELS = {
  overview: StatsPanel,
  queue: QueuePanel,
  categories: CategoriesPanel,
  users: UsersPanel,
};

// Admin-only hub (AdminRoute mirrors the API's requireAdmin guard). Panels
// live in ?tab= so the queue is directly linkable as /admin?tab=queue.
export default function AdminPage() {
  const [active, setActive] = useUrlTab(TABS.map((t) => t.id));
  const Panel = PANELS[active];

  useSeo({ title: 'Admin · SaaS Scout', description: 'Moderation queue, category management and user administration.' });

  return (
    <motion.section
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-6xl px-gutter py-10"
    >
      <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
        Admin area
      </span>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">Admin panel</h1>

      <div className="mt-6">
        <TabBar tabs={TABS} active={active} onChange={setActive} layoutId="admin-underline" ariaLabel="Admin sections" />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={active} variants={fadeIn} initial="hidden" animate="visible" exit="hidden" className="mt-6">
          <Panel />
        </motion.div>
      </AnimatePresence>
    </motion.section>
  );
}
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import useUrlTab from '../lib/useUrlTab';
import useSeo from '../lib/useSeo';
import { fadeIn, fadeInUp } from '../lib/motion';
import TabBar from '../components/ui/TabBar';
import FavoritesPanel from '../components/dashboard/FavoritesPanel';
import SubmissionsPanel from '../components/dashboard/SubmissionsPanel';
import MyReviewsPanel from '../components/dashboard/MyReviewsPanel';
import ProfilePanel from '../components/dashboard/ProfilePanel';

const TABS = [
  { id: 'favorites', label: 'Favorites' },
  { id: 'submissions', label: 'My submissions' },
  { id: 'reviews', label: 'My reviews' },
  { id: 'profile', label: 'Profile' },
];

const PANELS = {
  favorites: FavoritesPanel,
  submissions: SubmissionsPanel,
  reviews: MyReviewsPanel,
  profile: ProfilePanel,
};

// Protected account hub. The active panel lives in ?tab= so links like
// /dashboard?tab=reviews (from the tool page) land directly on the right panel.
export default function DashboardPage() {
  const { user } = useAuth();
  const [active, setActive] = useUrlTab(TABS.map((t) => t.id));
  const Panel = PANELS[active];

  useSeo({ title: 'Dashboard · SaaS Scout', description: 'Manage your favorites, submissions, reviews and profile.' });

  return (
    <motion.section
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-6xl px-gutter py-10"
    >
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Welcome back, <span className="font-semibold text-ink">{user?.name}</span>.
      </p>

      <div className="mt-6">
        <TabBar tabs={TABS} active={active} onChange={setActive} layoutId="dashboard-underline" ariaLabel="Dashboard sections" />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={active} variants={fadeIn} initial="hidden" animate="visible" exit="hidden" className="mt-6">
          <Panel />
        </motion.div>
      </AnimatePresence>
    </motion.section>
  );
}
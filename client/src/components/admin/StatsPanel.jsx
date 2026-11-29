import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { fetchAdminStats, queryKeys } from '../../lib/queries';
import { formatCount } from '../../lib/format';
import { staggerContainer, staggerItem } from '../../lib/motion';
import RatingStars from '../ui/RatingStars';
import { ErrorState, SkeletonBlock } from '../ui/States';
import { cardClass } from '../ui/fields';

function StatCard({ label, value, hint }) {
  return (
    <motion.div variants={staggerItem} className={`${cardClass} p-5`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </motion.div>
  );
}

// GET /admin/stats — one Promise.all of counts on the server, rendered as
// cards plus the top-5 most viewed approved tools.
export default function StatsPanel() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.adminStats,
    queryFn: fetchAdminStats,
  });

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <SkeletonBlock key={i} className="h-28 w-full rounded-card" />)}
      </div>
    );
  }
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Users" value={formatCount(data.users.total)} hint={`${data.users.admins} admin(s) · +${data.users.newLast7Days} this week`} />
        <StatCard label="Tools" value={formatCount(data.tools.total)} hint={`${data.tools.approved} approved · ${data.tools.pending} pending · ${data.tools.rejected} rejected`} />
        <StatCard label="Queue pending" value={formatCount(data.submissions.pending)} hint={`${data.submissions.approved} approved · ${data.submissions.rejected} rejected all-time`} />
        <StatCard label="Reviews" value={formatCount(data.reviews)} hint={`${formatCount(data.favorites)} favorites saved`} />
        <StatCard label="Categories" value={formatCount(data.categories)} />
        <StatCard label="Tags" value={formatCount(data.tags)} />
      </motion.div>

      <section className={`${cardClass} p-6`}>
        <h2 className="font-display text-lg font-bold">Most viewed tools</h2>
        {data.topTools.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">No approved tools yet.</p>
        ) : (
          <ol className="mt-3 divide-y divide-line">
            {data.topTools.map((tool, i) => (
              <li key={tool.slug} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="flex items-center gap-3">
                  <span className="w-5 text-sm font-bold text-ink-faint">{i + 1}</span>
                  <Link to={`/tools/${tool.slug}`} className="text-sm font-semibold hover:text-brand-700">
                    {tool.name}
                  </Link>
                </span>
                <span className="flex items-center gap-4 text-xs text-ink-muted">
                  <span className="flex items-center gap-1">
                    <RatingStars value={tool.avgRating} size="sm" />
                    ({tool.reviewCount})
                  </span>
                  <span>{formatCount(tool.viewCount)} views</span>
                  <span>{formatCount(tool.clickCount)} clicks</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
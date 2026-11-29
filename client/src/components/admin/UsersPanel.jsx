import { useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAdminUsers, queryKeys, updateUserRole } from '../../lib/queries';
import { getApiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../lib/format';
import Pagination from '../ui/Pagination';
import ConfirmDelete from '../ui/ConfirmDelete';
import { EmptyState, ErrorState, SkeletonBlock } from '../ui/States';
import { cardClass, inputClass } from '../ui/fields';

// User management: search over email/name, activity counts, role toggling.
// Self-role-change is refused by the API (400) and disabled here.
export default function UsersPanel() {
  const { user: me } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');

  // Debounce the search box so typing doesn't fire a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.adminUsers({ page, q }),
    queryFn: () => fetchAdminUsers({ page, q: q || undefined }),
    placeholderData: keepPreviousData,
  });

  const toggleRole = useMutation({
    mutationFn: ({ id, role }) => updateUserRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminStats });
    },
  });

  return (
    <div className="space-y-6">
      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={`${inputClass} max-w-md`}
        placeholder="Search by email or name…"
        aria-label="Search users"
      />

      {toggleRole.isError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {getApiError(toggleRole.error).message}
        </p>
      )}

      {isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => <SkeletonBlock key={i} className="h-16 w-full rounded-card" />)}
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.users.length === 0 ? (
        <EmptyState title="No users found" message={q ? `Nothing matches “${q}”.` : 'No registered users yet.'} />
      ) : (
        <div className={`${cardClass} overflow-x-auto ${data.pagination.page !== page ? 'opacity-60' : ''}`}>
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-semibold uppercase tracking-wide text-ink-faint">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Activity</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.users.map((u) => {
                const isSelf = u.id === me?.id;
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">
                        {u.name}
                        {isSelf && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">You</span>}
                      </p>
                      <p className="text-xs text-ink-faint">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.role === 'ADMIN' ? 'bg-brand-50 text-brand-700' : 'bg-surface-muted text-ink-muted'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-muted">
                      {u._count.reviews} review(s) · {u._count.favorites} favorite(s) · {u._count.submissions} submission(s)
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-muted">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      {isSelf ? (
                        <span className="text-xs text-ink-faint" title="You cannot change your own role">—</span>
                      ) : (
                        <ConfirmDelete
                          label={u.role === 'ADMIN' ? 'Demote to user' : 'Promote to admin'}
                          disabled={toggleRole.isPending}
                          onConfirm={() => toggleRole.mutate({ id: u.id, role: u.role === 'ADMIN' ? 'USER' : 'ADMIN' })}
                        />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />}
    </div>
  );
}
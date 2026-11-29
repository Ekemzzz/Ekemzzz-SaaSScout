import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { updateProfile } from '../../lib/queries';
import { getApiError } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate, isValidHttpUrl } from '../../lib/format';
import { optimizedImageUrl } from '../../lib/image';
import { buttonPrimary, cardClass, errorTextClass, inputClass, labelClass } from '../ui/fields';

// Self-service profile: name + avatar URL (PATCH /users/me). Email, password
// and role are deliberately not editable here — same contract as the API.
export default function ProfilePanel() {
  const { user, updateUser, logout } = useAuth();
  const [form, setForm] = useState({ name: user?.name ?? '', avatarUrl: user?.avatarUrl ?? '' });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const save = useMutation({
    mutationFn: (payload) => updateProfile(payload),
    onSuccess: (updated) => {
      updateUser(updated);
      setErrors({});
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    const name = form.name.trim();
    if (name.length < 2 || name.length > 80) next.name = 'Name must be 2–80 characters.';
    const avatarUrl = form.avatarUrl.trim();
    if (avatarUrl && !isValidHttpUrl(avatarUrl)) next.avatarUrl = 'Enter a valid http(s) URL.';
    setErrors(next);
    setSaved(false);
    if (Object.keys(next).length) return;
    save.mutate({ name, avatarUrl: avatarUrl || null });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <form onSubmit={submit} className={`${cardClass} space-y-4 p-6`}>
        <h2 className="font-display text-lg font-bold">Edit profile</h2>
        {save.isError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {getApiError(save.error).message}
          </p>
        )}
        {saved && (
          <p role="status" className="rounded-lg bg-accent-100 px-3 py-2 text-sm text-accent-600">
            Profile saved.
          </p>
        )}
        <label className={labelClass}>
          Name
          <input
            type="text"
            maxLength={80}
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className={`${inputClass} mt-1`}
          />
          {errors.name && <p className={errorTextClass}>{errors.name}</p>}
        </label>
        <label className={labelClass}>
          Avatar URL <span className="font-normal text-ink-faint">(optional)</span>
          <input
            type="url"
            maxLength={2048}
            value={form.avatarUrl}
            onChange={(e) => setForm((f) => ({ ...f, avatarUrl: e.target.value }))}
            className={`${inputClass} mt-1`}
            placeholder="https://…"
          />
          {errors.avatarUrl && <p className={errorTextClass}>{errors.avatarUrl}</p>}
        </label>
        <button type="submit" disabled={save.isPending} className={buttonPrimary}>
          {save.isPending ? 'Saving…' : 'Save profile'}
        </button>
      </form>

      <aside className={`${cardClass} h-fit p-6`}>
        <div className="flex items-center gap-3">
          {user?.avatarUrl ? (
            <img
              src={optimizedImageUrl(user.avatarUrl, 96)}
              alt={`${user.name} avatar`}
              loading="lazy"
              decoding="async"
              className="h-12 w-12 rounded-full border border-line object-cover"
            />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
              {user?.name?.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-semibold">{user?.name}</p>
            <p className="truncate text-xs text-ink-faint">{user?.email}</p>
          </div>
        </div>
        <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Role</dt>
            <dd className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{user?.role}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-muted">Member since</dt>
            <dd className="font-medium">{user?.createdAt ? formatDate(user.createdAt) : '—'}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={logout}
          className="mt-5 w-full rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          Log out
        </button>
      </aside>
    </div>
  );
}
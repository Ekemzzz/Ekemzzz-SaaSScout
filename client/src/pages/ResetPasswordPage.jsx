import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { resetPassword } from '../lib/queries';
import { getApiError } from '../lib/api';
import { scaleIn } from '../lib/motion';
import usePageTitle from '../lib/usePageTitle';
import PasswordInput from '../components/ui/PasswordInput';

const cardClass = 'rounded-card border border-line bg-surface p-8 shadow-card';

// Step 2 of password reset: opened from the emailed link (/reset-password?
// token=…). Mirrors the API password rules (8–72 chars) plus a confirm field.
export default function ResetPasswordPage() {
  usePageTitle('Reset password');
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8 || form.password.length > 72) {
      setError('Password must be 8–72 characters.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await resetPassword(token, form.password);
      setDone(true);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  // No token in the URL — the link was truncated or hand-typed.
  if (!token) {
    return (
      <div className="mx-auto w-full max-w-md px-gutter py-section">
        <motion.div variants={scaleIn} initial="hidden" animate="visible" className={cardClass}>
          <h1 className="text-2xl font-bold tracking-tight">Invalid reset link</h1>
          <p className="mt-3 text-sm text-ink-muted">
            This link is missing its reset token. Request a fresh one and open it directly from the email.
          </p>
          <Link
            to="/forgot-password"
            className="mt-6 block w-full rounded-lg bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Request a new link
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md px-gutter py-section">
      <motion.div variants={scaleIn} initial="hidden" animate="visible" className={cardClass}>
        {done ? (
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Password updated</h1>
            <p className="mt-3 text-sm text-ink-muted">
              Your password has been changed and all existing sessions were signed out. Log in with your new password.
            </p>
            <Link
              to="/login"
              className="mt-6 block w-full rounded-lg bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Log in
            </Link>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Choose a new password</h1>
            <p className="mt-1 text-sm text-ink-muted">Pick something you haven't used here before.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}{' '}
                  <Link to="/forgot-password" className="font-semibold underline">
                    Request a new link
                  </Link>
                </div>
              )}
              <label className="block text-sm font-medium">
                New password
                <PasswordInput required minLength={8} maxLength={72} autoComplete="new-password" value={form.password} onChange={setField('password')} className="mt-1" />
              </label>
              <label className="block text-sm font-medium">
                Confirm new password
                <PasswordInput required minLength={8} maxLength={72} autoComplete="new-password" value={form.confirm} onChange={setField('confirm')} className="mt-1" />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
              >
                {submitting ? 'Updating…' : 'Set new password'}
              </button>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
}
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { requestPasswordReset } from '../lib/queries';
import { getApiError } from '../lib/api';
import { scaleIn } from '../lib/motion';
import usePageTitle from '../lib/usePageTitle';

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-200';

// Step 1 of password reset: ask for the account email. The API answers the
// same whether or not the email exists, and so does this page.
export default function ForgotPasswordPage() {
  usePageTitle('Forgot password');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-gutter py-section">
      <motion.div variants={scaleIn} initial="hidden" animate="visible" className="rounded-card border border-line bg-surface p-8 shadow-card">
        {sent ? (
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Check your inbox</h1>
            <p className="mt-3 text-sm text-ink-muted">
              If an account exists for <span className="font-medium text-ink">{email}</span>, we've
              emailed a link to reset your password. The link expires in 1 hour.
            </p>
            <p className="mt-3 text-xs text-ink-faint">
              Nothing arrived? Check your spam folder, or go back and try again.
            </p>
            <Link
              to="/login"
              className="mt-6 block w-full rounded-lg bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Back to log in
            </Link>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Forgot your password?</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Enter your account email and we'll send you a reset link.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}
              <label className="block text-sm font-medium">
                Email
                <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} mt-1`} />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
              >
                {submitting ? 'Sending…' : 'Send reset link'}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-ink-muted">
              Remembered it?{' '}
              <Link to="/login" className="font-semibold text-brand-700 hover:underline">
                Log in
              </Link>
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../lib/api';
import { scaleIn } from '../lib/motion';
import PasswordInput from '../components/ui/PasswordInput';
import usePageTitle from '../lib/usePageTitle';

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-200';

// Minimal working form so the auth layer is exercisable end-to-end now;
// the full account UX (validation polish, password flows) is handled by the dedicated auth pages.
export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  usePageTitle('Log in');

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const setField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-gutter py-section">
      <motion.div variants={scaleIn} initial="hidden" animate="visible" className="rounded-card border border-line bg-surface p-8 shadow-card">
        <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-sm text-ink-muted">Log in to your account.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <label className="block text-sm font-medium">
            Email
            <input type="email" required autoComplete="email" value={form.email} onChange={setField('email')} className={`${inputClass} mt-1`} />
          </label>
          <label className="block text-sm font-medium">
            Password
            <PasswordInput required maxLength={72} autoComplete="current-password" value={form.password} onChange={setField('password')} className="mt-1" />
          </label>
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm font-medium text-brand-700 hover:underline">
              Forgot password?
            </Link>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
          >
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-muted">
          No account yet?{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            Create one
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
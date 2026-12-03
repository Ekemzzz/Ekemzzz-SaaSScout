import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../lib/api';
import { scaleIn } from '../lib/motion';
import PasswordInput from '../components/ui/PasswordInput';
import usePageTitle from '../lib/usePageTitle';

const inputClass =
  'w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-200';

// Constraints mirror the API's registerSchema: name 2–60, password 8–72.
export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  usePageTitle('Create account');

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const setField = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-gutter py-section">
      <motion.div variants={scaleIn} initial="hidden" animate="visible" className="rounded-card border border-line bg-surface p-8 shadow-card">
        <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
        <p className="mt-1 text-sm text-ink-muted">Review tools, save favorites and submit your own.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <label className="block text-sm font-medium">
            Name
            <input type="text" required minLength={2} maxLength={60} autoComplete="name" value={form.name} onChange={setField('name')} className={`${inputClass} mt-1`} />
          </label>
          <label className="block text-sm font-medium">
            Email
            <input type="email" required autoComplete="email" value={form.email} onChange={setField('email')} className={`${inputClass} mt-1`} />
          </label>
          <label className="block text-sm font-medium">
            Password
            <PasswordInput required minLength={8} maxLength={72} autoComplete="new-password" value={form.password} onChange={setField('password')} className="mt-1" />
            <span className="mt-1 block text-xs font-normal text-ink-faint">8–72 characters.</span>
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-muted">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}